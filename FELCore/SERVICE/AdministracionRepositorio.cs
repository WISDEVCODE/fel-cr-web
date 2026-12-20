using System;
using System.Collections.Generic;
using System.Data;
using FELWPF.DAO;
using Microsoft.Data.SqlClient;

namespace FELWPF.SERVICE
{
    // Lectura y escritura de usuarios, roles, empresas, sucursales y certificadores para la API de administracion.
    // Tablas y columnas del esquema legacy (Role, User, Company, Subsidiary, Certificador). Todo va con parametros.
    public class AdministracionRepositorio
    {
        private readonly DaoActions _dao = new DaoActions();

        public const string ResultadoOk = "ok";
        public const string ResultadoNoEncontrado = "no_encontrado";
        public const string ResultadoConflicto = "conflicto";

        public sealed class Rol
        {
            public int Id { get; set; }
            public string Nombre { get; set; }
            public bool Estado { get; set; }
            public bool PuedeAnular { get; set; }
            public bool PuedeDescartar { get; set; }
            public bool PuedeConsultar { get; set; }
            public bool PuedeConsultarClientes { get; set; }
            public bool PuedeCrearClientes { get; set; }
            public bool CanAccessUsers { get; set; }
            public bool CanAccessRoles { get; set; }
            public bool CanAccessCompanies { get; set; }
            public bool CanAccessCertifiers { get; set; }
            public bool CanAccessLogs { get; set; }
            public bool CanAccessConfigurations { get; set; }
        }

        public sealed class Usuario
        {
            public int Id { get; set; }
            public int IdRole { get; set; }
            public string NombreRol { get; set; }
            public string UserName { get; set; }
            public string Nombre { get; set; }
            public bool Estado { get; set; }
        }

        public sealed class Resultado
        {
            public string Estado { get; set; }
            public string Mensaje { get; set; }
            public int? Id { get; set; }
        }

        // Alias de columnas legacy hacia los nombres de la API
        private const string ColumnasRol =
            "Id, Name AS Nombre, State AS Estado, CanCancel AS PuedeAnular, CanDiscard AS PuedeDescartar, CanAccessDocuments AS PuedeConsultar, " +
            "CanQueryClients AS PuedeConsultarClientes, CanCreateClients AS PuedeCrearClientes, CanAccessUsers, CanAccessRoles, CanAccessCompanies, " +
            "CanAccessCertifiers, CanAccessLogs, CanAccessConfigurations";

        // ---- Roles ----
        public List<Rol> ListarRoles()
        {
            var ds = _dao.GetMSSqlDataFromQueryParametrizada($"SELECT {ColumnasRol} FROM [dbo].[Role] ORDER BY Name");
            var lista = new List<Rol>();
            foreach (DataRow f in ds.Tables[0].Rows) lista.Add(MapearRol(f));
            return lista;
        }

        public Rol ObtenerRol(int id)
        {
            var ds = _dao.GetMSSqlDataFromQueryParametrizada($"SELECT {ColumnasRol} FROM [dbo].[Role] WHERE Id = @Id", new SqlParameter("@Id", id));
            return ds.Tables[0].Rows.Count == 0 ? null : MapearRol(ds.Tables[0].Rows[0]);
        }

        public Resultado CrearRol(Rol rol)
        {
            if (NombreRolEnUso(rol.Nombre, null)) return Conflicto("Ya existe un rol con ese nombre.");
            var id = _dao.EscalarParametrizado(
                "INSERT INTO [dbo].[Role] (Name, State, CanCancel, CanDiscard, CanAccessDocuments, CanQueryClients, CanCreateClients, CanAccessUsers, CanAccessRoles, CanAccessCompanies, CanAccessCertifiers, CanAccessLogs, CanAccessConfigurations, CanAccessMonitor, CanSign) " +
                "VALUES (@Nombre, @Estado, @PuedeAnular, @PuedeDescartar, @PuedeConsultar, @PuedeConsultarClientes, @PuedeCrearClientes, @CanAccessUsers, @CanAccessRoles, @CanAccessCompanies, @CanAccessCertifiers, @CanAccessLogs, @CanAccessConfigurations, 1, 1); SELECT SCOPE_IDENTITY();",
                ParametrosRol(rol).ToArray());
            return new Resultado { Estado = ResultadoOk, Id = Convert.ToInt32(id) };
        }

