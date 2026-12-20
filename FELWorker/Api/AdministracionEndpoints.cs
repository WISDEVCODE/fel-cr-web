using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using FELWPF.SEGURIDAD;
using FELWPF.SERVICE;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;

namespace FELWorker.Api
{
    public sealed record UsuarioSolicitud(string UserName, int IdRol, string Nombre, string Clave);
    public sealed record UsuarioEdicionSolicitud(int IdRol, string Nombre, bool Estado);
    public sealed record ClaveSolicitud(string Clave);
    public sealed record EmpresaSolicitud(
        int IdCertificador, string Nit, string NombreEmisor, string Direccion, string Municipio, string Provincia, string Telefono,
        string CarpetaDTE, string NombreEmpreSae, string SufijoTabla, bool Estado);
    public sealed record SucursalSolicitud(
        int IdEmpresa, string Nombre, string CodigoEstablecimiento, string CodigoPostal, string Pais, string CarpetaSucursal, bool Estado);
    public sealed record CertificadorSolicitud(
        string Nombre, string NombreComercial, string NitCertificador, string EndPoint, string EndPointImpresion,
        string ClienteId, string UrlToken, string MakeXmlEndpoint, string SendXmlEndpoint, string GetDocumentEndpoint, string GetDgtResponseEndpoint,
        bool Estado, string UsuarioWs, string PasswordWs);
    public sealed record RolSolicitud(
        string Nombre, bool Estado,
        bool PuedeAnular, bool PuedeDescartar, bool PuedeConsultar, bool PuedeConsultarClientes, bool PuedeCrearClientes,
        bool CanAccessUsers, bool CanAccessRoles, bool CanAccessCompanies, bool CanAccessCertifiers, bool CanAccessLogs, bool CanAccessConfigurations);

    public static class AdministracionEndpoints
    {
        public static void Mapear(IEndpointRouteBuilder app)
        {
            var repo = new Func<AdministracionRepositorio>(() => new AdministracionRepositorio());

            var usuarios = app.MapGroup("/users").RequireAuthorization(Permisos.Usuarios);
            usuarios.MapGet("/", () => Ejecutar(() => Ok(repo().ListarUsuarios())));
            usuarios.MapPost("/", (UsuarioSolicitud s) => Ejecutar(() =>
            {
                var errores = AdministracionValidacion.Usuario(s?.UserName, s?.Nombre, s?.IdRol ?? 0, s?.Clave);
                if (errores.Count > 0) return Validacion(errores);
                var r = repo().CrearUsuario(s.UserName.Trim(), s.IdRol, s.Nombre.Trim(), ClaveUsuario.Crear(s.Clave));
                return Resultado(r, StatusCodes.Status201Created);
            }));
            usuarios.MapPut("/{id:int}", (int id, UsuarioEdicionSolicitud s) => Ejecutar(() =>
            {
                var errores = AdministracionValidacion.DatosPersona(s?.Nombre, s?.IdRol ?? 0);
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().ActualizarUsuario(id, s.IdRol, s.Nombre.Trim(), s.Estado));
            }));
            usuarios.MapPost("/{id:int}/password", (int id, ClaveSolicitud s) => Ejecutar(() =>
            {
                var errores = AdministracionValidacion.Clave(s?.Clave);
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().RestablecerClave(id, ClaveUsuario.Crear(s.Clave)));
            }));

