using System;

namespace FELWPF
{
    // Avisos de error de la capa de logica. No muestra nada por si misma:
    // la aplicacion que la usa (WPF hoy, el worker despues) decide como mostrarlos.
    public static class Notificador
    {
        public static event Action<string, string> ErrorOcurrido;

        public static void Error(string mensaje, string titulo = "ERROR")
        {
            var handler = ErrorOcurrido;
            if (handler != null)
            {
                handler(mensaje, titulo);
                return;
            }
            SERVICE.HandleCgf.SaveLog("Debug", titulo + ": " + mensaje);
        }
    }
}
