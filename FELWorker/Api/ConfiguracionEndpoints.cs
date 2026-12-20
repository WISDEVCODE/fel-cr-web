using System;
using System.Globalization;
using System.Linq;
using FELWPF;
using FELWPF.CONTROLLER;
using FELWPF.MODEL;
using FELWPF.SERVICE;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace FELWorker.Api
{
    public sealed record TokenSolicitud(string Token, string UsuarioSql, string ClaveSql, int SyncTime);
    public sealed record SqlSolicitud(string UsuarioSql, string ClaveSql);
    public sealed record AplicativoSolicitud(int SyncTime);

    // Consulta de logs y configuracion de conectividad (como las pantallas de la WPF)
    public static class ConfiguracionEndpoints
    {
        public static void Mapear(IEndpointRouteBuilder app)
        {
            app.MapGet("/logs", (string fecha) =>
            {
                DateTime dia;
                if (string.IsNullOrWhiteSpace(fecha)) dia = DateTime.Today;
                else if (!DateTime.TryParseExact(fecha, "yyyyMMdd", CultureInfo.InvariantCulture, DateTimeStyles.None, out dia))
                    return Results.BadRequest(new ErrorRespuesta("validacion", "La fecha debe tener el formato AAAAMMDD."));

                var r = LectorLogs.Leer(dia);
                return Results.Ok(new
                {
                    fecha = r.Fecha,
                    existe = r.Existe,
                    lineasNoLeidas = r.LineasNoLeidas,
                    registros = r.Registros.Select(l => new { fecha = l.Date, tipo = l.Type, descripcion = l.Description, consulta = l.Consulta }),
                });
            }).RequireAuthorization(Permisos.Logs);

            var config = app.MapGroup("/config").RequireAuthorization(Permisos.Configuracion);

            config.MapGet("/", () =>
            {
                var c = Leer(out var fallo);
                if (fallo != null) return fallo;
                return Results.Ok(Resumen(c));
            });

            config.MapPost("/prueba", () =>
            {
                var c = Leer(out var fallo);
                if (fallo != null) return fallo;
                var error = ImportadorConfiguracion.ErrorDeConexion(c);
                return error == null
                    ? Results.Ok(new { exito = true, mensaje = "Conexión exitosa con la base FELCR." })
                    : Results.Json(new ErrorRespuesta("conexion", "No se pudo conectar: " + error), statusCode: StatusCodes.Status409Conflict);
            });

            // Con configuración existente solo hace falta el token (la conexión se conserva o viene en el token).
            // Sin configuración, es la primera instalación y se piden usuario y clave de SQL.
            config.MapPost("/token", (TokenSolicitud s) =>
            {
                if (s == null || string.IsNullOrWhiteSpace(s.Token))
                    return Results.BadRequest(new ErrorRespuesta("validacion", "Pegue el token de la instalación."));
                var rutaCfg = Configuracion.Valor("CfgPath");
                if (new ConfigurationModel().GetConfiguration().Success)
                {
                    var r = ImportadorConfiguracion.ActualizarToken(s.Token, s.UsuarioSql, s.ClaveSql, rutaCfg);
                    return r.Exito
                        ? Results.Ok(new { exito = true, cliente = r.Cliente, mensaje = r.Mensaje })
                        : Results.Json(new ErrorRespuesta("token", r.Mensaje), statusCode: StatusCodes.Status409Conflict);
                }
                if (string.IsNullOrWhiteSpace(s.UsuarioSql) || string.IsNullOrEmpty(s.ClaveSql))
                    return Results.BadRequest(new ErrorRespuesta("validacion", "Para la primera instalación indique el usuario y la clave de SQL."));
                var primera = ImportadorConfiguracion.Importar(s.Token, s.UsuarioSql, s.ClaveSql, s.SyncTime, rutaCfg, probarConexion: true);
                return primera.Exito
                    ? Results.Ok(new { exito = true, cliente = primera.Cliente, mensaje = primera.Mensaje })
                    : Results.Json(new ErrorRespuesta("token", primera.Mensaje), statusCode: StatusCodes.Status409Conflict);
            });

            config.MapPut("/sql", (SqlSolicitud s) =>
            {
                if (s == null || string.IsNullOrWhiteSpace(s.UsuarioSql) || string.IsNullOrEmpty(s.ClaveSql))
                    return Results.BadRequest(new ErrorRespuesta("validacion", "Indique el usuario y la clave de SQL."));
                var c = Leer(out var fallo);
                if (fallo != null) return fallo;
                c.User = s.UsuarioSql.Trim();
                c.Password = s.ClaveSql;
                var error = ImportadorConfiguracion.ErrorDeConexion(c);
                if (error != null)
                    return Results.Json(new ErrorRespuesta("conexion", "No se pudo conectar con esos datos. No se guardó nada."), statusCode: StatusCodes.Status409Conflict);
                c.SaveConfiguration(c);
                return Results.Ok(Resumen(c));
            });

            config.MapPut("/aplicativo", (AplicativoSolicitud s) =>
            {
                if (s == null || s.SyncTime < 5 || s.SyncTime > 3600)
                    return Results.BadRequest(new ErrorRespuesta("validacion", "El tiempo de sincronización debe estar entre 5 y 3600 segundos."));
                var c = Leer(out var fallo);
                if (fallo != null) return fallo;
                c.SyncTime = s.SyncTime;
                c.SaveConfiguration(c);
                return Results.Ok(Resumen(c));
            });
        }

        private static ConfigurationModel Leer(out IResult fallo)
        {
            fallo = null;
            var r = new ConfigurationModel().GetConfiguration();
            if (!r.Success || r.Object == null)
            {
                fallo = Results.Json(new ErrorRespuesta("sin_configuracion", "Todavía no hay configuración: importe el token de la instalación."), statusCode: StatusCodes.Status409Conflict);
                return null;
            }
            return r.Object;
        }

        // Nunca devuelve la clave de SQL ni el token
        private static object Resumen(ConfigurationModel c) => new
        {
            servidor = c.Key?.Instancia?.DesencriptarDatos(),
            usuarioSql = c.User,
            nit = c.Key?.Nit,
            nombreCliente = c.Key?.NombreCliente,
            fechaVencimiento = c.Key?.FechaVencimiento,
            sistema = c.Key?.Sistema,
            syncTime = c.SyncTime,
        };
    }
}
