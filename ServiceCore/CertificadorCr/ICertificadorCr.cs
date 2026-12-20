namespace ServiceCore.CertificadorCr
{
    /// <summary>
    /// Endpoints del certificador de Costa Rica según los docs (makeXML, consultahacienda, consultapdf).
    /// Hay dos implementaciones: la simulada (ambiente de pruebas sin red) y, cuando esté definida, la HTTP real.
    /// </summary>
    public interface ICertificadorCr
    {
        string Nombre { get; }
        RespuestaCr MakeXml(string solicitudJson);
        RespuestaCr ConsultaHacienda(string clave);
        RespuestaCr ConsultaPdf(string clave);
    }
}
