using System;
using System.IO;
using System.Security.Cryptography;

namespace FELWorker.Api
{
    // Clave de firma de los tokens de la API. Se crea la primera vez y se reutiliza despues,
    // para que un reinicio no cierre las sesiones.
    public static class ClaveJwt
    {
        public static byte[] Cargar(string ruta)
        {
            if (File.Exists(ruta))
            {
                return File.ReadAllBytes(ruta);
            }

            var clave = RandomNumberGenerator.GetBytes(64);
            Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(ruta)));
            File.WriteAllBytes(ruta, clave);
            FELWPF.SEGURIDAD.ArchivoSeguro.RestringirAcceso(ruta);
            return clave;
        }
    }
}
