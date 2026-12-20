using System;
using System.Data;
using System.IO;
using System.Linq;
using DTECore.Hacienda;
using FELWPF.MODEL;
using ServiceCore.CertificadorCr;

namespace FELWPF.SERVICE
{
    /// <summary>
    /// Ciclo de certificación del worker:
    /// 1) PENDIENTE → lee líneas de SAE (cusp_FEL_WIS), valida, arma el JSON de makeXML y lo envía → EN-PROCESO (guarda clave y XML sellado) o RECHAZADO.
    /// 2) EN-PROCESO → consulta la DGT (consultahacienda) → ACEPTADO (con PDF de consultapdf) o RECHAZADO.
    /// El certificador es simulado mientras Configuración "CertificadorModo" sea "Simulado" (valor por defecto).
    /// Cada llamada queda en BITACORA_DOCUMENTO. Un fallo de red antes de recibir respuesta deja el documento PENDIENTE.
    /// </summary>
    public static class TransactionService
    {
        private const int LoteMaximo = 20;
        private static readonly DocumentosFiscales Docs = new DocumentosFiscales();

        public static ICertificadorCr Certificador()
        {
            var modo = Configuracion.AppSettings.TryGetValue("CertificadorModo", out var m) ? m : "Simulado";
            if (string.Equals(modo, "Simulado", StringComparison.OrdinalIgnoreCase)) return new CertificadorCrSimulado();
            throw new InvalidOperationException("Modo de certificador no soportado: " + modo + ". Solo está disponible 'Simulado'.");
        }

        public static ResponseModel<bool> Certificacion()
        {
            try
            {
                var pendientes = Docs.Pendientes();
                var procesados = 0;
                foreach (DataRow p in pendientes.Rows.Cast<DataRow>().Take(LoteMaximo))
                {
                    ProcesarPendiente(p);
                    procesados++;
                }

                var consultados = 0;
                foreach (DataRow d in Docs.EnProceso().Rows)
                {
                    ConsultarDgt(d);
                    consultados++;
                }
                return new ResponseModel<bool> { Success = true, Object = true, Message = $"Pendientes procesados: {procesados}. Consultados en la DGT: {consultados}." };
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", "[TransactionService.Certificacion] " + ex.Message);
                return new ResponseModel<bool> { Success = false, Object = false, Message = ex.Message };
            }
        }

        // shortcut: la anulación de Costa Rica (nota de crédito) no está definida. Upgrade: flujo de anulación y su bitácora propia.
        public static ResponseModel<bool> Anulacion()
        {
            return new ResponseModel<bool> { Success = false, Message = "Anulación no disponible en esta versión.", Object = false };
        }

        public static ResponseModel<bool> Anulacion(string id, string certificador)
        {
            return new ResponseModel<bool> { Success = false, Message = "Anulación no disponible en esta versión.", Object = false };
        }

        private static void ProcesarPendiente(DataRow p)
        {
            var id = Convert.ToInt64(p["Id"]);
            if (!Docs.Reservar(id)) return;

            var txId = id.ToString();
            var numero = p["SAEDocumentId"].ToString();
            var companyId = Convert.ToInt32(p["CompanyId"]);
            var subsidiaryId = Convert.ToInt32(p["SubsidiaryId"]);

            var empresa = Docs.Empresa(companyId, subsidiaryId);
            if (empresa == null) { RechazarLocal(id, txId, "La empresa o la sucursal no existen o están inactivas."); return; }

            DataTable lineas;
            try
            {
                lineas = Docs.Lineas(companyId, subsidiaryId, numero, empresa["DBSAE"].ToString(), empresa["SuffixTable"].ToString());
            }
            catch (Exception ex)
            {
                RechazarLocal(id, txId, "SAE no entregó el documento: " + ex.Message);
                return;
            }
            if (lineas.Rows.Count == 0) { RechazarLocal(id, txId, "El documento no existe en SAE."); return; }

            var datos = Mapear(empresa, lineas);
            var errores = ConstructorMakeXml.Validar(datos);
            if (errores.Count > 0)
            {
                RechazarLocal(id, txId, "Datos incompletos: " + string.Join("; ", errores));
                return;
            }

            var cert = Certificador();
            var json = ConstructorMakeXml.Construir(datos).ToString(Newtonsoft.Json.Formatting.None);
            BitacoraDocumento.RegistrarRequest(txId, cert.Nombre, "makeXML", json);

            RespuestaCr r;
            try
            {
                r = cert.MakeXml(json);
            }
            catch (Exception ex)
            {
                // Sin respuesta del certificador: queda PENDIENTE para reintentar en el siguiente ciclo
                Docs.Estado(id, "PENDIENTE", "Sin respuesta del certificador: " + ex.Message);
                BitacoraDocumento.RegistrarResultado(txId, "PENDIENTE", null, "Sin respuesta del certificador: " + ex.Message);
                return;
            }

            BitacoraDocumento.GuardarRespuesta(txId, r.Raw);
            if (r.Code == 1)
            {
                Docs.Estado(id, "EN-PROCESO", "Enviado a la DGT; pendiente de respuesta.", r.Clave, r.Data);
                BitacoraDocumento.RegistrarResultado(txId, "EN-PROCESO", r.Clave, "Enviado a la DGT; pendiente de respuesta.");
            }
            else
            {
                var motivo = $"El certificador no aceptó la solicitud (código {r.Code}): " + string.Join("; ", r.Nodos);
                Rechazar(id, txId, motivo);
            }
        }

