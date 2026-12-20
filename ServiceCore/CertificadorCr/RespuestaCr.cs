namespace ServiceCore.CertificadorCr
{
    /// <summary>Respuesta de un endpoint del certificador de Costa Rica (makeXML, consultahacienda, consultapdf...).</summary>
    public sealed class RespuestaCr
    {
        /// <summary>Código de respuesta del proceso: 1 = correcto (ver catálogo de respuestas del certificador).</summary>
        public int Code { get; set; }
        public string Status { get; set; }
        public string Data { get; set; }
        public string Clave { get; set; }
        public string IndEstado { get; set; }
        public string MimeType { get; set; }
        public System.Collections.Generic.List<string> Nodos { get; set; } = new System.Collections.Generic.List<string>();
        /// <summary>JSON crudo de la respuesta, para la bitácora.</summary>
        public string Raw { get; set; }
    }
}
