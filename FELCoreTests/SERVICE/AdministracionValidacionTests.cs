using FELWPF.SERVICE;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace FELWPFTests.SERVICE
{
    [TestClass]
    public class AdministracionValidacionTests
    {
        [TestMethod]
        public void Usuario_DatosCorrectosNoTienenErrores()
        {
            CollectionAssert.AreEqual(new System.Collections.Generic.List<string>(), AdministracionValidacion.Usuario("ana.perez_1", "Ana Perez", 2, "clave-larga"));
        }

        [TestMethod]
        public void Usuario_RechazaNombreConEspaciosOCaracteresRaros()
        {
            Assert.AreEqual(1, AdministracionValidacion.Usuario("ana perez", "Ana Perez", 2, null).Count);
            Assert.AreEqual(1, AdministracionValidacion.Usuario("ab", "Ana Perez", 2, null).Count);
            Assert.AreEqual(1, AdministracionValidacion.Usuario("ana'; DROP", "Ana Perez", 2, null).Count);
        }

        [TestMethod]
        public void Clave_ExigeOchoCaracteres()
        {
            Assert.AreEqual(1, AdministracionValidacion.Clave("corta").Count);
            Assert.AreEqual(0, AdministracionValidacion.Clave("12345678").Count);
        }

        [TestMethod]
        public void DatosPersona_ExigeRol()
        {
            Assert.AreEqual(1, AdministracionValidacion.DatosPersona("Ana Perez", 0).Count);
        }

        [TestMethod]
        public void Rol_NombreDeHasta25Caracteres()
        {
            Assert.AreEqual(0, AdministracionValidacion.Rol("Contador").Count);
            Assert.AreEqual(1, AdministracionValidacion.Rol(new string('x', 26)).Count);
            Assert.AreEqual(1, AdministracionValidacion.Rol("   ").Count);
        }
    }
}
