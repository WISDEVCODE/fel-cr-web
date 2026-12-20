namespace DTECore.Hacienda
{
    // shortcut: no genera XML; falta el XSD de Hacienda v4.4 y la confirmación del mapeo FACT/FCAM/FEXP -> códigos. Upgrade: implementar con el XSD oficial y pruebas de esquema.
    public class GeneradorFacturaElectronicaStub : IGeneradorHacienda
    {
        public string TipoDocumento => "01";

        public ResultadoGeneracion Generar(object documento)
        {
            return new ResultadoGeneracion
            {
                Success = false,
                Message = "Generador Hacienda v4.4 pendiente de XSD",
                Xml = null,
            };
        }
    }
}