        public Resultado ActualizarRol(Rol rol)
        {
            var actual = ObtenerRol(rol.Id);
            if (actual == null) return NoEncontrado("El rol no existe.");
            // ADMIN es el rol que administra el sistema: no se modifica (ni nombre ni permisos)
            if (string.Equals(actual.Nombre, "ADMIN", StringComparison.OrdinalIgnoreCase))
                return Conflicto("El rol ADMIN administra el sistema y no se puede modificar.");
            if (NombreRolEnUso(rol.Nombre, rol.Id)) return Conflicto("Ya existe un rol con ese nombre.");

            var quedaSinAdmin = (!rol.Estado || !rol.CanAccessUsers || !rol.CanAccessRoles) && !OtroAdministradorActivo(rol.Id, null);
            if (quedaSinAdmin) return Conflicto("No puede quitar este permiso: debe quedar al menos un usuario activo que administre usuarios y roles.");

            var parametros = ParametrosRol(rol);
            parametros.Add(new SqlParameter("@IdActualizar", rol.Id));
            _dao.EscalarParametrizado(
                "UPDATE [dbo].[Role] SET Name = @Nombre, State = @Estado, CanCancel = @PuedeAnular, CanDiscard = @PuedeDescartar, CanAccessDocuments = @PuedeConsultar, " +
                "CanQueryClients = @PuedeConsultarClientes, CanCreateClients = @PuedeCrearClientes, CanAccessUsers = @CanAccessUsers, CanAccessRoles = @CanAccessRoles, " +
                "CanAccessCompanies = @CanAccessCompanies, CanAccessCertifiers = @CanAccessCertifiers, CanAccessLogs = @CanAccessLogs, CanAccessConfigurations = @CanAccessConfigurations " +
                "WHERE Id = @IdActualizar; SELECT 1;",
                parametros.ToArray());
            return new Resultado { Estado = ResultadoOk, Id = rol.Id };
        }

        public Resultado EliminarRol(int id)
        {
            var rol = ObtenerRol(id);
            if (rol == null) return NoEncontrado("El rol no existe.");
            if (string.Equals(rol.Nombre, "ADMIN", StringComparison.OrdinalIgnoreCase))
                return Conflicto("El rol ADMIN es el que administra el sistema y no se puede eliminar.");
            var usuarios = Convert.ToInt32(_dao.EscalarParametrizado("SELECT COUNT(*) FROM [dbo].[User] WHERE IdRole = @Id", new SqlParameter("@Id", id)));
            if (usuarios > 0) return Conflicto($"El rol tiene {usuarios} usuario(s) asignado(s). Reasignelos antes de borrarlo.");
            _dao.EscalarParametrizado("DELETE FROM [dbo].[Role] WHERE Id = @Id; SELECT 1;", new SqlParameter("@Id", id));
            return new Resultado { Estado = ResultadoOk, Id = id };
        }

        // ---- Usuarios ----
        public List<Usuario> ListarUsuarios()
        {
            var ds = _dao.GetMSSqlDataFromQueryParametrizada(
                "SELECT u.Id, u.IdRole, r.Name AS NombreRol, u.UserName, u.FullName AS Nombre, u.State AS Estado " +
                "FROM [dbo].[User] u LEFT JOIN [dbo].[Role] r ON u.IdRole = r.Id ORDER BY u.UserName");
            var lista = new List<Usuario>();
            foreach (DataRow f in ds.Tables[0].Rows)
            {
                lista.Add(new Usuario
                {
                    Id = Convert.ToInt32(f["Id"]),
                    IdRole = f["IdRole"] == DBNull.Value ? 0 : Convert.ToInt32(f["IdRole"]),
                    NombreRol = f["NombreRol"]?.ToString(),
                    UserName = f["UserName"].ToString(),
                    Nombre = f["Nombre"]?.ToString(),
                    Estado = Convert.ToBoolean(f["Estado"]),
                });
            }
            return lista;
        }

