using System;
using System.IO;
using System.Linq;
using System.Text;
using Org.BouncyCastle.Crypto.Engines;
using Org.BouncyCastle.Crypto.Modes;
using Org.BouncyCastle.Crypto.Parameters;
using Org.BouncyCastle.Security;

namespace FELWPF.SEGURIDAD
{
    // Cifrado AES-256-GCM de datos que el sistema debe poder leer (credenciales de certificadores,
    // contrasena de SQL). La llave es propia de la instalacion: se crea al primer uso y se guarda
    // en un archivo de acceso restringido. Formato: v1.<nonce base64>.<texto cifrado + tag base64>
    public sealed class CifradoInstalacion
    {
        private const string Version = "v1";
        private const int TamanoLlave = 32;
        private const int TamanoNonce = 12;
        private const int TamanoTag = 128;

        private readonly byte[] _llave;

        public CifradoInstalacion(byte[] llave)
        {
            if (llave == null || llave.Length != TamanoLlave) throw new ArgumentException("La llave debe tener 32 bytes.", nameof(llave));
            _llave = llave;
        }

        public static CifradoInstalacion CargarOCrear(string ruta)
        {
            if (!File.Exists(ruta))
            {
                var nueva = new SecureRandom().GenerateSeed(TamanoLlave);
                Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(ruta)));
                File.WriteAllBytes(ruta, nueva);
                ArchivoSeguro.RestringirAcceso(ruta);
                return new CifradoInstalacion(nueva);
            }
            return new CifradoInstalacion(File.ReadAllBytes(ruta));
        }

        public string Cifrar(string texto)
        {
            var nonce = new SecureRandom().GenerateSeed(TamanoNonce);
            var cifrado = Procesar(true, nonce, Encoding.UTF8.GetBytes(texto));
            return $"{Version}.{Convert.ToBase64String(nonce)}.{Convert.ToBase64String(cifrado)}";
        }

        // Lanza CryptographicException si el texto fue alterado o la llave no es la de la instalacion.
        public string Descifrar(string valor)
        {
            var partes = valor.Split('.');
            if (partes.Length != 3 || partes[0] != Version) throw new FormatException("Formato de dato cifrado no reconocido.");
            var nonce = Convert.FromBase64String(partes[1]);
            var cifrado = Convert.FromBase64String(partes[2]);
            try
            {
                return Encoding.UTF8.GetString(Procesar(false, nonce, cifrado));
            }
            catch (Org.BouncyCastle.Crypto.InvalidCipherTextException ex)
            {
                throw new System.Security.Cryptography.CryptographicException("El dato cifrado fue alterado o pertenece a otra instalacion.", ex);
            }
        }

        private byte[] Procesar(bool cifrar, byte[] nonce, byte[] entrada)
        {
            var gcm = new GcmBlockCipher(new AesEngine());
            gcm.Init(cifrar, new AeadParameters(new KeyParameter(_llave), TamanoTag, nonce));
            var salida = new byte[gcm.GetOutputSize(entrada.Length)];
            var n = gcm.ProcessBytes(entrada, 0, entrada.Length, salida, 0);
            n += gcm.DoFinal(salida, n);
            return salida.Take(n).ToArray();
        }
    }
}
