using System;
using System.Threading;
using System.Threading.Tasks;
using FELWPF.MODEL;
using FELWPF.SERVICE;
using Microsoft.Extensions.Hosting;

namespace FELWorker
{
    // Reemplaza el DispatcherTimer de wdwTransacciones_2: cada ciclo firma y anula
    // y espera SyncTime segundos. El siguiente ciclo solo empieza cuando termina el anterior.
    public sealed class SignWorker : BackgroundService
    {
        private const int EsperaPorDefectoSegundos = 60;

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            HandleCgf.SaveLog("Debug", "FELWorker iniciado.");
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await CicloAsync();
                }
                catch (Exception ex)
                {
                    HandleCgf.SaveLog("ERROR", "Error en el ciclo de firma: " + ex.Message);
                }

                try
                {
                    await Task.Delay(TimeSpan.FromSeconds(IntervaloSegundos()), stoppingToken);
                }
                catch (TaskCanceledException)
                {
                    break;
                }
            }
            HandleCgf.SaveLog("Debug", "FELWorker detenido.");
        }

        private static Task CicloAsync()
        {
            var certificacion = Task.Run(() => TransactionService.Certificacion());
            var anulacion = Task.Run(() => TransactionService.Anulacion());
            return Task.WhenAll(certificacion, anulacion).ContinueWith(_ =>
            {
                HandleCgf.SaveLog("Debug", "Ciclo de firma terminado. Certificacion: " + certificacion.Result?.Message + " Anulacion: " + anulacion.Result?.Message);
            });
        }

        private static int IntervaloSegundos()
        {
            var configuracion = new ConfigurationModel().GetConfiguration();
            if (!configuracion.Success || configuracion.Object == null || configuracion.Object.SyncTime <= 0)
            {
                return EsperaPorDefectoSegundos;
            }
            return configuracion.Object.SyncTime;
        }
    }
}
