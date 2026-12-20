using System;
using System.Collections.Generic;
using System.Linq;
using FELWPF.MODEL;
using FELWPF.SERVICE;
using DatosClienteEmpresa = FELWPF.SERVICE.AdministracionRepositorio.DatosClienteEmpresa;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace FELWorker.Api
{
    public sealed record ConsultaClienteSolicitud(int IdEmpresa, string Nit);

    // Consulta de clientes en la base SAE de la empresa
    // shortcut: el alta de clientes en SAE no esta; requiere la regla de numeracion de CLAVE. Upgrade: confirmar la regla y reactivar POST /clients.
    public static class ClientesEndpoints
    {
        public static void Mapear(IEndpointRouteBuilder app)
        {
            app.MapPost("/clients/lookup", (ConsultaClienteSolicitud s) => Ejecutar(() =>
            {
                var errores = AdministracionValidacion.Nit(s?.Nit);
                if (errores.Count > 0) return Validacion(errores);
                var empresa = Empresa(s.IdEmpresa, out var fallo);
                if (fallo != null) return fallo;

                var rfc = s.Nit.Trim().Replace("-", string.Empty);
                var sae = SaeClientes.BuscarPorRfc(rfc, empresa.NombreEmpreSae, empresa.SufijoTabla);
                if (sae.Success && sae.Object != null && sae.Object.Count > 0)
                {
                    return Results.Ok(new
                    {
                        origen = "sae",
                        clientes = sae.Object.Select(c => new { clave = c.Clave, nombre = c.Nombre, direccion = c.Direccion, nit = c.NIT }),
                    });
                }
                return Results.Ok(new { origen = "no_encontrado", mensaje = sae.Message, clientes = Array.Empty<object>() });
            })).RequireAuthorization(Permisos.ConsultarClientes);
        }

        private static DatosClienteEmpresa Empresa(int id, out IResult fallo)
        {
            fallo = null;
            DatosClienteEmpresa datos;
            try
            {
                datos = new AdministracionRepositorio().ObtenerDatosClienteEmpresa(id);
            }
            catch (Exception ex)
            {
                fallo = Results.Json(new ErrorRespuesta("base_datos", ex.Message), statusCode: StatusCodes.Status503ServiceUnavailable);
                return null;
            }
            if (datos == null)
            {
                fallo = Results.Json(new ErrorRespuesta("no_encontrado", "La empresa no existe."), statusCode: StatusCodes.Status404NotFound);
                return null;
            }
            if (!datos.Estado)
            {
                fallo = Results.Json(new ErrorRespuesta("conflicto", "La empresa esta inactiva."), statusCode: StatusCodes.Status409Conflict);
                return null;
            }
            return datos;
        }

        private static IResult Ejecutar(Func<IResult> accion)
        {
            try { return accion(); }
            catch (Exception ex) { return Results.Json(new ErrorRespuesta("error", ex.Message), statusCode: StatusCodes.Status500InternalServerError); }
        }

        private static IResult Validacion(IEnumerable<string> errores) =>
            Results.BadRequest(new ErrorRespuesta("validacion", string.Join(" ", errores)));
    }
}