        public Resultado CrearUsuario(string userName, int idRole, string nombre, string claveHash)
        {
            if (UsuarioEnUso(userName, null)) return Conflicto("Ya existe un usuario con ese nombre.");
            var id = _dao.EscalarParametrizado(
                "INSERT INTO [dbo].[User] (IdRole, UserName, Password, FullName, State, DebeCambiarClave) VALUES (@IdRole, @UserName, @Password, @Nombre, 1, 0); SELECT SCOPE_IDENTITY();",
                new SqlParameter("@IdRole", idRole),
                new SqlParameter("@UserName", userName),
                new SqlParameter("@Password", claveHash),
                new SqlParameter("@Nombre", nombre ?? string.Empty));
            return new Resultado { Estado = ResultadoOk, Id = Convert.ToInt32(id) };
        }

        public Resultado ActualizarUsuario(int id, int idRole, string nombre, bool estado)
        {
            var actual = ObtenerUsuario(id);
            if (actual == null) return NoEncontrado("El usuario no existe.");
            var rol = ObtenerRol(idRole);
            if (rol == null) return NoEncontrado("El rol no existe.");

            var pierdeAdmin = !estado || !rol.Estado || !rol.CanAccessUsers || !rol.CanAccessRoles;
            if (pierdeAdmin && EsAdministrador(id) && !OtroAdministradorActivo(null, id))
                return Conflicto("No puede desactivar ni quitar permisos al ultimo administrador del sistema.");

            _dao.EscalarParametrizado(
                "UPDATE [dbo].[User] SET IdRole = @IdRole, FullName = @Nombre, State = @Estado WHERE Id = @Id; SELECT 1;",
                new SqlParameter("@IdRole", idRole),
                new SqlParameter("@Nombre", nombre ?? string.Empty),
                new SqlParameter("@Estado", estado),
                new SqlParameter("@Id", id));
            return new Resultado { Estado = ResultadoOk, Id = id };
        }

        public Resultado RestablecerClave(int id, string claveHash)
        {
            if (ObtenerUsuario(id) == null) return NoEncontrado("El usuario no existe.");
            _dao.EscalarParametrizado("UPDATE [dbo].[User] SET Password = @Password, DebeCambiarClave = 1 WHERE Id = @Id; SELECT 1;",
                new SqlParameter("@Password", claveHash), new SqlParameter("@Id", id));
            return new Resultado { Estado = ResultadoOk, Id = id };
        }

        // ---- Clave de inicio de sesion ----
        public sealed class CuentaClave
        {
            public int Id { get; set; }
            public string Password { get; set; }
            public bool DebeCambiarClave { get; set; }
        }

        public CuentaClave ObtenerCuentaClave(string userName)
        {
            var ds = _dao.GetMSSqlDataFromQueryParametrizada("SELECT Id, Password, DebeCambiarClave FROM [dbo].[User] WHERE UserName = @UserName", new SqlParameter("@UserName", userName));
            if (ds.Tables[0].Rows.Count == 0) return null;
            var f = ds.Tables[0].Rows[0];
            return new CuentaClave { Id = Convert.ToInt32(f["Id"]), Password = f["Password"].ToString(), DebeCambiarClave = Convert.ToBoolean(f["DebeCambiarClave"]) };
        }

        public Resultado CambiarClave(int id, string claveHash)
        {
            _dao.EscalarParametrizado("UPDATE [dbo].[User] SET Password = @Password, DebeCambiarClave = 0 WHERE Id = @Id; SELECT 1;",
                new SqlParameter("@Password", claveHash), new SqlParameter("@Id", id));
            return new Resultado { Estado = ResultadoOk, Id = id };
        }

        // ---- Empresas, sucursales y certificadores ----
        public Resultado ActualizarEmpresa(int id, EmpresaEdicion e)
        {
            if (Contar("[dbo].[Company]", id) == 0) return NoEncontrado("La empresa no existe.");
            if (Contar("[dbo].[Certificador]", e.IdCertificador) == 0) return NoEncontrado("El certificador no existe.");
            _dao.EscalarParametrizado(
                "UPDATE [dbo].[Company] SET IdCertificador = @IdCertificador, Nit = @Nit, Name = @Nombre, Address = @Direccion, Municipality = @Municipio, " +
                "Province = @Provincia, Phone = @Telefono, DTEFolder = @CarpetaDTE, DBSAE = @Base, SuffixTable = @Sufijo, State = @Estado WHERE Id = @Id; SELECT 1;",
                ParametrosEmpresa(e, id).ToArray());
            return new Resultado { Estado = ResultadoOk, Id = id };
        }

