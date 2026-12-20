using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace FELWPF.HELPER
{
    public static class Extensions
    {
        /// <summary>
        /// Replace Accents in the string
        /// </summary>
        /// <param name="text"></param>
        /// <returns></returns>
        public static string NormalizeAccent(this string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return text;

            text = text.Replace("á", "&aacute;"); // Manejador de la á con acento.
            text = text.Replace("Á", "&Aacute;"); // Manejador de la Á con acento.
            text = text.Replace("é", "&eacute;"); // Manejador de la é con acento.
            text = text.Replace("É", "&Eacute;"); // Manejador de la É con acento.
            text = text.Replace("í", "&iacute;"); // Manejador de la í con acento.
            text = text.Replace("Í", "&Iacute;"); // Manejador de la Í con acento.
            text = text.Replace("ó", "&oacute;"); // Manejador de la ó con acento.
            text = text.Replace("Ó", "&Oacute;"); // Manejador de la Ó con acento.
            text = text.Replace("ú", "&uacute;"); // Manejador de la ú con acento.
            text = text.Replace("Ú", "&Uacute;"); // Manejador de la Ú con acento.
            text = text.Replace("ñ", "&ntilde;"); // Manejador de la ñ con acento.
            text = text.Replace("Ñ", "&Ntilde;"); // Manejador de la Ñ con acento.
            return text;
        }

        /// <summary>
        /// Remove accents of an string
        /// </summary>
        /// <param name="text">String representing the text to normalize</param>
        /// <returns>Normalized text</returns>
        public static string NormalizeSpecialCharacters(this string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return text;

            text = text.Normalize(NormalizationForm.FormD);
            var chars = text.Where(c => CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark).ToArray();
            return new string(chars).Normalize(NormalizationForm.FormC);
        }
    }
}
