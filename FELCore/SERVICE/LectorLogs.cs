using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using FELWPF.MODEL;
using Newtonsoft.Json;

namespace FELWPF.SERVICE
{
    // Lee el log de un dia (LogDirectory\Logs\Log{yyyyMMdd}.log). Cada linea es un JSON; las lineas que no se
    // pueden leer se cuentan aparte en vez de tumbar la consulta. El worker sigue escribiendo: se abre sin bloquear.
    public static class LectorLogs
    {
        public sealed class Resultado
        {
            public string Fecha { get; set; }
            public bool Existe { get; set; }
            public int LineasNoLeidas { get; set; }
            public List<LogModel> Registros { get; set; } = new List<LogModel>();
        }

        public static Resultado Leer(DateTime dia)
        {
            var fecha = dia.ToString("yyyyMMdd", System.Globalization.CultureInfo.InvariantCulture);
            var resultado = new Resultado { Fecha = fecha };
            var ruta = Path.Combine(HandleCgf.GetLogPath() ?? string.Empty, "Logs", "Log" + fecha + ".log");
            if (!File.Exists(ruta)) return resultado;

            resultado.Existe = true;
            using (var flujo = new FileStream(ruta, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
            using (var lector = new StreamReader(flujo, Encoding.UTF8))
            {
                string linea;
                while ((linea = lector.ReadLine()) != null)
                {
                    if (linea.Trim().Length == 0) continue;
                    try
                    {
                        var registro = JsonConvert.DeserializeObject<LogModel>(linea);
                        if (registro != null) resultado.Registros.Add(registro);
                        else resultado.LineasNoLeidas++;
                    }
                    catch (JsonException)
                    {
                        resultado.LineasNoLeidas++;
                    }
                }
            }
            return resultado;
        }
    }
}
