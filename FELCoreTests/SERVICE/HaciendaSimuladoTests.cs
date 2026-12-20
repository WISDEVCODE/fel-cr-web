using DTECore.Hacienda;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Newtonsoft.Json.Linq;
using ServiceCore.CertificadorCr;

namespace FELCoreTests.SERVICE
{
    [TestClass]
    public class HaciendaSimuladoTests
    {
        private static DatosDocumento DocumentoValido(string comprobante = "0000000225") => new DatosDocumento
        {
            Sucursal = "1",
            Comprobante = comprobante,
            Fecha = new System.DateTime(2026, 12, 2),
            CodigoSeguridad = "12345678",
            Emisor = new DatosParte { Nombre = "Empresa Dev CR", Identificacion = "3101234567", Provincia = "San José", Canton = "Central" },
            Receptor = new DatosParte { Nombre = "MEDIGRAY", Identificacion = "101234567", Provincia = "San José" },
            TotalVenta = 1800m, TotalIva = 234m,
            Lineas =
            {
                new LineaDocumento { Numero = 1, Codigo = "4SER000ST", Cabys = "8311000000000", Descripcion = "SERVICIO TECNICO", UnidadMedida = "Sp", Cantidad = 1m, PrecioUnitario = 1800m, TarifaIva = 13m, MontoIva = 234m },
            },
        };

        [TestMethod]
        public void TipoIdentificacion_SegunLongitud()
        {
            Assert.AreEqual("01", ConstructorMakeXml.TipoIdentificacion("101234567"));
            Assert.AreEqual("02", ConstructorMakeXml.TipoIdentificacion("3101234567"));
            Assert.AreEqual("03", ConstructorMakeXml.TipoIdentificacion("12345678901"));
            Assert.AreEqual("", ConstructorMakeXml.TipoIdentificacion("+506 22254416"));
        }

        [TestMethod]
        public void Validar_DocumentoCompletoNoTieneErrores()
        {
            CollectionAssert.AreEqual(new System.Collections.Generic.List<string>(), ConstructorMakeXml.Validar(DocumentoValido()));
        }

        [TestMethod]
        public void Validar_ProductoSinCabysSeReporta()
        {
            var d = DocumentoValido();
            d.Lineas[0].Cabys = "";
            var errores = ConstructorMakeXml.Validar(d);
            Assert.AreEqual(1, errores.Count);
            StringAssert.Contains(errores[0], "CABYS");
        }

        [TestMethod]
        public void Validar_IdentificacionDelReceptorInvalidaSeReporta()
        {
            var d = DocumentoValido();
            d.Receptor.Identificacion = "+506 22254416";
            StringAssert.Contains(string.Join(";", ConstructorMakeXml.Validar(d)), "receptor");
        }

        [TestMethod]
        public void Construir_ArmaLasSecciones()
        {
            var json = ConstructorMakeXml.Construir(DocumentoValido());
            Assert.AreEqual("0000000225", (string)json.SelectToken("clave.comprobante"));
            Assert.AreEqual("001", (string)json.SelectToken("clave.sucursal"));
            Assert.AreEqual("01", (string)json.SelectToken("receptor.identificacion.tipo"));
            Assert.AreEqual("8311000000000", (string)json.SelectToken("detalle[0].codigo_hacienda"));
            Assert.AreEqual("08", (string)json.SelectToken("detalle[0].impuestos[0].CodigoTarifaIVA"));
        }

        [TestMethod]
        public void CodigoTarifaIva_TarifasSoportadas()
        {
            Assert.AreEqual("08", ConstructorMakeXml.CodigoTarifaIva(13m));
            Assert.IsNull(ConstructorMakeXml.CodigoTarifaIva(7m));
        }

        [TestMethod]
        public void Simulado_MakeXml_DevuelveClaveDe50Digitos()
        {
            var json = ConstructorMakeXml.Construir(DocumentoValido("0000000226")).ToString();
            var r = new CertificadorCrSimulado().MakeXml(json);
            Assert.AreEqual(1, r.Code);
            Assert.AreEqual(50, r.Clave.Length);
            Assert.IsFalse(string.IsNullOrEmpty(r.Data));
        }

        [TestMethod]
        public void Simulado_MakeXml_ReceptorInvalidoDevuelveCodigo28()
        {
            var d = DocumentoValido();
            d.Receptor.Identificacion = "000000000";
            var r = new CertificadorCrSimulado().MakeXml(ConstructorMakeXml.Construir(d).ToString());
            Assert.AreEqual(28, r.Code);
            Assert.AreEqual(1, r.Nodos.Count);
        }

        [TestMethod]
        public void Simulado_Hacienda_PasaDeProcesandoAAceptado()
        {
            var clave = new CertificadorCrSimulado().MakeXml(ConstructorMakeXml.Construir(DocumentoValido("0000000227")).ToString()).Clave;
            var sim = new CertificadorCrSimulado();
            Assert.AreEqual("procesando", sim.ConsultaHacienda(clave).IndEstado);
            Assert.AreEqual("aceptado", sim.ConsultaHacienda(clave).IndEstado);
        }

        [TestMethod]
        public void Simulado_Hacienda_ConsecutivoTerminadoEn99SeRechaza()
        {
            var clave = new CertificadorCrSimulado().MakeXml(ConstructorMakeXml.Construir(DocumentoValido("0000000299")).ToString()).Clave;
            Assert.AreEqual("rechazado", new CertificadorCrSimulado().ConsultaHacienda(clave).IndEstado);
        }

        [TestMethod]
        public void Simulado_Pdf_DevuelvePdfEnBase64()
        {
            var clave = new string('1', 50);
            var r = new CertificadorCrSimulado().ConsultaPdf(clave);
            Assert.AreEqual(1, r.Code);
            Assert.AreEqual("application/pdf", r.MimeType);
        }
    }
}
