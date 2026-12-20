using System;
using System.Collections.Generic;

namespace DTECore.Hacienda
{
    /// <summary>Datos de un documento listos para armar el JSON de makeXML. Los importes vienen de Aspel SAE (no se recalculan).</summary>
    public sealed class DatosDocumento
    {
        // Componentes de la clave (la arma el certificador a partir de ellos)
        public string Sucursal { get; set; }
        public string Terminal { get; set; } = "00001";
        public string Tipo { get; set; } = "01";
        public string Comprobante { get; set; }
        public string Pais { get; set; } = "506";
        public DateTime Fecha { get; set; }
        public string SituacionPresentacion { get; set; } = "1";
        public string CodigoSeguridad { get; set; }

        public DatosParte Emisor { get; set; }
        public DatosParte Receptor { get; set; }

        public string CondicionVenta { get; set; } = "01";
        public string Moneda { get; set; } = "CRC";
        public decimal TipoCambio { get; set; } = 1m;

        public decimal TotalVenta { get; set; }
        public decimal TotalDescuentos { get; set; }
        public decimal TotalIva { get; set; }

        public List<LineaDocumento> Lineas { get; set; } = new List<LineaDocumento>();
    }

    public sealed class DatosParte
    {
        public string Nombre { get; set; }
        public string Identificacion { get; set; }
        public string NombreComercial { get; set; }
        public string Provincia { get; set; }
        public string Canton { get; set; }
        public string Distrito { get; set; }
        public string Senas { get; set; }
        public string Telefono { get; set; }
        public string Correo { get; set; }
    }

    public sealed class LineaDocumento
    {
        public int Numero { get; set; }
        public string Codigo { get; set; }
        public string Cabys { get; set; }
        public string Descripcion { get; set; }
        public string UnidadMedida { get; set; }
        public decimal Cantidad { get; set; }
        public decimal PrecioUnitario { get; set; }
        public decimal Descuento { get; set; }
        public decimal TarifaIva { get; set; }
        public decimal MontoIva { get; set; }
    }
}
