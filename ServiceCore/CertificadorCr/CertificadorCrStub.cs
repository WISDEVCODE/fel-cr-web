namespace ServiceCore.CertificadorCr
{
    // shortcut: sin red. Falta el proveedor certificador de Costa Rica (API, credenciales de prueba y firma XAdES). Upgrade: una clase que herede de Service con certificación, anulación y consulta.
    public class CertificadorCrStub
    {
        public const string Mensaje = "Certificador de Costa Rica no configurado";

        public (bool Success, string Message) Certificar(string xml)
        {
            return (false, Mensaje);
        }
    }
}
