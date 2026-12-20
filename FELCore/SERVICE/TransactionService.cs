using FELWPF.MODEL;
using ServiceCore.CertificadorCr;

namespace FELWPF.SERVICE
{
    /// <summary>
    /// Ciclo de certificación y anulación del worker. Stub: no toca documentos hasta tener
    /// el generador Hacienda v4.4 y el certificador de Costa Rica (ver docs/MIGRACION.md).
    /// </summary>
    public static class TransactionService
    {
        // shortcut: no procesa pendientes; los documentos quedan en PENDIENTE. Upgrade: tomar pendientes, generar con IGeneradorHacienda, certificar y guardar bitácora.
        public static ResponseModel<bool> Certificacion()
        {
            return new ResponseModel<bool> { Success = false, Message = CertificadorCrStub.Mensaje, Object = false };
        }

        // shortcut: no anula; falta la nota de crédito/anulación de Hacienda. Upgrade: implementar con el flujo de anulación del proveedor y su bitácora propia.
        public static ResponseModel<bool> Anulacion()
        {
            return new ResponseModel<bool> { Success = false, Message = CertificadorCrStub.Mensaje, Object = false };
        }

        public static ResponseModel<bool> Anulacion(string id, string certificador)
        {
            return new ResponseModel<bool> { Success = false, Message = CertificadorCrStub.Mensaje, Object = false };
        }
    }
}
