namespace DTECore.Hacienda
{
    /// <summary>Resultado de armar el XML de un documento Hacienda v4.4.</summary>
    public class ResultadoGeneracion
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string Xml { get; set; }
    }
}
