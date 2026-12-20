using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json.Linq;

namespace DTECore.Hacienda
{
    /// <summary>
    /// Arma el JSON de la solicitud makeXML (docs/makeXML.md) y valida lo que el certificador necesita antes de enviar.
    /// Las validaciones devuelven motivos en español para que el documento quede RECHAZADO con una causa clara.
    /// </summary>
    public static class ConstructorMakeXml
    {
        public static List<string> Validar(DatosDocumento d)
        {
            var errores = new List<string>();
            if (d == null) return new List<string> { "Documento vacío." };

            if (string.IsNullOrWhiteSpace(d.Sucursal) || !Solo(d.Sucursal)) errores.Add("El código de sucursal no es numérico.");
            if (string.IsNullOrWhiteSpace(d.Comprobante) || !Solo(d.Comprobante)) errores.Add("El consecutivo del documento no es numérico.");
            if (d.Fecha == default) errores.Add("Falta la fecha del documento.");

            if (d.Emisor == null || string.IsNullOrWhiteSpace(d.Emisor.Identificacion) || TipoIdentificacion(d.Emisor.Identificacion) == "")
                errores.Add("La identificación del emisor debe tener 9, 10, 11 o 12 dígitos.");
            if (d.Emisor == null || string.IsNullOrWhiteSpace(d.Emisor.Nombre)) errores.Add("Falta el nombre del emisor.");

            if (d.Receptor == null || string.IsNullOrWhiteSpace(d.Receptor.Identificacion) || TipoIdentificacion(d.Receptor.Identificacion) == "")
                errores.Add("La identificación del receptor debe tener 9, 10, 11 o 12 dígitos.");
            if (d.Receptor == null || string.IsNullOrWhiteSpace(d.Receptor.Nombre)) errores.Add("Falta el nombre del receptor.");

            if (d.Lineas == null || d.Lineas.Count == 0) errores.Add("El documento no tiene líneas.");
            foreach (var l in d.Lineas ?? new List<LineaDocumento>())
            {
                if (string.IsNullOrWhiteSpace(l.Cabys) || l.Cabys.Trim().Length != 13 || !Solo(l.Cabys))
                    errores.Add($"La línea {l.Numero} ({l.Codigo}) no tiene CABYS de 13 dígitos.");
                if (string.IsNullOrWhiteSpace(l.UnidadMedida)) errores.Add($"La línea {l.Numero} ({l.Codigo}) no tiene unidad de medida.");
                if (l.Cantidad <= 0) errores.Add($"La línea {l.Numero} ({l.Codigo}) tiene cantidad cero o negativa.");
                if (CodigoTarifaIva(l.TarifaIva) == null) errores.Add($"La línea {l.Numero} ({l.Codigo}) tiene una tarifa de IVA no soportada ({l.TarifaIva} %).");
            }
            return errores;
        }

        /// <summary>Tipo de identificación de Costa Rica según la longitud de los dígitos: 01 física, 02 jurídica, 03 DIMEX/NITE. Vacío si no aplica.</summary>
        public static string TipoIdentificacion(string numero)
        {
            // Solo dígitos (los guiones se ignoran). Un teléfono o un texto con "+" o espacios no es identificación.
            var solo = (numero ?? string.Empty).Trim().Replace("-", string.Empty);
            if (solo.Length == 0 || !solo.All(char.IsDigit)) return string.Empty;
            switch (solo.Length)
            {
                case 9: return "01";
                case 10: return "02";
                case 11:
                case 12: return "03";
                default: return "";
            }
        }

        /// <summary>Código de tarifa de IVA (CodigoTarifaIVA) para la tarifa en porcentaje. Nulo si no hay código para esa tarifa.</summary>
        public static string CodigoTarifaIva(decimal tarifa)
        {
            switch (tarifa)
            {
                case 0m: return "01";
                case 1m: return "02";
                case 2m: return "03";
                case 4m: return "04";
                case 13m: return "08";
                default: return null;
            }
        }

