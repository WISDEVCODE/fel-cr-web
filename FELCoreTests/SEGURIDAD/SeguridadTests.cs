using System;
using FELWPF.SEGURIDAD;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Org.BouncyCastle.Security;

namespace FELWPFTests.SEGURIDAD
{
    [TestClass]
    public class SeguridadTests
    {
        [TestMethod]
        public void ClaveUsuario_CreaFormatoNuevoYVerificaLaClave()
        {
            var guardada = ClaveUsuario.Crear("secreta-123");

            Assert.IsTrue(ClaveUsuario.EsFormatoNuevo(guardada));
            Assert.IsTrue(ClaveUsuario.Verificar(guardada, "secreta-123"));
            Assert.IsFalse(ClaveUsuario.Verificar(guardada, "otra"));
        }

        [TestMethod]
        public void ClaveUsuario_DosHashesDeLaMismaClaveSonDistintos()
        {
            Assert.AreNotEqual(ClaveUsuario.Crear("igual"), ClaveUsuario.Crear("igual"));
        }

        [TestMethod]
        public void ClaveUsuario_FormatoHeredadoNoSeVerificaComoNuevo()
        {
            Assert.IsFalse(ClaveUsuario.EsFormatoNuevo("8b1F3x0Qe2UuZ7wqj4YhLg=="));
            Assert.IsFalse(ClaveUsuario.Verificar("8b1F3x0Qe2UuZ7wqj4YhLg==", "cualquiera"));
        }

        [TestMethod]
        public void ClaveUsuario_RechazaFormatoMalformado()
        {
            Assert.IsFalse(ClaveUsuario.Verificar("PBKDF2$sha512$abc$x$y", "x"));
            Assert.IsFalse(ClaveUsuario.Verificar("PBKDF2$sha512$210000$solo-sal", "x"));
        }

        [TestMethod]
        public void CifradoInstalacion_IdaYVueltaYDetectaAlteracion()
        {
            var cifrado = new CifradoInstalacion(new SecureRandom().GenerateSeed(32));

            var texto = cifrado.Cifrar("usuarioWS:clave-del-certificador");
            Assert.AreEqual("usuarioWS:clave-del-certificador", cifrado.Descifrar(texto));

            var partes = texto.Split('.');
            var alterado = partes[0] + "." + partes[1] + "." + (partes[2][0] == 'A' ? "B" : "A") + partes[2].Substring(1);
            Assert.ThrowsException<System.Security.Cryptography.CryptographicException>(() => cifrado.Descifrar(alterado));
        }

        [TestMethod]
        public void CifradoInstalacion_OtraLlaveNoDescifra()
        {
            var texto = new CifradoInstalacion(new SecureRandom().GenerateSeed(32)).Cifrar("dato");
            var otra = new CifradoInstalacion(new SecureRandom().GenerateSeed(32));

            Assert.ThrowsException<System.Security.Cryptography.CryptographicException>(() => otra.Descifrar(texto));
        }
    }
}
