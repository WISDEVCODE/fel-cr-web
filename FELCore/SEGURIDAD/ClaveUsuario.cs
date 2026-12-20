using System;
using Org.BouncyCastle.Crypto.Digests;
using Org.BouncyCastle.Crypto.Generators;
using Org.BouncyCastle.Security;

namespace FELWPF.SEGURIDAD
{
    // Clave de usuario: PBKDF2-SHA512 con sal propia. Formato versionado:
    //   PBKDF2$sha512$<iteraciones>$<sal base64>$<hash base64>
    // Las claves antiguas (cifrado AES fijo de Seguridad.cs) no tienen ese prefijo:
    // se verifican solo para migrarlas (ver MigracionClaves).
    public static class ClaveUsuario
    {
        private const string Prefijo = "PBKDF2$sha512$";
        private const int Iteraciones = 210000;
        private const int TamanoSal = 16;
        private const int TamanoHash = 64;

        public static bool EsFormatoNuevo(string guardada) =>
            !string.IsNullOrEmpty(guardada) && guardada.StartsWith(Prefijo, StringComparison.Ordinal);

        public static string Crear(string clave)
        {
            if (string.IsNullOrEmpty(clave)) throw new ArgumentException("La clave no puede estar vacia.", nameof(clave));
            var sal = new SecureRandom().GenerateSeed(TamanoSal);
            var hash = Derivar(clave, sal, Iteraciones);
            return $"{Prefijo}{Iteraciones}${Convert.ToBase64String(sal)}${Convert.ToBase64String(hash)}";
        }

        // Verifica una clave contra el formato nuevo. Devuelve false si el formato no es el nuevo.
        public static bool Verificar(string guardada, string clave)
        {
            if (!EsFormatoNuevo(guardada) || string.IsNullOrEmpty(clave)) return false;
            var partes = guardada.Split('$');
            // PBKDF2, sha512, iteraciones, sal, hash
            if (partes.Length != 5 || !int.TryParse(partes[2], out var iteraciones) || iteraciones <= 0) return false;
            var sal = Convert.FromBase64String(partes[3]);
            var esperado = Convert.FromBase64String(partes[4]);
            var calculado = Derivar(clave, sal, iteraciones);
            return IgualesEnTiempoConstante(calculado, esperado);
        }

        private static byte[] Derivar(string clave, byte[] sal, int iteraciones)
        {
            var generador = new Pkcs5S2ParametersGenerator(new Sha512Digest());
            generador.Init(System.Text.Encoding.UTF8.GetBytes(clave), sal, iteraciones);
            var llave = (Org.BouncyCastle.Crypto.Parameters.KeyParameter)generador.GenerateDerivedMacParameters(TamanoHash * 8);
            return llave.GetKey();
        }

        private static bool IgualesEnTiempoConstante(byte[] a, byte[] b)
        {
            if (a.Length != b.Length) return false;
            int diferencia = 0;
            for (int i = 0; i < a.Length; i++) diferencia |= a[i] ^ b[i];
            return diferencia == 0;
        }
    }
}