        public Resultado CrearEmpresa(EmpresaEdicion e)
        {
            if (Contar("[dbo].[Certificador]", e.IdCertificador) == 0) return NoEncontrado("El certificador no existe.");
            var id = _dao.EscalarParametrizado(
                "INSERT INTO [dbo].[Company] (IdCertificador, Nit, Name, Address, Municipality, Province, Phone, DTEFolder, DBSAE, SuffixTable, State) " +
                "VALUES (@IdCertificador, @Nit, @Nombre, @Direccion, @Municipio, @Provincia, @Telefono, @CarpetaDTE, @Base, @Sufijo, @Estado); SELECT SCOPE_IDENTITY();",
                ParametrosEmpresa(e, null).ToArray());
            return new Resultado { Estado = ResultadoOk, Id = Convert.ToInt32(id) };
        }

        public Resultado CrearSucursal(int idEmpresa, SucursalEdicion e)
        {
            if (Contar("[dbo].[Company]", idEmpresa) == 0) return NoEncontrado("La empresa no existe.");
            if (CodigoSucursalEnUso(idEmpresa, e.CodigoEstablecimiento, null))
                return Conflicto("Ya existe una sucursal con ese código en la empresa.");
            var id = _dao.EscalarParametrizado(
                "INSERT INTO [dbo].[Subsidiary] (EstablishmentName, CompanyId, EstablishmentCode, PostalCode, Country, SubsidiaryFolder, State) " +
                "VALUES (@Nombre, @IdEmpresa, @Codigo, @CodigoPostal, @Pais, @CarpetaSucursal, @Estado); SELECT SCOPE_IDENTITY();",
                ParametrosSucursal(e, idEmpresa).ToArray());
            return new Resultado { Estado = ResultadoOk, Id = Convert.ToInt32(id) };
        }

        private bool CodigoSucursalEnUso(int idEmpresa, string codigo, int? idExcluido)
        {
            var n = _dao.EscalarParametrizado(
                "SELECT COUNT(*) FROM [dbo].[Subsidiary] WHERE CompanyId = @IdEmpresa AND EstablishmentCode = @Codigo AND (@Id IS NULL OR Id <> @Id)",
                new SqlParameter("@IdEmpresa", idEmpresa), new SqlParameter("@Codigo", codigo), new SqlParameter("@Id", (object)idExcluido ?? DBNull.Value));
            return Convert.ToInt32(n) > 0;
        }

        public Resultado ActualizarSucursal(int id, SucursalEdicion e, int idEmpresa)
        {
            if (Contar("[dbo].[Subsidiary]", id) == 0) return NoEncontrado("La sucursal no existe.");
            if (Contar("[dbo].[Company]", idEmpresa) == 0) return NoEncontrado("La empresa no existe.");
            if (CodigoSucursalEnUso(idEmpresa, e.CodigoEstablecimiento, id))
                return Conflicto("Ya existe una sucursal con ese código en la empresa.");
            var parametros = ParametrosSucursal(e, idEmpresa);
            parametros.Add(new SqlParameter("@Id", id));
            _dao.EscalarParametrizado(
                "UPDATE [dbo].[Subsidiary] SET CompanyId = @IdEmpresa, EstablishmentName = @Nombre, EstablishmentCode = @Codigo, PostalCode = @CodigoPostal, " +
                "Country = @Pais, SubsidiaryFolder = @CarpetaSucursal, State = @Estado WHERE Id = @Id; SELECT 1;",
                parametros.ToArray());
            return new Resultado { Estado = ResultadoOk, Id = id };
        }

