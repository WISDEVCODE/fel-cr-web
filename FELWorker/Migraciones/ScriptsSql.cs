using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;

namespace FELWorker.Migraciones
{
    // Lee un script incrustado y lo parte en lotes por las lineas GO (como lo hace sqlcmd)
    public static class ScriptsSql
    {
        public static List<string> Lotes(string nombre)
        {
            var recurso = "FELWorker.sql." + nombre + ".sql";
            using (var flujo = Assembly.GetExecutingAssembly().GetManifestResourceStream(recurso))
            {
                if (flujo == null) throw new InvalidOperationException("No se encontro el script incrustado " + recurso);
                using (var lector = new StreamReader(flujo))
                {
                    var lotes = new List<string>();
                    var actual = new System.Text.StringBuilder();
                    string linea;
                    while ((linea = lector.ReadLine()) != null)
                    {
                        if (string.Equals(linea.Trim(), "GO", StringComparison.OrdinalIgnoreCase))
                        {
                            if (actual.ToString().Trim().Length > 0) lotes.Add(actual.ToString());
                            actual.Clear();
                        }
                        else actual.AppendLine(linea);
                    }
                    if (actual.ToString().Trim().Length > 0) lotes.Add(actual.ToString());
                    return lotes;
                }
            }
        }
    }
}
