using System;
using System.Collections.Generic;

namespace FELWorker.Api
{
    public sealed record LoginRequest(string Usuario, string Clave);

    public sealed record LoginRespuesta(string Token, DateTime Expira, string Usuario, string Rol, IReadOnlyList<string> Permisos, bool DebeCambiarClave);

    public sealed record ErrorRespuesta(string Codigo, string Mensaje);

    public sealed record TransaccionDto(
        string Id,
        string Empresa,
        string Sucursal,
        string TipoDocumento,
        string Serie,
        string Numero,
        string Uuid,
        string Estatus,
        string Motivo,
        string Certificador);

    public static class Permisos
    {
        public const string Monitor = "CanAccessMonitor";
        public const string Anular = "CanCancel";
        public const string Reprocesar = "CanReprocess";
        public const string Usuarios = "CanAccessUsers";
        public const string Roles = "CanAccessRoles";
        public const string Empresas = "CanAccessCompanies";
        public const string Certificadores = "CanAccessCertifiers";
        public const string ConsultarClientes = "CanConsultClientes";
        public const string CrearClientes = "CanCreateClientes";
        public const string Logs = "CanAccessLogs";
        public const string Configuracion = "CanAccessConfigurations";
        public const string Claim = "perm";
        public const string DebeCambiarClaveClaim = "debe_cambiar_clave";
    }
}
