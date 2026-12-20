using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using FELWPF.CONTROLLER;
using FELWPF.MODEL;
using FELWPF.SERVICE;
using FELWPF.SEGURIDAD;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.IdentityModel.Tokens;

namespace FELWorker.Api
{
    // Freno de intentos: 5 fallos seguidos bloquean al usuario 15 minutos (en memoria del worker).
    public static class Limitador
    {
        private const int MaximoFallos = 5;
        private static readonly TimeSpan Bloqueo = TimeSpan.FromMinutes(15);
        private static readonly object Candado = new object();
        private static readonly System.Collections.Generic.Dictionary<string, (int Fallos, DateTime? Hasta)> Estado = new System.Collections.Generic.Dictionary<string, (int, DateTime?)>();

        public static bool Bloqueado(string usuario, out TimeSpan espera)
        {
            lock (Candado)
            {
                espera = TimeSpan.Zero;
                if (Estado.TryGetValue(usuario, out var e) && e.Hasta.HasValue && e.Hasta.Value > DateTime.UtcNow)
                {
                    espera = e.Hasta.Value - DateTime.UtcNow;
                    return true;
                }
                return false;
            }
        }

        public static void Fallo(string usuario)
        {
            lock (Candado)
            {
                var fallos = (Estado.TryGetValue(usuario, out var e) ? e.Fallos : 0) + 1;
                Estado[usuario] = fallos >= MaximoFallos ? (0, (DateTime?)DateTime.UtcNow.Add(Bloqueo)) : (fallos, null);
            }
        }

        public static void Exito(string usuario)
        {
            lock (Candado) { Estado.Remove(usuario); }
        }
    }

    public static class AuthEndpoints
    {
        public const string Emisor = "felworker";
        public const string Audiencia = "felworker-cliente";
        public static readonly TimeSpan Vigencia = TimeSpan.FromHours(8);

        public static void Mapear(IEndpointRouteBuilder app, byte[] clave)
        {
            app.MapPost("/auth/login", (LoginRequest solicitud) =>
            {
                if (string.IsNullOrWhiteSpace(solicitud?.Usuario) || string.IsNullOrEmpty(solicitud.Clave))
                {
                    return Results.BadRequest(new ErrorRespuesta("validacion", "Usuario y clave son obligatorios."));
                }

                var usuarioRespuesta = new UserModel().GetUserByUserName(solicitud.Usuario.Trim());
                if (!usuarioRespuesta.Success)
                {
                    return Results.Json(new ErrorRespuesta("base_datos", "No se pudo consultar los usuarios."), statusCode: StatusCodes.Status503ServiceUnavailable);
                }

                var usuario = usuarioRespuesta.Object;
                var llaveUsuario = solicitud.Usuario.Trim().ToLowerInvariant();
                if (Limitador.Bloqueado(llaveUsuario, out var espera))
                {
                    return Results.Json(new ErrorRespuesta("bloqueado", $"Demasiados intentos. Espere {Math.Ceiling(espera.TotalMinutes)} minuto(s)."), statusCode: StatusCodes.Status429TooManyRequests);
                }

                bool valida = usuario != null && (ClaveUsuario.EsFormatoNuevo(usuario.Password)
                    ? ClaveUsuario.Verificar(usuario.Password, solicitud.Clave)
                    // shortcut: clave en el cifrado heredado; se migra con --migrar-claves (plan Fase 4, item 4)
                    : usuario.Password.DesencriptarDatos() == solicitud.Clave);
                if (!valida)
                {
                    Limitador.Fallo(llaveUsuario);
                    return Results.Json(new ErrorRespuesta("credenciales", "Usuario o clave incorrectos."), statusCode: StatusCodes.Status401Unauthorized);
                }
                Limitador.Exito(llaveUsuario);

                if (!usuario.Estado || !usuario.RoleEstado)
                {
                    return Results.Json(new ErrorRespuesta("deshabilitado", "El usuario o su rol estan deshabilitados."), statusCode: StatusCodes.Status403Forbidden);
                }

                AdministracionRepositorio.Rol rol;
                try
                {
                    rol = new AdministracionRepositorio().ObtenerRol(usuario.RoleId == null ? 0 : int.Parse(usuario.RoleId));
                }
                catch (Exception)
                {
                    return Results.Json(new ErrorRespuesta("base_datos", "No se pudo leer el rol del usuario."), statusCode: StatusCodes.Status503ServiceUnavailable);
                }
                if (rol == null)
                {
                    return Results.Json(new ErrorRespuesta("base_datos", "El rol del usuario no existe."), statusCode: StatusCodes.Status503ServiceUnavailable);
                }

                // Con clave inicial, el token solo sirve para cambiarla: no lleva permisos
                bool debeCambiar = new AdministracionRepositorio().ObtenerCuentaClave(usuario.UserName)?.DebeCambiarClave ?? false;
                var permisos = debeCambiar ? new List<string>() : PermisosDelRol(rol);
                var expira = DateTime.UtcNow.Add(Vigencia);
                var token = Emitir(usuario, permisos, expira, clave, debeCambiar);
                return Results.Ok(new LoginRespuesta(token, expira, usuario.UserName, rol.Nombre, permisos, debeCambiar));
            }).AllowAnonymous();

            // Cambio de clave del propio usuario (tambien con clave inicial)
            app.MapPost("/auth/cambiar-clave", (CambioClaveSolicitud s, ClaimsPrincipal usuario) =>
            {
                var nombre = (usuario.FindFirst(ClaimTypes.NameIdentifier) ?? usuario.FindFirst(JwtRegisteredClaimNames.Sub))?.Value;
                if (string.IsNullOrEmpty(nombre)) return Results.Unauthorized();
                if (string.IsNullOrEmpty(s?.ClaveActual) || string.IsNullOrEmpty(s.ClaveNueva))
                    return Results.BadRequest(new ErrorRespuesta("validacion", "Indique la clave actual y la nueva."));

                var errores = AdministracionValidacion.Clave(s.ClaveNueva);
                if (s.ClaveNueva == s.ClaveActual) errores.Add("La clave nueva debe ser distinta de la actual.");
                if (string.Equals(s.ClaveNueva, SemillaInicial.ClaveAdminInicial, StringComparison.Ordinal)) errores.Add("La clave nueva no puede ser la clave inicial.");
                if (errores.Count > 0)
                    return Results.BadRequest(new ErrorRespuesta("validacion", string.Join(" ", errores)));

                var repo = new AdministracionRepositorio();
                var cuenta = repo.ObtenerCuentaClave(nombre);
                bool valida = cuenta != null && (ClaveUsuario.EsFormatoNuevo(cuenta.Password)
                    ? ClaveUsuario.Verificar(cuenta.Password, s.ClaveActual)
                    : cuenta.Password.DesencriptarDatos() == s.ClaveActual);
                if (!valida)
                    return Results.Json(new ErrorRespuesta("credenciales", "La clave actual no es correcta."), statusCode: StatusCodes.Status401Unauthorized);

                repo.CambiarClave(cuenta.Id, ClaveUsuario.Crear(s.ClaveNueva));
                return Results.NoContent();
            }).RequireAuthorization();
        }

