using System.Collections.Generic;
using System.IO;
using System.Net;

namespace ServiceCore
{
    public static class Helpers
    {
        /// <summary>
        /// Enumerador para prevenir dejar escrito el método del request
        /// </summary>
        public enum Method
        {
            POST,
            GET,
            PUT,
            DELETE
        }

        /// <summary>
        /// Enumerador para prevenir dejar escrito el tipo de contenido del request
        /// </summary>
        public enum ContentType
        {
            XML,
            JSON
        }
        /// <summary>
        /// Enumerador para prevenir dejar escrito el nombre del certificador
        /// </summary>
        public enum Certificadores
        {
            INFILE,
            MEGAPRINT,
            COFIDI,
            GUATEFAC
        }

        #region Specs
        /// <summary>
        /// Crea el encabezado del request a enviar al certificador
        /// </summary>
        /// <param name="request">HttpWebRequest creado a partir de la Url</param>
        /// <param name="authorize">Específica si se agrega el Bearer token al request</param>
        /// <param name="token">Token de autorización</param>
        /// <param name="method">Tipo de método del request</param>
        /// <param name="contentType">Tipo de contenido de request</param>
        #endregion
        public static void BuildHeader(HttpWebRequest request, bool authorize = false, string token = "", Method method = Method.POST, ContentType contentType = ContentType.XML)
        {
            request.Method = method.ToString();
            request.ContentType = string.Format("application/{0}", contentType.ToString().ToLower());
            if (authorize)
                request.Headers.Add("Authorization", "Bearer " + token.Trim());
        }

        public static void RequestStream(byte[] _data, Stream _stream)
        {
            using (var stream = _stream)
            {
                stream.Write(_data, 0, _data.Length);
            }
        }
    }
}
