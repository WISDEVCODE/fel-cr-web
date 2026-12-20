namespace DTECore.Hacienda
{
    /// <summary>Genera el XML de Hacienda v4.4 para un tipo de documento. Una implementación por tipo.</summary>
    public interface IGeneradorHacienda
    {
        /// <summary>Código de tipo de documento de Hacienda (01 FE, 02 ND, 03 NC, 04 TE, 09 FEE).</summary>
        string TipoDocumento { get; }

        ResultadoGeneracion Generar(object documento);
    }
}