        public sealed record CambioClaveSolicitud(string ClaveActual, string ClaveNueva);

        // Mapeo de las banderas del rol a permisos de la API (ver plan Fase 4)
        public static List<string> PermisosDelRol(AdministracionRepositorio.Rol rol)
        {
            var permisos = new List<string>();
            if (rol.PuedeConsultar) permisos.Add(Permisos.Monitor);
            if (rol.PuedeAnular) permisos.Add(Permisos.Anular);
            // SoloConsulta (PuedeConsultar) era una regla del WPF para su bucle de firma; la API no la usa.
            if (rol.PuedeDescartar) permisos.Add(Permisos.Reprocesar);
            if (rol.CanAccessUsers) permisos.Add(Permisos.Usuarios);
            if (rol.CanAccessRoles) permisos.Add(Permisos.Roles);
            if (rol.CanAccessCompanies) permisos.Add(Permisos.Empresas);
            if (rol.CanAccessCertifiers) permisos.Add(Permisos.Certificadores);
            if (rol.PuedeConsultarClientes) permisos.Add(Permisos.ConsultarClientes);
            if (rol.PuedeCrearClientes) permisos.Add(Permisos.CrearClientes);
            // Logs y configuracion del sistema: solo el rol ADMIN, sin importar las banderas del rol
            if (string.Equals(rol.Nombre, SemillaInicial.NombreRolAdmin, StringComparison.OrdinalIgnoreCase))
            {
                permisos.Add(Permisos.Logs);
                permisos.Add(Permisos.Configuracion);
            }
            return permisos;
        }

        private static string Emitir(UserModel usuario, IEnumerable<string> permisos, DateTime expira, byte[] clave, bool debeCambiar)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, usuario.UserName),
                new Claim("rol", usuario.RoleId ?? string.Empty),
            };
            if (debeCambiar) claims.Add(new Claim(Permisos.DebeCambiarClaveClaim, "true"));
            claims.AddRange(permisos.Select(p => new Claim(Permisos.Claim, p)));

            var credenciales = new SigningCredentials(new SymmetricSecurityKey(clave), SecurityAlgorithms.HmacSha512Signature);
            var token = new JwtSecurityToken(Emisor, Audiencia, claims, expires: expira, signingCredentials: credenciales);
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
