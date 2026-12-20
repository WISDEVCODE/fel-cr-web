using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;

namespace FELWPF.SERVICE
{
    // Reglas de los datos que llegan desde la API de administracion. Devuelven los errores en espanol,
    // para que la pantalla diga como corregir cada campo. Los largos son los del esquema legacy.
    public static class AdministracionValidacion
    {
        private static readonly Regex UsuarioValido = new Regex("^[A-Za-z0-9._-]{3,50}$", RegexOptions.CultureInvariant);
        private static readonly Regex CodigoSucursal = new Regex("^[0-9]{1,5}$", RegexOptions.CultureInvariant);
        private static readonly Regex Sufijo = new Regex("^[0-9]{2}$", RegexOptions.CultureInvariant);

        public static List<string> Usuario(string userName, string nombre, int roleId, string clave)
        {
            var errores = new List<string>();
            if (userName == null || !UsuarioValido.IsMatch(userName))
                errores.Add("El usuario debe tener de 3 a 50 caracteres: letras, numeros, punto, guion o guion bajo.");
            errores.AddRange(DatosPersona(nombre, roleId));
            if (clave != null)
                errores.AddRange(Clave(clave));
            return errores;
        }

        public static List<string> DatosPersona(string nombre, int roleId)
        {
            var errores = new List<string>();
            if (string.IsNullOrWhiteSpace(nombre) || nombre.Length > 150)
                errores.Add("El nombre es obligatorio y puede tener hasta 150 caracteres.");
            if (roleId <= 0)
                errores.Add("Seleccione un rol.");
            return errores;
        }

        public static List<string> Clave(string clave)
        {
            var errores = new List<string>();
            if (string.IsNullOrEmpty(clave) || clave.Length < 8)
                errores.Add("La clave debe tener al menos 8 caracteres.");
            else if (clave.Length > 128)
                errores.Add("La clave puede tener hasta 128 caracteres.");
            return errores;
        }

        public static List<string> Empresa(EmpresaEdicion e)
        {
            var errores = new List<string>();
            if (e == null) return new List<string> { "Datos incompletos." };
            if (e.IdCertificador <= 0) errores.Add("Seleccione el certificador.");
            Largo(errores, "El NIT", e.Nit, 15, true);
            Largo(errores, "El nombre de la empresa", e.NombreEmisor, 255, true);
            Largo(errores, "La direccion", e.Direccion, 100, true);
            Largo(errores, "El municipio", e.Municipio, 50, false);
            Largo(errores, "La provincia", e.Provincia, 50, false);
            Largo(errores, "El telefono", e.Telefono, 50, false);
            Largo(errores, "La carpeta DTE", e.CarpetaDTE, 250, false);
            Largo(errores, "La base de SAE", e.NombreEmpreSae, 50, true);
            if (string.IsNullOrWhiteSpace(e.SufijoTabla) || !Sufijo.IsMatch(e.SufijoTabla))
                errores.Add("El sufijo de tablas de SAE debe ser de dos digitos (01 a 99).");
            return errores;
        }

        public static List<string> Sucursal(SucursalEdicion e)
        {
            var errores = new List<string>();
            if (e == null) return new List<string> { "Datos incompletos." };
            Largo(errores, "El nombre", e.Nombre, 100, true);
            if (string.IsNullOrWhiteSpace(e.CodigoEstablecimiento) || !CodigoSucursal.IsMatch(e.CodigoEstablecimiento))
                errores.Add("El codigo del establecimiento debe tener de 1 a 5 digitos.");
            Largo(errores, "El codigo postal", e.CodigoPostal, 6, false);
            Largo(errores, "El pais", e.Pais, 2, false);
            Largo(errores, "La carpeta de la sucursal", e.CarpetaSucursal, 150, false);
            return errores;
        }

        public static List<string> Certificador(CertificadorEdicion e)
        {
            var errores = new List<string>();
            if (e == null) return new List<string> { "Datos incompletos." };
            Largo(errores, "El nombre", e.Nombre, 50, true);
            Largo(errores, "El nombre comercial", e.NombreComercial, 100, false);
            Largo(errores, "El NIT del certificador", e.NitCertificador, 100, false);
            Largo(errores, "La URL del servicio", e.EndPoint, 100, false);
            Largo(errores, "La URL de impresion", e.EndPointImpresion, 255, false);
            Largo(errores, "La URL para armar el XML", e.MakeXmlEndpoint, 255, false);
            Largo(errores, "La URL para enviar el XML", e.SendXmlEndpoint, 255, false);
            Largo(errores, "La URL de consulta de documento", e.GetDocumentEndpoint, 255, false);
            Largo(errores, "La URL de consulta ante Hacienda", e.GetDgtResponseEndpoint, 255, false);
            Largo(errores, "El cliente ID del certificador", e.ClienteId, 100, false);
            Largo(errores, "La URL del token", e.UrlToken, 100, false);
            Largo(errores, "El usuario del certificador", e.UsuarioWs, 100, false);
            Largo(errores, "La clave del certificador", e.PasswordWs, 100, false);
            return errores;
        }

        private static void Largo(List<string> errores, string campo, string valor, int maximo, bool obligatorio)
        {
            if (string.IsNullOrWhiteSpace(valor))
            {
                if (obligatorio) errores.Add($"{campo} es obligatorio.");
                return;
            }
            if (valor.Length > maximo) errores.Add($"{campo} puede tener hasta {maximo} caracteres.");
        }

        // Mismas reglas que la consulta de clientes de la WPF: CF no se consulta
        public static List<string> Nit(string nit)
        {
            var errores = new List<string>();
            var limpio = (nit ?? string.Empty).Trim().Replace("-", string.Empty);
            if (limpio.Length == 0 || string.Equals(limpio, "CF", StringComparison.OrdinalIgnoreCase))
                errores.Add("Debe ingresar una identificacion valida (CF no se puede consultar).");
            return errores;
        }

        public static List<string> Rol(string nombre)
        {
            var errores = new List<string>();
            if (string.IsNullOrWhiteSpace(nombre) || nombre.Trim().Length > 25)
                errores.Add("El nombre del rol es obligatorio y puede tener hasta 25 caracteres.");
            return errores;
        }
    }
}
