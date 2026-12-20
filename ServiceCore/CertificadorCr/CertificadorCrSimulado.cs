using System;
using System.Collections.Concurrent;
using System.Linq;
using Newtonsoft.Json.Linq;

namespace ServiceCore.CertificadorCr
{
    /// <summary>
    /// Certificador simulado: responde con las mismas formas de JSON que los docs (makeXML, consultahacienda, consultapdf).
    /// Reglas para probar el flujo (no son reglas de Hacienda):
    /// - makeXML: si el receptor tiene identificación "000000000" responde código 28 (error de validación).
    /// - makeXML: si todo está bien devuelve código 1, la clave de 50 dígitos armada con los componentes del pedido y un XML sellado de prueba.
    /// - consultahacienda: la primera consulta de una clave responde "procesando"; la segunda, "aceptado".
    ///   Si los dos últimos dígitos del consecutivo (posiciones 39-40 de la clave) son "99", responde "rechazado".
    /// - consultapdf: código 1 con un PDF de prueba en base64.
    /// </summary>
    public sealed class CertificadorCrSimulado : ICertificadorCr
    {
        public string Nombre => "CYBERFUEL (simulado)";

        // Consultas por clave: el estado de la DGT avanza con cada consulta
        private static readonly ConcurrentDictionary<string, int> Consultas = new ConcurrentDictionary<string, int>();

        private const string PdfPrueba = "JVBERi0xLjQKJSBQREYgZGUgcHJ1ZWJhIEZFTENSCjEgMCBvYmo8PC9UeXBlL0NhdGFsb2cvUGFnZXMgMiAwIFI+PmVuZG9iagoyIDAgb2JqPDwvVHlwZS9QYWdlcy9LaWRzWzMgMCBSXS9Db3VudCAxPj5lbmRvYmoKMyAwIG9iajw8L1R5cGUvUGFnZS9QYXJlbnQgMiAwIFIvTWVkaWFCb3hbMCAwIDMwMCAxNDRdL0NvbnRlbnRzIDQgMCBSPj5lbmRvYmoKNCAwIG9iajw8L0xlbmd0aCA0ND4+c3RyZWFtCkJUIC9GMSAxOCBUZiA1MCA5MCBUZCAoUERGIGRlIHBydWViYSkgVGogRVQKZW5kc3RyZWFtCmVuZG9iagp0cmFpbGVyCjw8L1Jvb3QgMSAwIFI+Pgo=";

        public RespuestaCr MakeXml(string solicitudJson)
        {
            var s = JObject.Parse(solicitudJson);
            var receptorId = (string)s.SelectToken("receptor.identificacion.numero") ?? string.Empty;
            if (receptorId == "000000000")
            {
                return Respuesta(new JObject
                {
                    ["code"] = 28, ["status"] = 200, ["data"] = "Error al validar datos.",
                    ["nodos"] = new JArray("Nodo: receptor.identificacion. Número inválido."),
                    ["error"] = "Validación de datos",
                }, codigo: 28, nodos: "Nodo: receptor.identificacion. Número inválido.");
            }

            var clave = ArmarClave(s);
            var xml = Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(
                "<FacturaElectronica><Clave>" + clave + "</Clave><Simulado>true</Simulado></FacturaElectronica>"));
            return Respuesta(new JObject
            {
                ["fecha"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:sszzz"),
                ["clave"] = clave,
                ["data"] = xml,
                ["status"] = "200",
                ["code"] = 1,
            }, codigo: 1, clave: clave, data: xml);
        }

        public RespuestaCr ConsultaHacienda(string clave)
        {
            if (string.IsNullOrEmpty(clave) || clave.Length != 50)
                return Respuesta(new JObject { ["code"] = 33, ["status"] = 200, ["data"] = "Error al validar datos." }, codigo: 33);

            var n = Consultas.AddOrUpdate(clave, 1, (_, previo) => previo + 1);
            string estado;
            if (clave.Substring(39, 2) == "99") estado = "rechazado";
            else estado = n == 1 ? "procesando" : "aceptado";

            return Respuesta(new JObject
            {
                ["status"] = "200",
                ["code"] = 1,
                ["hacienda_result"] = new JObject
                {
                    ["clave"] = clave,
                    ["fecha"] = DateTime.Now.ToString("yyyy-MM-ddTHH:mm:sszzz"),
                    ["ind-estado"] = estado,
                    ["respuesta-xml"] = Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes("<MensajeHacienda><Estado>" + estado + "</Estado></MensajeHacienda>")),
                },
            }, codigo: 1, clave: clave, indEstado: estado);
        }

        public RespuestaCr ConsultaPdf(string clave)
        {
            if (string.IsNullOrEmpty(clave) || clave.Length != 50)
                return Respuesta(new JObject { ["code"] = 28, ["status"] = 200, ["data"] = "Error al validar datos." }, codigo: 28);
            return Respuesta(new JObject
            {
                ["data"] = PdfPrueba,
                ["status"] = "200",
                ["code"] = 1,
                ["mimetype"] = "application/pdf",
                ["titulo"] = clave + ".pdf",
            }, codigo: 1, clave: clave, data: PdfPrueba, mime: "application/pdf");
        }

        // Clave de 50 dígitos: país(3) día(2) mes(2) año(2) cédula emisor(12) sucursal(3) terminal(5) tipo(2) comprobante(10) situación(1) seguridad(8)
        private static string ArmarClave(JObject s)
        {
            var c = s["clave"];
            var cedula = Digitos((string)s.SelectToken("emisor.identificacion.numero"), 12);
            return (string)c["pais"] + Digitos((string)c["dia"], 2) + Digitos((string)c["mes"], 2) + Digitos((string)c["anno"], 2)
                + cedula + Digitos((string)c["sucursal"], 3) + Digitos((string)c["terminal"], 5) + Digitos((string)c["tipo"], 2)
                + Digitos((string)c["comprobante"], 10) + Digitos((string)c["situacion_presentacion"], 1) + Digitos((string)c["codigo_seguridad"], 8);
        }

        private static string Digitos(string valor, int largo)
        {
            var solo = new string((valor ?? string.Empty).Where(char.IsDigit).ToArray());
            return solo.PadLeft(largo, '0').Substring(solo.Length > largo ? solo.Length - largo : 0);
        }

        private static RespuestaCr Respuesta(JObject cuerpo, int codigo, string clave = null, string data = null, string indEstado = null, string mime = null, string nodos = null)
        {
            var r = new RespuestaCr
            {
                Code = codigo,
                Status = "200",
                Data = data,
                Clave = clave,
                IndEstado = indEstado,
                MimeType = mime,
                Raw = cuerpo.ToString(Newtonsoft.Json.Formatting.None),
            };
            if (nodos != null) r.Nodos.Add(nodos);
            return r;
        }
    }
}
