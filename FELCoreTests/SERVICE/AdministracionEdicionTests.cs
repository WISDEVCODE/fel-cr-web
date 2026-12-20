using FELWPF.SERVICE;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace FELWPFTests.SERVICE
{
    [TestClass]
    public class AdministracionEdicionTests
    {
        private static EmpresaEdicion EmpresaValida() => new EmpresaEdicion
        {
            IdCertificador = 1, Nit = "1234567-8", NombreEmisor = "Empresa de prueba", Direccion = "Calle 1", NombreEmpreSae = "SAE80Empre01", SufijoTabla = "01",
        };

        [TestMethod]
        public void Empresa_DatosMinimosSonValidos()
        {
            Assert.AreEqual(0, AdministracionValidacion.Empresa(EmpresaValida()).Count);
        }

        [TestMethod]
        public void Empresa_ExigeCertificadorYNit()
        {
            var e = EmpresaValida();
            e.IdCertificador = 0;
            e.Nit = " ";
            Assert.AreEqual(2, AdministracionValidacion.Empresa(e).Count);
        }

        [TestMethod]
        public void Empresa_RechazaSufijoQueNoSeaDeDosDigitos()
        {
            var e = EmpresaValida();
            e.SufijoTabla = "123";
            Assert.AreEqual(1, AdministracionValidacion.Empresa(e).Count);
        }

        [TestMethod]
        public void Sucursal_ExigeNombreYCodigoNumerico()
        {
            var e = new SucursalEdicion { Nombre = "", CodigoEstablecimiento = "" };
            Assert.AreEqual(2, AdministracionValidacion.Sucursal(e).Count);
            Assert.AreEqual(0, AdministracionValidacion.Sucursal(new SucursalEdicion { Nombre = "Central", CodigoEstablecimiento = "1" }).Count);
        }

        [TestMethod]
        public void Certificador_ExigeNombreYLimitaLasUrls()
        {
            var e = new CertificadorEdicion { Nombre = "", EndPoint = new string('x', 101) };
            Assert.AreEqual(2, AdministracionValidacion.Certificador(e).Count);
        }
    }
}
