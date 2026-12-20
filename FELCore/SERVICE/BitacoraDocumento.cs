using System;
using FELWPF.DAO;
using Microsoft.Data.SqlClient;

namespace FELWPF.SERVICE
{
    // Registro en base de datos de lo que se envio y lo que respondio el certificador, por documento.
    // Los logs operativos siguen en archivo (HandleCgf.SaveLog). Un fallo aqui nunca detiene la emision:
    // solo se anota en el log de archivo.
    public static class BitacoraDocumento
    {
        // Guarda el XML que se envia al certificador (una fila por intento)
        public static void RegistrarRequest(string idTransaccion, string certificador, string operacion, string xmlRequest)
        {
            try
            {
                new DaoActions().EscalarParametrizado(
                    "INSERT INTO [BITACORA_DOCUMENTO] (IdTransaccion, Certificador, Operacion, XmlRequest) " +
                    "VALUES (@Id, @Certificador, @Operacion, @XmlRequest); SELECT 1;",
                    new SqlParameter("@Id", idTransaccion ?? string.Empty),
                    new SqlParameter("@Certificador", certificador ?? string.Empty),
                    new SqlParameter("@Operacion", operacion),
                    new SqlParameter("@XmlRequest", (object)xmlRequest ?? DBNull.Value));
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("Debug", "No se pudo registrar el request en bitacora del documento " + idTransaccion + ": " + ex.Message);
            }
        }

        // Guarda el XML que respondio el certificador en el intento mas reciente del documento
        public static void GuardarRespuesta(string idTransaccion, string xmlRespuesta)
        {
            Ejecutar("UPDATE [BITACORA_DOCUMENTO] SET XmlRespuesta = @Xml WHERE Id = (SELECT MAX(Id) FROM [BITACORA_DOCUMENTO] WHERE IdTransaccion = @Id); SELECT 1;",
                idTransaccion, "guardar la respuesta", new SqlParameter("@Xml", (object)xmlRespuesta ?? DBNull.Value));
        }

        // Guarda el resultado final (ACEPTADA o RECHAZADA) en el intento mas reciente del documento
        public static void RegistrarResultado(string idTransaccion, string estatus, string uuid, string mensaje)
        {
            Ejecutar("UPDATE [BITACORA_DOCUMENTO] SET Estatus = @Estatus, UUID = @UUID, Mensaje = @Mensaje " +
                "WHERE Id = (SELECT MAX(Id) FROM [BITACORA_DOCUMENTO] WHERE IdTransaccion = @Id); SELECT 1;",
                idTransaccion, "registrar el resultado",
                new SqlParameter("@Estatus", estatus ?? string.Empty),
                new SqlParameter("@UUID", (object)uuid ?? DBNull.Value),
                new SqlParameter("@Mensaje", (object)mensaje ?? DBNull.Value));
        }

        // Rechazo antes de enviar (datos incompletos, documento no encontrado en SAE...): no hay intento al certificador, así que la fila se crea aquí
        public static void RegistrarRechazoLocal(string idTransaccion, string operacion, string mensaje)
        {
            Ejecutar("INSERT INTO [BITACORA_DOCUMENTO] (IdTransaccion, Certificador, Operacion, Estatus, Mensaje) VALUES (@Id, '', @Operacion, 'RECHAZADO', @Mensaje); SELECT 1;",
                idTransaccion, "registrar el rechazo local",
                new SqlParameter("@Operacion", operacion),
                new SqlParameter("@Mensaje", (object)mensaje ?? DBNull.Value));
        }

        private static void Ejecutar(string sql, string idTransaccion, string accion, params SqlParameter[] parametros)
        {
            try
            {
                var lista = new System.Collections.Generic.List<SqlParameter> { new SqlParameter("@Id", idTransaccion ?? string.Empty) };
                lista.AddRange(parametros);
                new DaoActions().EscalarParametrizado(sql, lista.ToArray());
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("Debug", "No se pudo " + accion + " en bitacora del documento " + idTransaccion + ": " + ex.Message);
            }
        }
    }
}
