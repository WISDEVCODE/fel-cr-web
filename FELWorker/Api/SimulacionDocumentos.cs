using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.Extensions.Hosting;

namespace FELWorker.Api
{
    // Simulacion para probar la pantalla de documentos y los avisos de firma sin enviar nada a certificadores.
    // Solo existe en memoria: no escribe en la base. Se activa con Simulacion:Habilitada=true.
    public sealed class SimulacionDocumentos
    {
        private readonly object _candado = new object();
        private readonly List<TransaccionDto> _documentos;
        private int _turno;

        public SimulacionDocumentos(bool habilitada)
        {
            Habilitada = habilitada;
            _documentos = Datos();
        }

        public bool Habilitada { get; }

        public IReadOnlyList<TransaccionDto> Listar()
        {
            lock (_candado) return _documentos.ToList();
        }

        /// <summary>Reintentar devuelve el documento a PENDIENTE; descartar lo pasa a DESCARTADO.</summary>
        public bool Accion(string id, string accion)
        {
            lock (_candado)
            {
                var i = _documentos.FindIndex(d => d.Id == id);
                if (i < 0) return false;
                var d = _documentos[i];
                if (accion == "Reintentar" && d.Estatus == "RECHAZADO")
                    _documentos[i] = d with { Estatus = "PENDIENTE", Motivo = null };
                else if (accion == "Descartar" && (d.Estatus == "RECHAZADO" || d.Estatus == "PENDIENTE"))
                    _documentos[i] = d with { Estatus = "DESCARTADO" };
                else if (accion == "Anular" && d.Estatus == "ACEPTADO")
                    _documentos[i] = d with { Estatus = "ANULADA" };
                else
                    return false;
                return true;
            }
        }

        /// <summary>Un paso del proceso: PENDIENTE → PROCESANDO → ACEPTADO o RECHAZADO, uno a la vez.</summary>
        public void Avanzar()
        {
            lock (_candado)
            {
                var pendiente = _documentos.FindIndex(d => d.Estatus == "EN-PROCESO");
                if (pendiente >= 0)
                {
                    var d = _documentos[pendiente];
                    _turno++;
                    _documentos[pendiente] = _turno % 4 == 0
                        ? d with { Estatus = "RECHAZADO", Motivo = "Simulacion: NIT del receptor no valido" }
                        : d with { Estatus = "ACEPTADO", Uuid = Guid.NewGuid().ToString().ToUpperInvariant() };
                    return;
                }
                var siguiente = _documentos.FindIndex(d => d.Estatus == "PENDIENTE");
                if (siguiente >= 0)
                {
                    _documentos[siguiente] = _documentos[siguiente] with { Estatus = "EN-PROCESO" };
                }
            }
        }

        private static List<TransaccionDto> Datos()
        {
            var empresa = "EMPRESA DEMO CR";
            var otra = "COMERCIAL DE PRUEBA, S.A.";
            var filas = new List<TransaccionDto>
            {
                new("9001", empresa, "Casa central", "FACT", "A", "1001", null, "PENDIENTE", null, "CERTIFICADOR_CR"),
                new("9002", empresa, "Casa central", "FACT", "A", "1002", null, "PENDIENTE", null, "CERTIFICADOR_CR"),
                new("9003", otra, "Zona 10", "NCRE", "B", "250", null, "PENDIENTE", null, "CERTIFICADOR_CR"),
                new("9004", empresa, "Casa central", "FACT", "A", "1003", null, "EN-PROCESO", null, "CERTIFICADOR_CR"),
                new("9005", empresa, "Casa central", "FACT", "A", "1000", "8F1C2A3B-1111-4D2E-9A10-0000000000A1", "ACEPTADO", null, "CERTIFICADOR_CR"),
                new("9006", otra, "Zona 10", "FCAM", "C", "77", "8F1C2A3B-1111-4D2E-9A10-0000000000A2", "ACEPTADO", null, "CERTIFICADOR_CR"),
                new("9007", otra, "Zona 10", "FEXP", "D", "12", "8F1C2A3B-1111-4D2E-9A10-0000000000A3", "ACEPTADO", null, "CERTIFICADOR_CR"),
                new("9008", empresa, "Casa central", "FACT", "A", "999", "8F1C2A3B-1111-4D2E-9A10-0000000000A4", "ACEPTADO", null, "CERTIFICADOR_CR"),
                new("9009", empresa, "Casa central", "FACT", "A", "1004", null, "RECHAZADO", "NIT del receptor no valido", "CERTIFICADOR_CR"),
                new("9010", otra, "Zona 10", "NCRE", "B", "251", null, "RECHAZADO", "Monto de impuesto distinto del calculado", "CERTIFICADOR_CR"),
                new("9011", empresa, "Casa central", "FACT", "A", "1005", null, "RECHAZADO", "Certificador no disponible", "CERTIFICADOR_CR"),
                new("9012", otra, "Zona 10", "FACT", "A", "1006", null, "DESCARTADO", null, "CERTIFICADOR_CR"),
                new("9013", empresa, "Casa central", "FACT", "A", "1007", null, "DESCARTADO", null, "CERTIFICADOR_CR"),
                new("9014", otra, "Zona 10", "FCAM", "C", "78", "8F1C2A3B-1111-4D2E-9A10-0000000000A5", "ACEPTADO", null, "CERTIFICADOR_CR"),
            };
            return filas;
        }
    }

    // Avanza la simulacion cada pocos segundos, como si el worker firmara documentos.
    public sealed class SimulacionWorker : BackgroundService
    {
        private readonly SimulacionDocumentos _simulacion;

        public SimulacionWorker(SimulacionDocumentos simulacion) => _simulacion = simulacion;

        protected override async System.Threading.Tasks.Task ExecuteAsync(System.Threading.CancellationToken ct)
        {
            // Primero deja un documento en PROCESANDO para que la pantalla lo muestre
            while (!ct.IsCancellationRequested)
            {
                try
                {
                    await System.Threading.Tasks.Task.Delay(TimeSpan.FromSeconds(6), ct);
                }
                catch (System.Threading.Tasks.TaskCanceledException)
                {
                    break;
                }
                _simulacion.Avanzar();
            }
        }
    }
}
