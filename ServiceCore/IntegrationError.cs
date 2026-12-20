using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ServiceCore
{
    /// <summary>
    /// Error en integración
    /// </summary>
    public class IntegrationError
    {
        /// <summary>
        /// Código de error enviado por certificador
        /// </summary>
        public string Code { get; set; }

        /// <summary>
        /// Descripción del error enviado por certificador
        /// </summary>
        public string Description { get; set; }

        public IntegrationError() { }

        public IntegrationError(string code, string description)
        {
            this.Code = code;
            this.Description = description;
        }

        public override string ToString()
        {
            return string.Format("{0}-{1}", Code, Description);
        }
    }
}
