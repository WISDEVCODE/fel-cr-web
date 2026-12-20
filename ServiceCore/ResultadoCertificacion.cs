namespace ServiceCore
{
    /// <summary>Respuesta de un certificador a registro o anulación.</summary>
    public class ResultadoCertificacion
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public string UUID { get; set; }
        public string XmlRespuesta { get; set; }
    }
}