        public Resultado ActualizarCertificador(int id, CertificadorEdicion e)
        {
            if (Contar("[dbo].[Certificador]", id) == 0) return NoEncontrado("El certificador no existe.");
            var sets = new List<string>
            {
                "Name = @Nombre", "CommercialName = @NombreComercial", "Nit = @Nit", "EndPoint = @EndPoint", "PrintEndPoint = @EndPointImpresion", "[Key] = @ClienteId", "SecurityKey = @UrlToken", "MakeXmlEndpoint = @MakeXml", "SendXmlEndpoint = @SendXml", "GetDocumentEndpoint = @GetDocument", "GetDgtResponseEndpoint = @GetDgtResponse", "State = @Estado",
            };
            var parametros = new List<SqlParameter>
            {
                new SqlParameter("@Nombre", e.Nombre ?? string.Empty),
                new SqlParameter("@NombreComercial", e.NombreComercial ?? string.Empty),
                new SqlParameter("@Nit", e.NitCertificador ?? string.Empty),
                new SqlParameter("@EndPoint", e.EndPoint ?? string.Empty),
                new SqlParameter("@EndPointImpresion", e.EndPointImpresion ?? string.Empty),
                new SqlParameter("@MakeXml", e.MakeXmlEndpoint ?? string.Empty),
                new SqlParameter("@SendXml", e.SendXmlEndpoint ?? string.Empty),
                new SqlParameter("@GetDocument", e.GetDocumentEndpoint ?? string.Empty),
                new SqlParameter("@GetDgtResponse", e.GetDgtResponseEndpoint ?? string.Empty),
                new SqlParameter("@ClienteId", e.ClienteId ?? string.Empty),
                new SqlParameter("@UrlToken", e.UrlToken ?? string.Empty),
                new SqlParameter("@Estado", e.Estado),
            };
            AgregarSecreto(sets, parametros, "UsuarioWS", e.UsuarioWs);
            AgregarSecreto(sets, parametros, "PasswordWS", e.PasswordWs);
            parametros.Add(new SqlParameter("@Id", id));
            _dao.EscalarParametrizado($"UPDATE [dbo].[Certificador] SET {string.Join(", ", sets)} WHERE Id = @Id; SELECT 1;", parametros.ToArray());
            return new Resultado { Estado = ResultadoOk, Id = id };
        }

        // Solo se cambia el secreto si llega un valor; el nombre de la columna sale de constantes del codigo, nunca del usuario
        private static void AgregarSecreto(List<string> sets, List<SqlParameter> parametros, string columna, string valor)
        {
            if (string.IsNullOrEmpty(valor)) return;
            sets.Add($"{columna} = @s{columna}");
            parametros.Add(new SqlParameter("@s" + columna, valor));
        }

        // ---- Lectura (sin secretos) ----
        public DataTable ListarEmpresas()
        {
            return _dao.GetMSSqlDataFromQueryParametrizada(
                "SELECT e.Id, e.IdCertificador, e.Nit, e.Name AS NombreEmisor, e.Address AS Direccion, e.Municipality AS Municipio, e.Province AS Provincia, " +
                "e.Phone AS Telefono, e.DTEFolder AS CarpetaDTE, e.DBSAE AS NombreEmpreSae, e.SuffixTable AS SufijoTabla, e.State AS Estado, c.Name AS NombreCertificador " +
                "FROM [dbo].[Company] e INNER JOIN [dbo].[Certificador] c ON e.IdCertificador = c.Id ORDER BY e.Name").Tables[0];
        }

        public DataTable ListarSucursales()
        {
            return _dao.GetMSSqlDataFromQueryParametrizada(
                "SELECT Id, CompanyId AS IdEmpresa, EstablishmentName AS NombreEstablecimiento, EstablishmentCode AS CodigoEstablecimiento, PostalCode AS CodigoPostal, " +
                "Country AS Pais, SubsidiaryFolder AS CarpetaSucursal, State AS Estado FROM [dbo].[Subsidiary] ORDER BY EstablishmentName").Tables[0];
        }

        public DataTable ListarCertificadores()
        {
            // UsuarioWS y PasswordWS nunca se devuelven
            return _dao.GetMSSqlDataFromQueryParametrizada(
                "SELECT Id, Name AS Nombre, CommercialName AS NombreComercial, Nit AS NitCertificador, EndPoint, PrintEndPoint AS EndPointImpresion, [Key] AS ClienteId, SecurityKey AS UrlToken, MakeXmlEndpoint, SendXmlEndpoint, GetDocumentEndpoint, GetDgtResponseEndpoint, State AS Estado " +
                "FROM [dbo].[Certificador] ORDER BY Name").Tables[0];
        }

        // ---- Datos de la empresa para la consulta de clientes en SAE (la llave no sale de aqui) ----
        public sealed class DatosClienteEmpresa
        {
            public string NombreEmpreSae { get; set; }
            public string SufijoTabla { get; set; }
            public string NombreCertificador { get; set; }
            public bool Estado { get; set; }
        }

