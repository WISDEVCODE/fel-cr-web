using System;
using System.Collections.Generic;
using System.Data;
using FELWPF.CONTROLLER;
using FELWPF.DAO;
using Microsoft.Data.SqlClient;

namespace FELWPF.SEGURIDAD
{
    // Pasa las claves de usuario del cifrado AES fijo a PBKDF2 (plan Fase 4, item 4).
    // Por defecto solo cuenta (dry run). Con aplicar=true cambia todo en una sola transaccion:
    // si un solo usuario falla, no cambia ninguno. Repetirla es seguro: las ya migradas se saltan.
    public static class MigracionClaves
    {
        public sealed class Resultado
        {
            public int Total { get; set; }
            public int YaMigradas { get; set; }
            public int Pendientes { get; set; }
            public int Migradas { get; set; }
            public string Error { get; set; }
            public bool Exito => string.IsNullOrEmpty(Error);
        }

        public static Resultado Ejecutar(bool aplicar)
        {
            var resultado = new Resultado();
            var usuarios = Leer();
            resultado.Total = usuarios.Count;

            var pendientes = new List<(int Id, string Usuario, string Plana)>();
            foreach (var u in usuarios)
            {
                if (ClaveUsuario.EsFormatoNuevo(u.Guardada))
                {
                    resultado.YaMigradas++;
                    continue;
                }
                var plana = u.Guardada.DesencriptarDatos();
                if (plana == null)
                {
                    resultado.Error = $"No se pudo descifrar la clave del usuario Id {u.Id}. No se cambio ninguna clave.";
                    return resultado;
                }
                pendientes.Add((u.Id, u.Usuario, plana));
            }
            resultado.Pendientes = pendientes.Count;
            if (!aplicar) return resultado;

            using (var cn = DaoConnection.SqConnection())
            using (var tx = cn.BeginTransaction())
            {
                try
                {
                    foreach (var p in pendientes)
                    {
                        var nueva = ClaveUsuario.Crear(p.Plana);
                        using (var cmd = new SqlCommand("UPDATE [dbo].[User] SET [Password] = @Clave WHERE [Id] = @Id", cn, tx))
                        {
                            cmd.Parameters.AddWithValue("@Clave", nueva);
                            cmd.Parameters.AddWithValue("@Id", p.Id);
                            if (cmd.ExecuteNonQuery() != 1) throw new InvalidOperationException("Un usuario no se actualizo.");
                        }
                        // comprobacion antes de confirmar: la nueva clave debe validar la clave original
                        if (!ClaveUsuario.Verificar(nueva, p.Plana)) throw new InvalidOperationException("La verificacion de una clave migrada fallo.");
                        resultado.Migradas++;
                    }
                    tx.Commit();
                }
                catch (Exception ex)
                {
                    tx.Rollback();
                    resultado.Migradas = 0;
                    resultado.Error = "Migracion revertida: " + ex.Message;
                }
            }
            return resultado;
        }

        private static List<(int Id, string Usuario, string Guardada)> Leer()
        {
            var lista = new List<(int, string, string)>();
            var ds = new DaoActions().GetMSSqlDataFromQuery("SELECT [Id], [UserName], [Password] FROM [dbo].[User]");
            foreach (DataRow fila in ds.Tables[0].Rows)
            {
                lista.Add((Convert.ToInt32(fila["Id"]), fila["UserName"].ToString(), fila["Password"].ToString()));
            }
            return lista;
        }
    }
}