        private static void ConsultarDgt(DataRow d)
        {
            var id = Convert.ToInt64(d["Id"]);
            var txId = id.ToString();
            var clave = d["UUID"].ToString();
            var cert = Certificador();

            RespuestaCr r;
            try { r = cert.ConsultaHacienda(clave); }
            catch (Exception ex) { HandleCgf.SaveLog("ERROR", $"[consultahacienda {clave}] {ex.Message}"); return; }
            if (r.Code != 1) return; // todavía no hay resultado de la DGT

            switch (r.IndEstado)
            {
                case "aceptado":
                    var urlPdf = GuardarPdf(cert, clave);
                    var mensaje = urlPdf == null ? "Aceptado por la DGT; PDF pendiente." : "Aceptado por la DGT.";
                    Docs.Estado(id, "ACEPTADO", mensaje, null, null, urlPdf);
                    BitacoraDocumento.RegistrarResultado(txId, "ACEPTADO", clave, mensaje);
                    break;
                case "rechazado":
                    Rechazar(id, txId, "Rechazado por la DGT.");
                    break;
                default:
                    break; // procesando: se vuelve a consultar en el siguiente ciclo
            }
        }

        private static string GuardarPdf(ICertificadorCr cert, string clave)
        {
            try
            {
                var pdf = cert.ConsultaPdf(clave);
                if (pdf.Code != 1 || string.IsNullOrEmpty(pdf.Data)) return null;

                var carpeta = Configuracion.AppSettings.TryGetValue("RutaPDF", out var ruta) && !string.IsNullOrWhiteSpace(ruta)
                    ? ruta
                    : Path.Combine(AppContext.BaseDirectory, "PDF");
                Directory.CreateDirectory(carpeta);
                var archivo = Path.Combine(carpeta, clave + ".pdf");
                File.WriteAllBytes(archivo, Convert.FromBase64String(pdf.Data));
                return archivo;
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", $"[consultapdf {clave}] {ex.Message}");
                return null;
            }
        }

        // Rechazo después de enviar: actualiza el último intento al certificador
        private static void Rechazar(long id, string txId, string motivo)
        {
            Docs.Estado(id, "RECHAZADO", motivo);
            BitacoraDocumento.RegistrarResultado(txId, "RECHAZADO", null, motivo);
        }

        // Rechazo antes de enviar: no hay intento, así que la bitácora registra una fila propia
        private static void RechazarLocal(long id, string txId, string motivo)
        {
            Docs.Estado(id, "RECHAZADO", motivo);
            BitacoraDocumento.RegistrarRechazoLocal(txId, "validacion", motivo);
        }

        private static DatosDocumento Mapear(DataRow empresa, DataTable lineas)
        {
            var f = lineas.Rows[0];
            var datos = new DatosDocumento
            {
                Sucursal = Texto(empresa["EstablishmentCode"]),
                Comprobante = Texto(f["NumeroDocumento"]),
                Fecha = Convert.ToDateTime(f["FechaEmision"]),
                CondicionVenta = string.IsNullOrWhiteSpace(Texto(f["CondicionVenta"])) ? "01" : Texto(f["CondicionVenta"]),
                CodigoSeguridad = new Random().Next(0, 100000000).ToString("00000000"),
                TipoCambio = Dec(f["TipoCambio"]),
                TotalVenta = Dec(f["TotalVenta"]),
                TotalDescuentos = Dec(f["TotalDescuentos"]),
                TotalIva = Dec(f["TotalIVA"]),
                Emisor = new DatosParte
                {
                    Nombre = Texto(empresa["Name"]),
                    Identificacion = Texto(empresa["Nit"]),
                    Provincia = Texto(empresa["Province"]),
                    Canton = Texto(empresa["Municipality"]),
                    Telefono = Texto(empresa["Phone"]),
                    Senas = Texto(empresa["Address"]),
                },
                Receptor = new DatosParte
                {
                    Nombre = Texto(f["ReceptorNombre"]),
                    Identificacion = Texto(f["ReceptorIdentificacion"]),
                    Provincia = Texto(f["ReceptorProvincia"]),
                    Canton = Texto(f["ReceptorCanton"]),
                    Distrito = Texto(f["ReceptorDistrito"]),
                    Senas = Texto(f["ReceptorDireccion"]),
                },
            };
            datos.Moneda = Texto(f["NumeroMoneda"]) == "1" ? "CRC" : "USD";

            foreach (DataRow l in lineas.Rows)
            {
                datos.Lineas.Add(new LineaDocumento
                {
                    Numero = Convert.ToInt32(l["Linea"]),
                    Codigo = Texto(l["Codigo"]),
                    Cabys = Texto(l["Cabys"]),
                    Descripcion = Texto(l["Descripcion"]),
                    UnidadMedida = Texto(l["UnidadMedida"]),
                    Cantidad = Dec(l["Cantidad"]),
                    PrecioUnitario = Dec(l["PrecioUnitario"]),
                    Descuento = Dec(l["Descuento"]),
                    TarifaIva = Dec(l["TarifaIVA"]),
                    MontoIva = Dec(l["MontoIVA"]),
                });
            }
            return datos;
        }

        private static string Texto(object valor) => valor == null || valor == DBNull.Value ? string.Empty : valor.ToString().Trim();
        private static decimal Dec(object valor) => valor == null || valor == DBNull.Value ? 0m : Convert.ToDecimal(valor);
    }
}
