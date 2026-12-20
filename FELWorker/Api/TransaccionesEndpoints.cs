using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Security.Claims;
using System.Text;
using FELWPF.CONTROLLER;
using FELWPF.MODEL;
using FELWPF.SERVICE;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace FELWorker.Api
{
    public static class TransaccionesEndpoints
    {
        public static void Mapear(IEndpointRouteBuilder app)
        {
            var grupo = app.MapGroup("/transactions").RequireAuthorization();

            grupo.MapGet("/", async (string estatus, ClaimsPrincipal usuario, SimulacionDocumentos simulacion) =>
            {
                if (simulacion.Habilitada)
                {
                    var simulados = simulacion.Listar().AsEnumerable();
                    if (!string.IsNullOrWhiteSpace(estatus))
                        simulados = simulados.Where(t => string.Equals(t.Estatus, estatus.Trim(), StringComparison.OrdinalIgnoreCase));
                    return Results.Ok(simulados.ToList());
                }
                var rol = usuario.FindFirst("rol")?.Value ?? string.Empty;
                var respuesta = await new TransactionModel().GetTransactions(rol);
                if (!respuesta.Success)
                {
                    return Results.Json(new ErrorRespuesta("base_datos", respuesta.Message), statusCode: StatusCodes.Status503ServiceUnavailable);
                }

                var lista = respuesta.Object ?? new System.Collections.Generic.List<TransactionModel>();
                if (!string.IsNullOrWhiteSpace(estatus))
                {
                    lista = lista.Where(t => string.Equals(t.Estatus, estatus.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
                }
                return Results.Ok(lista.Select(Mapear));
            }).RequireAuthorization(Permisos.Monitor);

            grupo.MapPost("/{id}/retry", (string id, SimulacionDocumentos simulacion) => Accion(id, "Reintentar", simulacion))
                .RequireAuthorization(Permisos.Reprocesar);

            grupo.MapPost("/{id}/discard", (string id, SimulacionDocumentos simulacion) => Accion(id, "Descartar", simulacion))
                .RequireAuthorization(Permisos.Reprocesar);

            grupo.MapGet("/{id}/pdf", async (string id, ClaimsPrincipal usuario, SimulacionDocumentos simulacion) =>
                await ObtenerPdf(id, usuario, simulacion)).RequireAuthorization(Permisos.Monitor);

            grupo.MapPost("/{id}/annul", async (string id, ClaimsPrincipal usuario, SimulacionDocumentos simulacion) =>
            {
                if (!int.TryParse(id, out _))
                    return Results.BadRequest(new ErrorRespuesta("validacion", "El id del documento debe ser numerico."));
                if (simulacion.Habilitada)
                    return simulacion.Accion(id, "Anular")
                        ? Results.NoContent()
                        : Results.Json(new ErrorRespuesta("accion_rechazada", "Solo se anulan documentos aceptados."), statusCode: StatusCodes.Status409Conflict);

                var documento = await Documento(id, usuario);
                if (documento == null)
                    return Results.Json(new ErrorRespuesta("no_encontrado", "El documento no existe."), statusCode: StatusCodes.Status404NotFound);
                if (documento.Estatus != "ACEPTADO")
                    return Results.Json(new ErrorRespuesta("accion_rechazada", "Solo se anulan documentos aceptados."), statusCode: StatusCodes.Status409Conflict);

                var r = TransactionService.Anulacion(id, documento.Certificador);
                return r.Success
                    ? Results.NoContent()
                    : Results.Json(new ErrorRespuesta("accion_rechazada", r.Message ?? "No se pudo anular el documento."), statusCode: StatusCodes.Status409Conflict);
            }).RequireAuthorization(Permisos.Anular);
        }

        private static IResult Accion(string id, string accion, SimulacionDocumentos simulacion)
        {
            // Document.Id es int: cualquier otro valor se rechaza antes de llegar a la base
            if (!int.TryParse(id, out _))
            {
                return Results.BadRequest(new ErrorRespuesta("validacion", "El id del documento debe ser numerico."));
            }
            if (simulacion.Habilitada)
            {
                return simulacion.Accion(id, accion)
                    ? Results.NoContent()
                    : Results.Json(new ErrorRespuesta("accion_rechazada", "La accion no aplica al estado actual del documento."), statusCode: StatusCodes.Status409Conflict);
            }

            var modelo = new TransactionModel { Id = id };
            var respuesta = modelo.AccionTransaction(accion, modelo);
            if (respuesta == null || !respuesta.Success)
            {
                return Results.Json(new ErrorRespuesta("accion_rechazada", respuesta?.Message ?? "La accion no se pudo aplicar."), statusCode: StatusCodes.Status409Conflict);
            }
            return Results.NoContent();
        }

        // Un documento de la lista del usuario, o null si no existe
        private static async System.Threading.Tasks.Task<TransactionModel> Documento(string id, ClaimsPrincipal usuario)
        {
            var rol = usuario.FindFirst("rol")?.Value ?? string.Empty;
            var lista = await new TransactionModel().GetTransactions(rol);
            return lista.Object?.FirstOrDefault(t => t.Id == id);
        }

        // PDF del documento, en base64. Cada certificador lo entrega de una forma (igual que la WPF).
        private static async System.Threading.Tasks.Task<IResult> ObtenerPdf(string id, ClaimsPrincipal usuario, SimulacionDocumentos simulacion)
        {
            if (!int.TryParse(id, out _))
                return Results.BadRequest(new ErrorRespuesta("validacion", "El id del documento debe ser numerico."));

            if (simulacion.Habilitada)
            {
                var sim = simulacion.Listar().FirstOrDefault(d => d.Id == id);
                if (sim == null) return Results.Json(new ErrorRespuesta("no_encontrado", "El documento no existe."), statusCode: StatusCodes.Status404NotFound);
                if (string.IsNullOrEmpty(sim.Uuid)) return Results.Json(new ErrorRespuesta("sin_uuid", "El documento no tiene UUID: todavia no lo certifico el certificador."), statusCode: StatusCodes.Status409Conflict);
                return Results.Ok(new { nombre = $"{sim.Serie}-{sim.Numero}", pdf = PdfSimulado($"{sim.Serie}-{sim.Numero}", sim.Estatus == "ANULADA") });
            }

            var documento = await Documento(id, usuario);
            if (documento == null) return Results.Json(new ErrorRespuesta("no_encontrado", "El documento no existe."), statusCode: StatusCodes.Status404NotFound);
            if (string.IsNullOrEmpty(documento.UUID)) return Results.Json(new ErrorRespuesta("sin_uuid", "El documento no tiene UUID: todavia no lo certifico el certificador."), statusCode: StatusCodes.Status409Conflict);

            string pdf = null;
            string error = null;

            // shortcut: el PDF del certificador de Costa Rica no está implementado todavía. Upgrade: descargar con el proveedor de CR (ver docs/MIGRACION.md).
            error = "El certificador de Costa Rica no entrega el PDF todavia.";

            if (string.IsNullOrEmpty(pdf))
                return Results.Json(new ErrorRespuesta("certificador", error ?? "El certificador no devolvio el PDF."), statusCode: StatusCodes.Status502BadGateway);
            return Results.Ok(new { nombre = $"{documento.Serie}-{documento.Number}", pdf });
        }

        // PDF de prueba (una pagina con el numero del documento) para validar el visor sin certificador
        private static string PdfSimulado(string etiqueta, bool anulado)
        {
            // Un documento anulado se reimprime con marca de agua, como lo devuelve el certificador
            var marca = anulado ? "BT /F1 72 Tf 90 360 Td 0.85 g (ANULADO) Tj ET " : string.Empty;
            var contenido = marca + $"BT /F1 24 Tf 72 720 Td (Documento simulado {etiqueta}) Tj ET";
            var objetos = new List<string>
            {
                "<< /Type /Catalog /Pages 2 0 R >>",
                "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
                "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
                $"<< /Length {contenido.Length} >>\nstream\n{contenido}\nendstream",
                "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
            };
            var sb = new StringBuilder("%PDF-1.4\n");
            var posiciones = new List<int>();
            for (var i = 0; i < objetos.Count; i++)
            {
                posiciones.Add(sb.Length);
                sb.Append($"{i + 1} 0 obj\n{objetos[i]}\nendobj\n");
            }
            var xref = sb.Length;
            sb.Append($"xref\n0 {objetos.Count + 1}\n0000000000 65535 f \n");
            foreach (var pos in posiciones) sb.Append($"{pos:D10} 00000 n \n");
            sb.Append($"trailer\n<< /Size {objetos.Count + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n");
            return Convert.ToBase64String(Encoding.ASCII.GetBytes(sb.ToString()));
        }

        private static TransaccionDto Mapear(TransactionModel t) => new(
            t.Id, t.NombreEmpresa, t.NombreEstablecimiento, t.DocumentType, t.Serie, t.Number,
            t.UUID, t.Estatus, t.Reason, t.Certificador);
    }
}
