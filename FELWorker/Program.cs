using FELWPF;
using FELWPF.SERVICE;
using System;
using System.Linq;
using FELWorker;
using FELWorker.Api;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using System;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Hosting;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// Configuration.cfg junto al ejecutable (el servicio no corre desde la carpeta de trabajo del usuario)
Configuracion.AppSettings["CfgPath"] = builder.Configuration["CfgPath"] ?? System.IO.Path.Combine(AppContext.BaseDirectory, "Configuration.cfg");

if (args.Contains("--importar-cfg"))
{
    Environment.Exit(ImportarCfg(args));
}

if (args.Contains("--migrar-claves"))
{
    Environment.Exit(MigrarClaves(builder.Configuration, args));
}

// La logica (FELCore) no lee appsettings: se le pasan los valores que usa.
Configuracion.AppSettings["LogDirectory"] = builder.Configuration["LogDirectory"];
Configuracion.AppSettings["RutaPDF"] = builder.Configuration["RutaPDF"];
// Certificador de Costa Rica: "Simulado" (pruebas, sin red) es el unico modo disponible por ahora
Configuracion.AppSettings["CertificadorModo"] = builder.Configuration["Certificador:Modo"] ?? "Simulado";

// Primera configuracion (si falta Configuration.cfg), base FELCR, tablas y procedimientos. Sin esto no hay base.
if (!FELWorker.Migraciones.ArranqueFel.Ejecutar(Configuracion.AppSettings["CfgPath"], Environment.UserInteractive && !Console.IsInputRedirected))
{
    Environment.Exit(1);
}

// Sin ventanas: los avisos de error van al log.
Notificador.ErrorOcurrido += (mensaje, titulo) => HandleCgf.SaveLog("ERROR", titulo + ": " + mensaje);

// Servicio de Windows o unidad systemd, segun el sistema donde corra.
builder.Services.AddWindowsService();
builder.Services.AddSystemd();
// SignWorker:Habilitado=false deja la API y la semilla sin firmar documentos (pruebas)
if (builder.Configuration.GetValue("SignWorker:Habilitado", true))
{
    builder.Services.AddHostedService<SignWorker>();
}

// Simulacion de documentos para pruebas de pantalla (Simulacion:Habilitada=true); no escribe en la base
builder.Services.AddSingleton(_ => new FELWorker.Api.SimulacionDocumentos(builder.Configuration.GetValue("Simulacion:Habilitada", false)));
if (builder.Configuration.GetValue("Simulacion:Habilitada", false))
{
    builder.Services.AddHostedService<FELWorker.Api.SimulacionWorker>();
}

// API de gestion: solo en 127.0.0.1 por defecto (el modo red con HTTPS es otra tarea).
builder.WebHost.UseUrls(builder.Configuration["Api:Url"] ?? "http://127.0.0.1:5180");

// Una ruta relativa se resuelve junto al ejecutable: un servicio no corre desde la carpeta del proyecto
var rutaClave = builder.Configuration["Api:RutaClave"] ?? "api-jwt.key";
var clave = ClaveJwt.Cargar(System.IO.Path.IsPathRooted(rutaClave) ? rutaClave : System.IO.Path.Combine(AppContext.BaseDirectory, rutaClave));
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opciones =>
    {
        opciones.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = AuthEndpoints.Emisor,
            ValidateAudience = true,
            ValidAudience = AuthEndpoints.Audiencia,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(clave),
            ClockSkew = TimeSpan.FromMinutes(1),
        };
    });
builder.Services.AddAuthorization(opciones =>
{
    // Cada permiso es un claim "perm" con el mismo nombre del permiso (ver AuthEndpoints.PermisosDelRol)
    foreach (var permiso in new[] { Permisos.Monitor, Permisos.Anular, Permisos.Reprocesar, Permisos.Usuarios, Permisos.Roles, Permisos.Empresas, Permisos.Certificadores, Permisos.Logs, Permisos.Configuracion })
    {
        opciones.AddPolicy(permiso, politica => politica.RequireClaim(Permisos.Claim, permiso));
    }
});

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { estado = "ok", version = typeof(Program).Assembly.GetName().Version?.ToString() }))
    .AllowAnonymous();
