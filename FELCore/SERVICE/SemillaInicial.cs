using System;
using System.Collections.Generic;
using FELWPF.DAO;
using FELWPF.SEGURIDAD;
using Microsoft.Data.SqlClient;

namespace FELWPF.SERVICE
{
    // Datos iniciales que corren al arrancar. Son idempotentes: si ya existen, no cambian nada.
    // Las columnas y tablas las crean los scripts de database/Upgrade. Aqui solo van el rol ADMIN
    // (todos los permisos) y el usuario admin con clave inicial que debe cambiar al entrar.
    public static class SemillaInicial
    {
        public const string NombreRolAdmin = "ADMIN";
        public const string UsuarioAdmin = "admin";
        public const string ClaveAdminInicial = "admin";
        public const string CertificadorCr = "CYBERFUEL";

        // Columna legacy de Certificador -> URL del ambiente de pruebas (sandbox .44). PrintEndPoint es la URL de impresion (PDF).
        private static readonly (string Columna, string Url)[] EndpointsCyberfuel =
        {
            ("MakeXmlEndpoint", "https://www.ComprobantesElectronicosCR.com/api/makeXML.stag.44"),
            ("SendXmlEndpoint", "https://www.ComprobantesElectronicosCR.com/api/sendXML.stag.44"),
            ("GetDocumentEndpoint", "https://www.ComprobantesElectronicosCR.com/api/consultadocumento.stag.44"),
            ("GetDgtResponseEndpoint", "https://www.ComprobantesElectronicosCR.com/api/consultahacienda.stag.44"),
            ("PrintEndPoint", "https://www.ComprobantesElectronicosCR.com/api/consultapdf.stag.44"),
        };

        public static List<string> Aplicar()
        {
            var acciones = new List<string>();
            var dao = new DaoActions();

            // Certificador de Costa Rica. Solo se conoce el nombre: el resto de datos (endpoints, usuario, llave) se captura despues.
            var existeCertificador = Convert.ToInt32(dao.EscalarParametrizado("SELECT COUNT(*) FROM [dbo].[Certificador] WHERE Name = @Nombre", new SqlParameter("@Nombre", CertificadorCr))) > 0;
            if (!existeCertificador)
            {
                dao.EscalarParametrizado(
                    "INSERT INTO [dbo].[Certificador] (Name, CommercialName, Nit, EndPoint, PrintEndPoint, UsuarioWS, PasswordWS, State) VALUES (@Nombre, @Nombre, '', '', '', '', '', 1); SELECT 1;",
                    new SqlParameter("@Nombre", CertificadorCr));
                acciones.Add("Certificador CYBERFUEL creado");
            }
            else
            {
                acciones.Add("Certificador CYBERFUEL ya existe");
            }
            // Endpoints publicos de CYBERFUEL (ambiente de pruebas). Solo llenan campos vacios: un cambio hecho desde el CRUD se respeta.
            foreach (var (columna, url) in EndpointsCyberfuel)
            {
                dao.EscalarParametrizado(
                    $"UPDATE [dbo].[Certificador] SET [{columna}] = @Url WHERE Name = @Nombre AND ISNULL([{columna}], '') = ''; SELECT 1;",
                    new SqlParameter("@Url", url), new SqlParameter("@Nombre", CertificadorCr));
            }

            // El rol ADMIN siempre tiene todos los permisos (tambien en bases que ya lo tenian)
            var idRol = dao.EscalarParametrizado("SELECT TOP 1 Id FROM [dbo].[Role] WHERE Name = @Nombre", new SqlParameter("@Nombre", NombreRolAdmin));
            if (idRol == null || idRol == DBNull.Value)
            {
                idRol = dao.EscalarParametrizado(
                    "INSERT INTO [dbo].[Role] (Name, State, CanCancel, CanDiscard, CanAccessDocuments, CanQueryClients, CanCreateClients, CanAccessUsers, CanAccessRoles, CanAccessCompanies, CanAccessCertifiers, CanAccessLogs, CanAccessConfigurations, CanAccessMonitor, CanSign) " +
                    "VALUES (@Nombre, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1); SELECT SCOPE_IDENTITY();",
                    new SqlParameter("@Nombre", NombreRolAdmin));
                acciones.Add("Rol ADMIN creado con todos los permisos");
            }
            else
            {
                dao.EscalarParametrizado(
                    "UPDATE [dbo].[Role] SET State = 1, CanCancel = 1, CanDiscard = 1, CanAccessDocuments = 1, CanQueryClients = 1, CanCreateClients = 1, " +
                    "CanAccessUsers = 1, CanAccessRoles = 1, CanAccessCompanies = 1, CanAccessCertifiers = 1, CanAccessLogs = 1, CanAccessConfigurations = 1, " +
                    "CanAccessMonitor = 1, CanSign = 1 WHERE Id = @Id; SELECT 1;", new SqlParameter("@Id", Convert.ToInt32(idRol)));
                acciones.Add("Rol ADMIN verificado");
            }

            var existeUsuario = Convert.ToInt32(dao.EscalarParametrizado("SELECT COUNT(*) FROM [dbo].[User] WHERE UserName = @UserName", new SqlParameter("@UserName", UsuarioAdmin))) > 0;
            if (!existeUsuario)
            {
                dao.EscalarParametrizado(
                    "INSERT INTO [dbo].[User] (IdRole, UserName, Password, FullName, State, DebeCambiarClave) VALUES (@IdRole, @UserName, @Password, 'Administrador', 1, 1); SELECT 1;",
                    new SqlParameter("@IdRole", Convert.ToInt32(idRol)),
                    new SqlParameter("@UserName", UsuarioAdmin),
                    new SqlParameter("@Password", ClaveUsuario.Crear(ClaveAdminInicial)));
                acciones.Add("Usuario admin creado");
            }
            else
            {
                // Si aun tiene la clave inicial, sigue obligado a cambiarla
                var clave = dao.EscalarParametrizado("SELECT Password FROM [dbo].[User] WHERE UserName = @UserName", new SqlParameter("@UserName", UsuarioAdmin))?.ToString();
                if (ClaveUsuario.Verificar(clave, ClaveAdminInicial))
                {
                    dao.EscalarParametrizado("UPDATE [dbo].[User] SET DebeCambiarClave = 1 WHERE UserName = @UserName; SELECT 1;", new SqlParameter("@UserName", UsuarioAdmin));
                }
                acciones.Add("Usuario admin ya existe");
            }
            return acciones;
        }
    }
}