            var roles = app.MapGroup("/roles").RequireAuthorization(Permisos.Roles);
            roles.MapGet("/", () => Ejecutar(() => Ok(repo().ListarRoles())));
            roles.MapPost("/", (RolSolicitud s) => Ejecutar(() =>
            {
                var errores = AdministracionValidacion.Rol(s?.Nombre);
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().CrearRol(Rol(0, s)), StatusCodes.Status201Created);
            }));
            roles.MapPut("/{id:int}", (int id, RolSolicitud s) => Ejecutar(() =>
            {
                var errores = AdministracionValidacion.Rol(s?.Nombre);
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().ActualizarRol(Rol(id, s)));
            }));
            roles.MapDelete("/{id:int}", (int id) => Ejecutar(() => Resultado(repo().EliminarRol(id), StatusCodes.Status204NoContent)));

            app.MapGet("/companies", () => Ejecutar(() => Ok(Filas(repo().ListarEmpresas())))).RequireAuthorization(Permisos.Empresas);
            app.MapPost("/companies", (EmpresaSolicitud s) => Ejecutar(() =>
            {
                var e = s == null ? null : EmpresaDe(s);
                var errores = AdministracionValidacion.Empresa(e);
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().CrearEmpresa(e), StatusCodes.Status201Created);
            })).RequireAuthorization(Permisos.Empresas);
            app.MapPut("/companies/{id:int}", (int id, EmpresaSolicitud s) => Ejecutar(() =>
            {
                var e = s == null ? null : EmpresaDe(s);
                var errores = AdministracionValidacion.Empresa(e);
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().ActualizarEmpresa(id, e));
            })).RequireAuthorization(Permisos.Empresas);

            app.MapGet("/branches", () => Ejecutar(() => Ok(Filas(repo().ListarSucursales())))).RequireAuthorization(Permisos.Empresas);
            app.MapPost("/branches", (SucursalSolicitud s) => Ejecutar(() =>
            {
                var e = s == null ? null : SucursalDe(s);
                var errores = AdministracionValidacion.Sucursal(e);
                if (s != null && s.IdEmpresa <= 0) errores.Add("Seleccione la empresa a la que pertenece la sucursal.");
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().CrearSucursal(s.IdEmpresa, e), StatusCodes.Status201Created);
            })).RequireAuthorization(Permisos.Empresas);
            app.MapPut("/branches/{id:int}", (int id, SucursalSolicitud s) => Ejecutar(() =>
            {
                var e = s == null ? null : SucursalDe(s);
                var errores = AdministracionValidacion.Sucursal(e);
                if (s != null && s.IdEmpresa <= 0) errores.Add("Seleccione la empresa a la que pertenece la sucursal.");
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().ActualizarSucursal(id, e, s.IdEmpresa));
            })).RequireAuthorization(Permisos.Empresas);

            app.MapGet("/certifiers", () => Ejecutar(() => Ok(Filas(repo().ListarCertificadores())))).RequireAuthorization(Permisos.Certificadores);
            app.MapPut("/certifiers/{id:int}", (int id, CertificadorSolicitud s) => Ejecutar(() =>
            {
                var e = s == null ? null : new CertificadorEdicion
                {
                    Nombre = s.Nombre?.Trim(), NombreComercial = s.NombreComercial?.Trim(), NitCertificador = s.NitCertificador?.Trim(),
                    EndPoint = s.EndPoint?.Trim(), EndPointImpresion = s.EndPointImpresion?.Trim(),
                    ClienteId = s.ClienteId?.Trim(), UrlToken = s.UrlToken?.Trim(),
                    MakeXmlEndpoint = s.MakeXmlEndpoint?.Trim(), SendXmlEndpoint = s.SendXmlEndpoint?.Trim(),
                    GetDocumentEndpoint = s.GetDocumentEndpoint?.Trim(), GetDgtResponseEndpoint = s.GetDgtResponseEndpoint?.Trim(), Estado = s.Estado,
                    UsuarioWs = s.UsuarioWs, PasswordWs = s.PasswordWs,
                };
                var errores = AdministracionValidacion.Certificador(e);
                if (errores.Count > 0) return Validacion(errores);
                return Resultado(repo().ActualizarCertificador(id, e));
            })).RequireAuthorization(Permisos.Certificadores);
        }

        private static EmpresaEdicion EmpresaDe(EmpresaSolicitud s) => new EmpresaEdicion
        {
            IdCertificador = s.IdCertificador, Nit = s.Nit?.Trim(), NombreEmisor = s.NombreEmisor?.Trim(), Direccion = s.Direccion?.Trim(),
            Municipio = s.Municipio?.Trim(), Provincia = s.Provincia?.Trim(), Telefono = s.Telefono?.Trim(), CarpetaDTE = s.CarpetaDTE?.Trim(),
            NombreEmpreSae = s.NombreEmpreSae?.Trim(), SufijoTabla = s.SufijoTabla?.Trim(), Estado = s.Estado,
        };

        private static SucursalEdicion SucursalDe(SucursalSolicitud s) => new SucursalEdicion
        {
            Nombre = s.Nombre?.Trim(), CodigoEstablecimiento = s.CodigoEstablecimiento?.Trim(), CodigoPostal = s.CodigoPostal?.Trim(),
            Pais = s.Pais?.Trim(), CarpetaSucursal = s.CarpetaSucursal?.Trim(), Estado = s.Estado,
        };

        private static AdministracionRepositorio.Rol Rol(int id, RolSolicitud s) => new AdministracionRepositorio.Rol
        {
            Id = id, Nombre = s.Nombre, Estado = s.Estado,
            PuedeAnular = s.PuedeAnular, PuedeDescartar = s.PuedeDescartar, PuedeConsultar = s.PuedeConsultar,
            PuedeConsultarClientes = s.PuedeConsultarClientes, PuedeCrearClientes = s.PuedeCrearClientes,
            CanAccessUsers = s.CanAccessUsers, CanAccessRoles = s.CanAccessRoles,
            CanAccessCompanies = s.CanAccessCompanies, CanAccessCertifiers = s.CanAccessCertifiers,
            CanAccessLogs = s.CanAccessLogs, CanAccessConfigurations = s.CanAccessConfigurations,
        };

        // Convierte una tabla en filas sin nulos de base de datos (DBNull pasa a null)
        private static List<Dictionary<string, object>> Filas(DataTable tabla)
        {
            var filas = new List<Dictionary<string, object>>();
            foreach (DataRow fila in tabla.Rows)
            {
                var d = new Dictionary<string, object>();
                foreach (DataColumn c in tabla.Columns)
                {
                    d[char.ToLowerInvariant(c.ColumnName[0]) + c.ColumnName.Substring(1)] = fila[c] == DBNull.Value ? null : fila[c];
                }
                filas.Add(d);
            }
            return filas;
        }

        private static IResult Ejecutar(Func<IResult> accion)
        {
            try
            {
                return accion();
            }
            catch (Exception ex)
            {
                return Results.Json(new ErrorRespuesta("base_datos", ex.Message), statusCode: StatusCodes.Status503ServiceUnavailable);
            }
        }

        private static IResult Ok(object datos) => Results.Ok(datos);

        private static IResult Validacion(IEnumerable<string> errores) =>
            Results.BadRequest(new ErrorRespuesta("validacion", string.Join(" ", errores)));

        private static IResult Resultado(AdministracionRepositorio.Resultado r, int exito = StatusCodes.Status200OK)
        {
            switch (r.Estado)
            {
                case AdministracionRepositorio.ResultadoOk:
                    return exito == StatusCodes.Status204NoContent ? Results.NoContent() : Results.Json(new { id = r.Id }, statusCode: exito);
                case AdministracionRepositorio.ResultadoNoEncontrado:
                    return Results.Json(new ErrorRespuesta("no_encontrado", r.Mensaje), statusCode: StatusCodes.Status404NotFound);
                default:
                    return Results.Json(new ErrorRespuesta("conflicto", r.Mensaje), statusCode: StatusCodes.Status409Conflict);
            }
        }
    }
}