        public DatosClienteEmpresa ObtenerDatosClienteEmpresa(int idEmpresa)
        {
            var ds = _dao.GetMSSqlDataFromQueryParametrizada(
                "SELECT e.DBSAE, e.SuffixTable, e.State, c.Name AS NombreCertificador " +
                "FROM [dbo].[Company] e INNER JOIN [dbo].[Certificador] c ON e.IdCertificador = c.Id WHERE e.Id = @Id",
                new SqlParameter("@Id", idEmpresa));
            if (ds.Tables[0].Rows.Count == 0) return null;
            var f = ds.Tables[0].Rows[0];
            return new DatosClienteEmpresa
            {
                NombreEmpreSae = f["DBSAE"].ToString(),
                SufijoTabla = f["SuffixTable"].ToString(),
                NombreCertificador = f["NombreCertificador"].ToString(),
                Estado = Convert.ToBoolean(f["State"]),
            };
        }

        // ---- Auxiliares ----
        public Usuario ObtenerUsuario(int id)
        {
            var ds = _dao.GetMSSqlDataFromQueryParametrizada(
                "SELECT Id, IdRole, UserName, FullName AS Nombre, State AS Estado FROM [dbo].[User] WHERE Id = @Id", new SqlParameter("@Id", id));
            if (ds.Tables[0].Rows.Count == 0) return null;
            var f = ds.Tables[0].Rows[0];
            return new Usuario
            {
                Id = Convert.ToInt32(f["Id"]),
                IdRole = f["IdRole"] == DBNull.Value ? 0 : Convert.ToInt32(f["IdRole"]),
                UserName = f["UserName"].ToString(),
                Nombre = f["Nombre"]?.ToString(),
                Estado = Convert.ToBoolean(f["Estado"]),
            };
        }

        private bool EsAdministrador(int idUsuario)
        {
            var n = _dao.EscalarParametrizado(
                "SELECT COUNT(*) FROM [dbo].[User] u INNER JOIN [dbo].[Role] r ON u.IdRole = r.Id " +
                "WHERE u.Id = @Id AND r.CanAccessUsers = 1 AND r.CanAccessRoles = 1", new SqlParameter("@Id", idUsuario));
            return Convert.ToInt32(n) > 0;
        }

        // Hay otro usuario activo, en un rol activo, que administre usuarios y roles (excluye al rol o usuario dados)
        private bool OtroAdministradorActivo(int? idRolExcluido, int? idUsuarioExcluido)
        {
            var n = _dao.EscalarParametrizado(
                "SELECT COUNT(*) FROM [dbo].[User] u INNER JOIN [dbo].[Role] r ON u.IdRole = r.Id " +
                "WHERE u.State = 1 AND r.State = 1 AND r.CanAccessUsers = 1 AND r.CanAccessRoles = 1 " +
                "AND (@IdRol IS NULL OR r.Id <> @IdRol) AND (@IdUsuario IS NULL OR u.Id <> @IdUsuario)",
                new SqlParameter("@IdRol", (object)idRolExcluido ?? DBNull.Value),
                new SqlParameter("@IdUsuario", (object)idUsuarioExcluido ?? DBNull.Value));
            return Convert.ToInt32(n) > 0;
        }

        private bool NombreRolEnUso(string nombre, int? idExcluido)
        {
            var n = _dao.EscalarParametrizado("SELECT COUNT(*) FROM [dbo].[Role] WHERE Name = @Nombre AND (@Id IS NULL OR Id <> @Id)",
                new SqlParameter("@Nombre", nombre.Trim()), new SqlParameter("@Id", (object)idExcluido ?? DBNull.Value));
            return Convert.ToInt32(n) > 0;
        }

        private bool UsuarioEnUso(string userName, int? idExcluido)
        {
            var n = _dao.EscalarParametrizado("SELECT COUNT(*) FROM [dbo].[User] WHERE UserName = @UserName AND (@Id IS NULL OR Id <> @Id)",
                new SqlParameter("@UserName", userName), new SqlParameter("@Id", (object)idExcluido ?? DBNull.Value));
            return Convert.ToInt32(n) > 0;
        }

        private int Contar(string tabla, int id)
        {
            return Convert.ToInt32(_dao.EscalarParametrizado($"SELECT COUNT(*) FROM {tabla} WHERE Id = @Id", new SqlParameter("@Id", id)));
        }

