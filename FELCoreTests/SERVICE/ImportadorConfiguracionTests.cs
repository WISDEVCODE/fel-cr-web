using System;
using System.IO;
using FELWPF.CONTROLLER;
using FELWPF.SERVICE;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Newtonsoft.Json;

namespace FELWPFTests.SERVICE
{
    [TestClass]
    public class ImportadorConfiguracionTests
    {
        private static string Token(string sistema)
        {
            var json = JsonConvert.SerializeObject(new
            {
                Instancia = "servidor-prueba\\SQLEXPRESS".EncriptarDatos(),
                Nit = "1234567-8",
                NombreCliente = "Cliente de prueba",
                FechaVencimiento = "2030-01-01",
                Sistema = sistema,
            });
            return json.EncriptarDatos();
        }

        [TestMethod]
        public void Importar_CreaElArchivoQueLeeElWorker()
        {
            var dir = Path.Combine(Path.GetTempPath(), "felcfg-" + Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(dir);
            var ruta = Path.Combine(dir, "Configuration.cfg");

            var r = ImportadorConfiguracion.Importar(Token("FELCR"), "sa", "clave-sql", 30, ruta, false);

            Assert.IsTrue(r.Exito, r.Mensaje);
            Assert.AreEqual("Cliente de prueba", r.Cliente);
            var contenido = HandleCgf.ReadCfg(ruta); // ReadCfg ya descifra
            StringAssert.Contains(contenido, "\"User\":\"sa\"");
            StringAssert.Contains(contenido, "\"SyncTime\":30");
        }

        [TestMethod]
        public void Importar_RechazaTokenDeOtroSistema()
        {
            var ruta = Path.Combine(Path.GetTempPath(), "felcfg-" + Guid.NewGuid().ToString("N") + ".cfg");

            var r = ImportadorConfiguracion.Importar(Token("OTRO_SISTEMA"), "sa", "clave", 30, ruta, false);

            Assert.IsFalse(r.Exito);
            Assert.IsFalse(File.Exists(ruta));
        }

        [TestMethod]
        public void Importar_RechazaTokenBasura()
        {
            var r = ImportadorConfiguracion.Importar("no-es-un-token", "sa", "clave", 30, Path.GetTempFileName(), false);
            Assert.IsFalse(r.Exito);
        }
    }
}
