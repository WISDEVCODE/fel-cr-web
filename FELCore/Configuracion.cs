using System.Collections.Generic;

namespace FELWPF
{
    // Ajustes de la aplicacion (equivalente a appSettings). La aplicacion anfitriona
    // los carga al arrancar; la logica no lee App.config directamente.
    public static class Configuracion
    {
        public static IDictionary<string, string> AppSettings { get; } = new Dictionary<string, string>();

        public static string Valor(string clave)
        {
            string valor;
            return AppSettings.TryGetValue(clave, out valor) ? valor : null;
        }
    }
}
