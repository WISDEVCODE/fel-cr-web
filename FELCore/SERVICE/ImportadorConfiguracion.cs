using System;
using Microsoft.Data.SqlClient;
using FELWPF.CONTROLLER;
using FELWPF.MODEL;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace FELWPF.SERVICE
{
    // Crea Configuration.cfg a partir del token de la instalacion (mismo formato que wdwConfiguraciones):
    // el token es el JSON de KeyModel cifrado; Instancia tambien va cifrado.
    public static class ImportadorConfiguracion
    {
        public sealed class Resultado
        {
            public bool Exito { get; set; }
            public string Mensaje { get; set; }
            public string Cliente { get; set; }
        }

        public static Resultado Importar(string token, string usuarioSql, string claveSql, int syncTime, string rutaCfg, bool probarConexion)
        {
            if (string.IsNullOrWhiteSpace(token)) return Error("El token esta vacio.");
            if (string.IsNullOrWhiteSpace(usuarioSql)) return Error("Falta el usuario de SQL.");
            if (string.IsNullOrEmpty(claveSql)) return Error("Falta la clave de SQL.");

            string json = token.Trim().DesencriptarDatos();
            KeyModel llave;
            try
            {
                llave = json == null ? null : JsonConvert.DeserializeObject<KeyModel>(json);
            }
            catch (JsonException)
            {
                llave = null;
            }
            if (llave == null) return Error("El token no es valido o esta corrupto.");
            if (llave.Sistema != "FELCR") return Error("El token no es valido para este sistema.");
            if (string.IsNullOrEmpty(llave.Instancia?.DesencriptarDatos())) return Error("La instancia del token no se puede leer.");

            var configuracion = new ConfigurationModel
            {
                User = usuarioSql,
                Password = claveSql,
                SyncTime = syncTime <= 0 ? 60 : syncTime,
                Key = llave,
                path = rutaCfg,
            };

            if (probarConexion)
            {
                var fallo = ErrorDeConexion(configuracion);
                if (fallo != null) return Error("No se pudo conectar a la base con esos datos (" + fallo + "). El archivo no se escribio.");
            }

            var guardado = configuracion.SaveConfiguration(configuracion);
            if (!guardado.Success) return Error("No se pudo escribir el archivo: " + guardado.Message);
            FELWPF.SEGURIDAD.ArchivoSeguro.RestringirAcceso(rutaCfg);
            return new Resultado { Exito = true, Mensaje = "Configuration.cfg creado.", Cliente = llave.NombreCliente };
        }

        // Null si la conexion abre; si no, el motivo. TrustServerCertificate: los SQL de los clientes
        // suelen tener certificado autofirmado (el WPF no lo validaba).
        /// <summary>
        /// Reemplaza el token de una instalación ya configurada. Lee Configuration.cfg existente y conserva
        /// el tiempo de sincronización. Si el token trae usuario y clave de SQL, se usan; si no, se conservan
        /// los actuales (o los que se indiquen). No escribe nada si el token no es válido o la conexión falla.
        /// </summary>
        public static Resultado ActualizarToken(string token, string usuarioSqlOpcional, string claveSqlOpcional, string rutaCfg)
        {
            if (string.IsNullOrWhiteSpace(token)) return Error("El token esta vacio.");

            var existente = new ConfigurationModel { path = rutaCfg }.GetConfiguration();
            if (!existente.Success || existente.Object == null)
                return Error("Todavía no hay configuración: primero importe el token de la instalación desde la consola.");
            var actual = existente.Object;

            var nuevo = Decodificar(token, out var error);
            if (nuevo == null) return Error(error);

            // Si el token trae credenciales de SQL (mismo formato de Configuration.cfg), se usan
            var userToken = nuevo.Value.UsuarioSql;
            var claveToken = nuevo.Value.ClaveSql;
            actual.User = !string.IsNullOrWhiteSpace(usuarioSqlOpcional) ? usuarioSqlOpcional.Trim()
                : !string.IsNullOrWhiteSpace(userToken) ? userToken : actual.User;
            actual.Password = !string.IsNullOrEmpty(claveSqlOpcional) ? claveSqlOpcional
                : !string.IsNullOrEmpty(claveToken) ? claveToken : actual.Password;
            actual.Key = nuevo.Value.Llave;
            actual.path = rutaCfg;

            var fallo = ErrorDeConexion(actual);
            if (fallo != null) return Error("No se pudo conectar con los datos del token y la configuración actual. No se cambió nada. (" + fallo + ")");

            var guardado = actual.SaveConfiguration(actual);
            if (!guardado.Success) return Error("No se pudo escribir el archivo: " + guardado.Message);
            FELWPF.SEGURIDAD.ArchivoSeguro.RestringirAcceso(rutaCfg);
            return new Resultado { Exito = true, Mensaje = "Llave del sistema actualizada.", Cliente = actual.Key?.NombreCliente };
        }

        private static (KeyModel Llave, string UsuarioSql, string ClaveSql)? Decodificar(string token, out string error)
        {
            error = null;
            var json = token.Trim().DesencriptarDatos();
            if (json == null)
            {
                error = "El token no es valido o esta corrupto.";
                return null;
            }
            try
            {
                var objeto = JObject.Parse(json);
                var llave = objeto.ToObject<KeyModel>();
                if (llave == null || llave.Sistema != "FELCR")
                {
                    error = "El token no es valido para este sistema.";
                    return null;
                }
                if (string.IsNullOrEmpty(llave.Instancia?.DesencriptarDatos()))
                {
                    error = "La instancia del token no se puede leer.";
                    return null;
                }
                return (llave, (string)objeto["User"], (string)objeto["Password"]);
            }
            catch (JsonException)
            {
                error = "El token no es valido o esta corrupto.";
                return null;
            }
        }

        public static string ErrorDeConexion(ConfigurationModel configuracion)
        {
            // master: valida servidor y credenciales aunque la base FELCR todavia no exista (primera instalacion)
            var cadena = "Server=" + configuracion.Key.Instancia.DesencriptarDatos() + ";Database=master;User Id=" + configuracion.User + ";Password=" + configuracion.Password + ";Timeout=5;TrustServerCertificate=True;";
            try
            {
                using (var cn = new SqlConnection(cadena))
                {
                    cn.Open();
                    return null;
                }
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }

        private static Resultado Error(string mensaje) => new Resultado { Exito = false, Mensaje = mensaje };
    }
}
