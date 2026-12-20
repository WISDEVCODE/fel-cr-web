using System;
using FELWPF.DAO;
using FELWPF.SERVICE;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace FELWorker.Migraciones
{
    // Migraciones de la base FELCR al arrancar el worker. Se intentan siempre; si fallan, se registra
    // el error y el worker sigue (la API y la semilla no dependen de que esto termine bien).
    public static class MigracionesFel
    {
        public static void Aplicar()
        {
            string cadena;
            try
            {
                cadena = ConexionFel.Cadena();
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", "Migraciones no aplicadas, sin conexion a FELCR: " + ex.Message);
                return;
            }

            try
            {
                var opciones = new DbContextOptionsBuilder<FelDbContext>().UseSqlServer(cadena).Options;
                using (var contexto = new FelDbContext(opciones))
                {
                    contexto.Database.Migrate();
                }
                HandleCgf.SaveLog("Debug", "Migraciones EF de FELCR verificadas");
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", "Migraciones EF no aplicadas: " + ex.Message);
            }

            // Procedimientos (US_129): se crean solo si no existen, en cada arranque
            try
            {
                using (var cn = new SqlConnection(cadena))
                {
                    cn.Open();
                    foreach (var lote in ScriptsSql.Lotes("US_129"))
                    {
                        using (var cmd = new SqlCommand(lote, cn)) cmd.ExecuteNonQuery();
                    }
                }
                HandleCgf.SaveLog("Debug", "Procedimientos (US_129) verificados");
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", "Procedimientos no aplicados: " + ex.Message);
            }
        }
    }
}
