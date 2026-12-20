using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ServiceCore
{
    /// <summary>
    /// Excepción utilizada para enviar errores personalizados en integración
    /// </summary>
    public class IntegrationException : Exception
    {
        public List<IntegrationError> Errors { get; set; }

        public IntegrationException() : base() { }

        public IntegrationException(string message) : base(message) { }

        public IntegrationException(string message, Exception innerException) : base(message, innerException) { }

        public IntegrationException(string message, List<IntegrationError> errors) : base(message)
        {            
            this.Errors = errors;
        }

        public override string ToString()
        {
            return string.Format("Error: {0}{1}Errores: {2}{3}", this.Message, Environment.NewLine, Environment.NewLine, String.Join(Environment.NewLine, Errors));
        }
    }
}