AuthEndpoints.Mapear(app, clave);
TransaccionesEndpoints.Mapear(app);
AdministracionEndpoints.Mapear(app);
ConfiguracionEndpoints.Mapear(app);

// Semilla de permisos y usuarios. Si la base no responde, se registra y la API sigue
try
{
    foreach (var accion in FELWPF.SERVICE.SemillaInicial.Aplicar())
    {
        HandleCgf.SaveLog("Debug", "Semilla: " + accion);
    }
}
catch (Exception ex)
{
    HandleCgf.SaveLog("ERROR", "Semilla inicial no aplicada: " + ex.Message);
}

app.Run();

static int MigrarClaves(Microsoft.Extensions.Configuration.IConfiguration configuracion, string[] args)
{
    Configuracion.AppSettings["LogDirectory"] = configuracion["LogDirectory"];
    bool aplicar = args.Contains("--aplicar");
    if (aplicar && !args.Contains("--confirmo-respaldo"))
    {
        Console.Error.WriteLine("Antes de aplicar, haga y verifique un respaldo de la base FELCR y pase --confirmo-respaldo.");
        return 2;
    }

    FELWPF.SEGURIDAD.MigracionClaves.Resultado resultado;
    try
    {
        resultado = FELWPF.SEGURIDAD.MigracionClaves.Ejecutar(aplicar);
    }
    catch (Exception ex)
    {
        Console.Error.WriteLine("ERROR: no se pudo leer o cambiar la base: " + ex.Message);
        return 1;
    }
    Console.WriteLine($"Usuarios: {resultado.Total}. Ya migrados: {resultado.YaMigradas}. Pendientes: {resultado.Pendientes}.");
    if (!resultado.Exito)
    {
        Console.Error.WriteLine("ERROR: " + resultado.Error);
        return 1;
    }
    Console.WriteLine(aplicar ? $"Migrados: {resultado.Migradas}." : "Dry run: no se cambio nada. Repita con --aplicar --confirmo-respaldo.");
    return 0;
}

static int ImportarCfg(string[] args)
{
    string Valor(string clave) => args.SkipWhile(a => a != clave).Skip(1).FirstOrDefault();

    var archivoToken = Valor("--token-archivo");
    var usuarioSql = Valor("--usuario-sql");
    int.TryParse(Valor("--sync"), out int sync);
    if (string.IsNullOrEmpty(archivoToken) || !System.IO.File.Exists(archivoToken))
    {
        Console.Error.WriteLine("Indique --token-archivo <ruta a un archivo con el token>.");
        return 2;
    }

    // La clave se pide sin mostrarla y no queda en el historial del shell
    var claveSql = LeerClave("Clave de SQL: ");
    var resultado = FELWPF.SERVICE.ImportadorConfiguracion.Importar(
        System.IO.File.ReadAllText(archivoToken), usuarioSql, claveSql, sync,
        Configuracion.Valor("CfgPath"), probarConexion: true);

    if (!resultado.Exito)
    {
        Console.Error.WriteLine("ERROR: " + resultado.Mensaje);
        return 1;
    }
    Console.WriteLine($"{resultado.Mensaje} Cliente: {resultado.Cliente}. Ruta: {Configuracion.Valor("CfgPath")}");
    return 0;
}

static string LeerClave(string pregunta)
{
    Console.Write(pregunta);
    if (Console.IsInputRedirected)
    {
        return Console.ReadLine() ?? string.Empty;
    }
    var clave = new System.Text.StringBuilder();
    ConsoleKeyInfo tecla;
    while ((tecla = Console.ReadKey(intercept: true)).Key != ConsoleKey.Enter)
    {
        if (tecla.Key == ConsoleKey.Backspace)
        {
            if (clave.Length > 0) clave.Length--;
        }
        else if (!char.IsControl(tecla.KeyChar))
        {
            clave.Append(tecla.KeyChar);
        }
    }
    Console.WriteLine();
    return clave.ToString();
}