        public static JObject Construir(DatosDocumento d)
        {
            var lineas = new JArray();
            foreach (var l in d.Lineas)
            {
                var subtotal = l.Cantidad * l.PrecioUnitario - l.Descuento;
                var linea = new JObject
                {
                    ["numero"] = l.Numero,
                    ["codigo_hacienda"] = l.Cabys,
                    ["codigo"] = new JArray(new JObject { ["tipo"] = "04", ["codigo"] = l.Codigo }),
                    ["cantidad"] = l.Cantidad,
                    ["unidad_medida"] = l.UnidadMedida,
                    ["detalle"] = l.Descripcion,
                    ["precio_unitario"] = l.PrecioUnitario,
                    ["monto_total"] = l.Cantidad * l.PrecioUnitario,
                    ["subtotal"] = subtotal,
                    ["baseimponible"] = subtotal,
                    ["impuestos"] = new JArray(new JObject
                    {
                        ["codigo"] = "01",
                        ["CodigoTarifaIVA"] = CodigoTarifaIva(l.TarifaIva),
                        ["tarifa"] = l.TarifaIva,
                        ["monto"] = l.MontoIva,
                    }),
                    ["impuestoneto"] = l.MontoIva,
                    ["montototallinea"] = subtotal + l.MontoIva,
                };
                if (l.Descuento > 0)
                    linea["descuento"] = new JArray(new JObject { ["monto"] = l.Descuento, ["naturaleza"] = "Descuento comercial" });
                lineas.Add(linea);
            }

            return new JObject
            {
                ["api_key"] = string.Empty,
                ["clave"] = new JObject
                {
                    ["sucursal"] = d.Sucursal.PadLeft(3, '0'),
                    ["terminal"] = d.Terminal,
                    ["tipo"] = d.Tipo,
                    ["comprobante"] = d.Comprobante.PadLeft(10, '0'),
                    ["pais"] = d.Pais,
                    ["dia"] = d.Fecha.Day.ToString("00"),
                    ["mes"] = d.Fecha.Month.ToString("00"),
                    ["anno"] = (d.Fecha.Year % 100).ToString("00"),
                    ["situacion_presentacion"] = d.SituacionPresentacion,
                    ["codigo_seguridad"] = d.CodigoSeguridad,
                },
                ["encabezado"] = new JObject
                {
                    ["codigo_actividad"] = string.Empty,
                    ["fecha"] = d.Fecha.ToString("yyyy-MM-ddTHH:mm:ss"),
                    ["condicion_venta"] = d.CondicionVenta,
                },
                ["emisor"] = Parte(d.Emisor, incluirCorreoLista: true),
                ["receptor"] = Parte(d.Receptor, incluirCorreoLista: false),
                ["detalle"] = lineas,
                ["resumen"] = new JObject
                {
                    ["moneda"] = d.Moneda,
                    ["tipo_cambio"] = d.TipoCambio,
                    ["totalmercaderiagravado"] = d.TotalVenta,
                    ["totalventa"] = d.TotalVenta,
                    ["totaldescuentos"] = d.TotalDescuentos,
                    ["totalventaneta"] = d.TotalVenta - d.TotalDescuentos,
                    ["totalimpuestos"] = d.TotalIva,
                    ["totalcomprobante"] = d.TotalVenta - d.TotalDescuentos + d.TotalIva,
                },
                ["parametro_documento"] = new JObject { ["logo"] = string.Empty, ["texto"] = string.Empty },
                ["envio"] = new JObject
                {
                    ["aplica"] = "1",
                    ["logo"] = string.Empty,
                    ["texto"] = string.Empty,
                    ["receptor"] = new JObject { ["correo"] = d.Receptor?.Correo ?? string.Empty },
                    ["emisor"] = new JObject { ["correo"] = d.Emisor?.Correo ?? string.Empty },
                },
                ["cdp"] = new JObject { ["cod_proveedor"] = string.Empty, ["pdf"] = string.Empty },
            };
        }

        private static JObject Parte(DatosParte p, bool incluirCorreoLista)
        {
            var ident = new string((p.Identificacion ?? string.Empty).Where(char.IsDigit).ToArray());
            var o = new JObject
            {
                ["nombre"] = p.Nombre,
                ["identificacion"] = new JObject { ["tipo"] = TipoIdentificacion(ident), ["numero"] = ident },
                ["nombre_comercial"] = p.NombreComercial ?? string.Empty,
                ["ubicacion"] = new JObject
                {
                    ["provincia"] = p.Provincia ?? string.Empty,
                    ["canton"] = p.Canton ?? string.Empty,
                    ["distrito"] = p.Distrito ?? string.Empty,
                    ["barrio"] = string.Empty,
                    ["sennas"] = p.Senas ?? string.Empty,
                },
                ["telefono"] = new JObject { ["cod_pais"] = "506", ["numero"] = new string((p.Telefono ?? string.Empty).Where(char.IsDigit).ToArray()) },
            };
            if (incluirCorreoLista)
                o["correo_electronico"] = new JArray(p.Correo ?? string.Empty);
            else
                o["correo_electronico"] = p.Correo ?? string.Empty;
            return o;
        }

        private static bool Solo(string s) => s.All(char.IsDigit);
    }
}
