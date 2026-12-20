namespace FELWPF.SERVICE
{
    // Datos que la API recibe para editar una empresa (tabla Company), una sucursal (Subsidiary) o un certificador (Certificador).
    public sealed class EmpresaEdicion
    {
        public int IdCertificador { get; set; }
        public string Nit { get; set; }
        public string NombreEmisor { get; set; }
        public string Direccion { get; set; }
        public string Municipio { get; set; }
        public string Provincia { get; set; }
        public string Telefono { get; set; }
        public string CarpetaDTE { get; set; }
        // Base de SAE de la empresa y sufijo de tablas (SAE: CLIE01, FACTF01, ...)
        public string NombreEmpreSae { get; set; }
        public string SufijoTabla { get; set; }
        public bool Estado { get; set; }
    }

    public sealed class SucursalEdicion
    {
        public string Nombre { get; set; }
        public string CodigoEstablecimiento { get; set; }
        public string CodigoPostal { get; set; }
        public string Pais { get; set; }
        public string CarpetaSucursal { get; set; }
        public bool Estado { get; set; }
    }

    public sealed class CertificadorEdicion
    {
        public string Nombre { get; set; }
        public string NombreComercial { get; set; }
        public string NitCertificador { get; set; }
        public string EndPoint { get; set; }
        public string EndPointImpresion { get; set; }
        public string MakeXmlEndpoint { get; set; }
        public string SendXmlEndpoint { get; set; }
        public string GetDocumentEndpoint { get; set; }
        public string GetDgtResponseEndpoint { get; set; }
        // Legacy Certificador.Key (Client ID del IdP) y Certificador.SecurityKey (URL para obtener el token)
        public string ClienteId { get; set; }
        public string UrlToken { get; set; }
        public bool Estado { get; set; }
        // Solo escritura: vacios = no cambian
        public string UsuarioWs { get; set; }
        public string PasswordWs { get; set; }
    }
}
