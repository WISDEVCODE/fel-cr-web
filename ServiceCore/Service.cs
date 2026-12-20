using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Net;

namespace ServiceCore
{
    /// <summary>
    /// Objeto que contiene la base para crear nuevas implementaciones de certificadores
    /// </summary>
    public abstract class Service
    {
        /// <summary>
        /// URL base de servicio. Ej. "https://dev.api.ifacere-fel.com/fel-dte-services/api"
        /// </summary>
        public string BaseUri { get; set; }

        /// <summary>
        /// Usuario para autenticación en API en caso no se provea token
        /// </summary>
        public string User { get; set; }

        /// <summary>
        /// Llave para autenticacion en API en caso no se provea token
        /// </summary>
        public string Key { get; set; }

        /// <summary>
        /// Token para autenticación en caso no se provea usuario y contraseña
        /// </summary>
        public string Token { get; set; }

        public Service()
        {
            this.SecureServicePort();
        }

        public Service(string baseUri)
        {
            this.BaseUri = baseUri;
            this.SecureServicePort();
        }

        public Service(string baseUri, string user, string key)
        {
            this.BaseUri = baseUri;
            this.User = user;
            this.Key = key;
            this.SecureServicePort();
        }

        public Service(string baseUri, string token)
        {
            this.BaseUri = baseUri;
            this.Token = token;
            this.SecureServicePort();
        }

        #region Specs
        /// <summary>
        /// Obtiene el token para autenticación de API
        /// </summary>
        /// <param name="user">Usuario proveído por certificador</param>
        /// <param name="key">Llave proveída por certificador</param>
        /// <returns>Token para autenticación</returns>
        #endregion
        public virtual string GetToken()
        {
            throw new NotImplementedException("Método no implementado");
        }

        #region Specs
        /// <summary>
        /// Registra xml en certificador
        /// </summary>
        /// <param name="id">UUID interno de documento</param>
        /// <param name="xml">XML que representa DTE a registrar, tomar como observación que el xml tiene que estar firmado</param>
        /// <returns>Objeto que contiene certificación de documento SAT</returns>
        #endregion
        public virtual ResultadoCertificacion Register(string id, string xml)
        {
            throw new NotImplementedException("Método no implementado");
        }

        #region
        /// <summary>
        /// Anula documento en certificador
        /// </summary>
        /// <param name="id">UUID interno de documento</param>
        /// <param name="xml">XML que representa DTE de anulación a registrar, tomar como observación que el xml tiene que estar firmado</param>
        /// <returns>Objeto que contiene certificación de documento SAT</returns>
        #endregion
        public virtual ResultadoCertificacion Annulment(string id, string xml)
        {
            throw new NotImplementedException("Método no implementado");
        }

        #region Specs
        /// <summary>
        /// Retorna xml que representa UUID de documento
        /// </summary>
        /// <param name="id">uuid de documento</param>
        /// <returns>XML que representa dte de SAT</returns>
        #endregion
        public virtual string ReturnXML(string id)
        {
            throw new NotImplementedException("Método no implementado");
        }

        /// Retorna PDF que representa UUID de documento
        /// </summary>
        /// <param name="id">UUID de documento</param>
        /// <returns>PDF codificado en string base64</returns>


        public virtual string ReturnPDF(string id)
        {
            throw new NotImplementedException("Método no implementado");
        }
        #region Specs
        /// <summary>

        #region Specs
        /// <summary>
        /// Valida si ya existe documento en los registros del certificador
        /// </summary>
        /// <param name="id">UUID interno que representa el documento a registrar</param>
        /// <returns>En caso de existir retorna la certificación con el UUID</returns>
        #endregion
        public virtual string Verify(string id)
        {
            throw new NotImplementedException("Método no implementado");
        }

        #region Specs
        /// <summary>
        /// Valida el documento del emisor y comprueba que todos los datos son correctos
        /// </summary>
        /// <param name="xml">XML que representa el dte a validar</param>
        /// <returns>Devuelve true en caso de ser correcto o una excepción con el listado de errores encontrados</returns>
        #endregion
        public virtual bool Validate(string xml)
        {
            throw new NotImplementedException("Método no implementado");
        }

        private void SecureServicePort()
        {
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls | SecurityProtocolType.Tls11 | SecurityProtocolType.Tls12;
        }
    }
}
#endregion