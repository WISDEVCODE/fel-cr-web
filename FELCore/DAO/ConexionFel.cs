using FELWPF.CONTROLLER;
using FELWPF.MODEL;
using FELWPF.SERVICE;
using Newtonsoft.Json;

namespace FELWPF.DAO
{
    // Cadena de conexion desde Configuration.cfg (la misma forma que usa DaoConnection). No abre conexion.
    public static class ConexionFel
    {
        public static string Cadena(string baseDatos = "FELCR")
        {
            var configuracion = new ConfigurationModel();
            var json = HandleCgf.ReadCfg(configuracion.path);
            var cfg = JsonConvert.DeserializeObject<ConfigurationModel>(json);
            return "Server=" + cfg.Key.Instancia.DesencriptarDatos() + ";Database=" + baseDatos + ";User Id=" + cfg.User
                + "; Password=" + cfg.Password + "; Timeout=5;TrustServerCertificate=True;";
        }
    }
}
