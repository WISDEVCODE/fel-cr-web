using System;
using System.IO;
using System.Text;
using FELWPF.DAO;
using FELWPF.SERVICE;
using Microsoft.Data.SqlClient;

namespace FELWorker.Migraciones
{
    // Flujo de arranque de la base:
    //   1. Sin Configuration.cfg: pide usuario, clave y token (solo en consola). Como servicio, se detiene con aviso.
    //   2. Crea la base FELCR si no existe.
    //   3. Aplica las migraciones: tablas y bitacora (EF), y procedimientos si no existen.
    public static class ArranqueFel
    {
        // false: el worker no puede seguir (se registra el motivo)
        public static bool Ejecutar(string rutaCfg, bool interactivo)
        {
            if (!File.Exists(rutaCfg))
            {
                if (!interactivo)
                {
                    var aviso = "Falta Configuration.cfg en " + rutaCfg + ". Ejecute FELWorker en una consola para configurarlo, o use --importar-cfg.";
                    HandleCgf.SaveLog("ERROR", aviso);
                    return false;
                }
                if (!PrimeraConfiguracion(rutaCfg)) return false;
            }

            try
            {
                CrearBaseFel();
            }
            catch (Exception ex)
            {
                HandleCgf.SaveLog("ERROR", "No se pudo crear o verificar la base FELCR: " + ex.Message);
                return false;
            }

            MigracionesFel.Aplicar();
            return true;
        }

        private static bool PrimeraConfiguracion(string rutaCfg)
        {
            Console.WriteLine("No existe Configuration.cfg. Primera configuracion:");
            Console.Write("Usuario de SQL Server: ");
            var usuario = Console.ReadLine();
            Console.Write("Clave de SQL Server: ");
            var clave = LeerClaveOculta();
            Console.WriteLine("Pegue el token de la instalacion y presione Enter:");
            var token = Console.ReadLine();

            var resultado = FELWPF.SERVICE.ImportadorConfiguracion.Importar(token, usuario, clave, 60, rutaCfg, probarConexion: true);
            if (!resultado.Exito)
            {
                Console.WriteLine("No se pudo configurar: " + resultado.Mensaje);
                HandleCgf.SaveLog("ERROR", "Primera configuracion no creada: " + resultado.Mensaje);
                return false;
            }
            Console.WriteLine("Configuracion creada para " + resultado.Cliente + ".");
            return true;
        }

        // Crea la base FELCR solo si no existe. Requiere permiso para crear bases (dbcreator) en el servidor.
        private static void CrearBaseFel()
        {
            using (var cn = new SqlConnection(ConexionFel.Cadena("master")))
            {
                cn.Open();
                using (var cmd = new SqlCommand("IF DB_ID(N'FELCR') IS NULL CREATE DATABASE [FELCR];", cn))
                {
                    cmd.ExecuteNonQuery();
                }
            }
            HandleCgf.SaveLog("Debug", "Base FELCR verificada");
        }

        private static string LeerClaveOculta()
        {
            var clave = new StringBuilder();
            while (true)
            {
                var tecla = Console.ReadKey(intercept: true);
                if (tecla.Key == ConsoleKey.Enter) break;
                if (tecla.Key == ConsoleKey.Backspace)
                {
                    if (clave.Length > 0) clave.Length--;
                    continue;
                }
                clave.Append(tecla.KeyChar);
            }
            Console.WriteLine();
            return clave.ToString();
        }
    }
}
