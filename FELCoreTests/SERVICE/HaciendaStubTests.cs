using DTECore.Hacienda;
using FELWPF.SERVICE;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace FELCoreTests.SERVICE
{
    [TestClass]
    public class HaciendaStubTests
    {
        [TestMethod]
        public void GeneradorStub_NoProduceXml_YRespondeMotivo()
        {
            var r = new GeneradorFacturaElectronicaStub().Generar(null);

            Assert.IsFalse(r.Success);
            Assert.IsNull(r.Xml);
            StringAssert.Contains(r.Message, "pendiente de XSD");
        }

        [TestMethod]
        public void Certificacion_Stub_NoReportaExito()
        {
            var r = TransactionService.Certificacion();

            Assert.IsFalse(r.Success);
            Assert.IsFalse(r.Object);
        }
    }
}