        private static List<SqlParameter> ParametrosEmpresa(EmpresaEdicion e, int? id)
        {
            var lista = new List<SqlParameter>
            {
                new SqlParameter("@IdCertificador", e.IdCertificador),
                new SqlParameter("@Nit", e.Nit ?? string.Empty),
                new SqlParameter("@Nombre", e.NombreEmisor ?? string.Empty),
                new SqlParameter("@Direccion", e.Direccion ?? string.Empty),
                new SqlParameter("@Municipio", e.Municipio ?? string.Empty),
                new SqlParameter("@Provincia", e.Provincia ?? string.Empty),
                new SqlParameter("@Telefono", e.Telefono ?? string.Empty),
                new SqlParameter("@CarpetaDTE", e.CarpetaDTE ?? string.Empty),
                new SqlParameter("@Base", e.NombreEmpreSae ?? string.Empty),
                new SqlParameter("@Sufijo", e.SufijoTabla ?? string.Empty),
                new SqlParameter("@Estado", e.Estado),
            };
            if (id.HasValue) lista.Add(new SqlParameter("@Id", id.Value));
            return lista;
        }

        private static List<SqlParameter> ParametrosSucursal(SucursalEdicion e, int idEmpresa) => new List<SqlParameter>
        {
            new SqlParameter("@Nombre", e.Nombre ?? string.Empty),
            new SqlParameter("@IdEmpresa", idEmpresa),
            new SqlParameter("@Codigo", e.CodigoEstablecimiento ?? string.Empty),
            new SqlParameter("@CodigoPostal", e.CodigoPostal ?? string.Empty),
            new SqlParameter("@Pais", e.Pais ?? string.Empty),
            new SqlParameter("@CarpetaSucursal", e.CarpetaSucursal ?? string.Empty),
            new SqlParameter("@Estado", e.Estado),
        };

        private static List<SqlParameter> ParametrosRol(Rol r) => new List<SqlParameter>
        {
            new SqlParameter("@Nombre", r.Nombre.Trim()),
            new SqlParameter("@Estado", r.Estado),
            new SqlParameter("@PuedeAnular", r.PuedeAnular),
            new SqlParameter("@PuedeDescartar", r.PuedeDescartar),
            new SqlParameter("@PuedeConsultar", r.PuedeConsultar),
            new SqlParameter("@PuedeConsultarClientes", r.PuedeConsultarClientes),
            new SqlParameter("@PuedeCrearClientes", r.PuedeCrearClientes),
            new SqlParameter("@CanAccessUsers", r.CanAccessUsers),
            new SqlParameter("@CanAccessRoles", r.CanAccessRoles),
            new SqlParameter("@CanAccessCompanies", r.CanAccessCompanies),
            new SqlParameter("@CanAccessCertifiers", r.CanAccessCertifiers),
            new SqlParameter("@CanAccessLogs", r.CanAccessLogs),
            new SqlParameter("@CanAccessConfigurations", r.CanAccessConfigurations),
        };

        private static Rol MapearRol(DataRow f) => new Rol
        {
            Id = Convert.ToInt32(f["Id"]),
            Nombre = f["Nombre"].ToString(),
            Estado = Convert.ToBoolean(f["Estado"]),
            PuedeAnular = Convert.ToBoolean(f["PuedeAnular"]),
            PuedeDescartar = Convert.ToBoolean(f["PuedeDescartar"]),
            PuedeConsultar = Convert.ToBoolean(f["PuedeConsultar"]),
            PuedeConsultarClientes = Convert.ToBoolean(f["PuedeConsultarClientes"]),
            PuedeCrearClientes = Convert.ToBoolean(f["PuedeCrearClientes"]),
            CanAccessUsers = Convert.ToBoolean(f["CanAccessUsers"]),
            CanAccessRoles = Convert.ToBoolean(f["CanAccessRoles"]),
            CanAccessCompanies = Convert.ToBoolean(f["CanAccessCompanies"]),
            CanAccessCertifiers = Convert.ToBoolean(f["CanAccessCertifiers"]),
            CanAccessLogs = Convert.ToBoolean(f["CanAccessLogs"]),
            CanAccessConfigurations = Convert.ToBoolean(f["CanAccessConfigurations"]),
        };

        private static Resultado Conflicto(string m) => new Resultado { Estado = ResultadoConflicto, Mensaje = m };
        private static Resultado NoEncontrado(string m) => new Resultado { Estado = ResultadoNoEncontrado, Mensaje = m };
    }
}
