# CLAUDE.md

Guía para Claude Code al trabajar en este repositorio.

## Qué es

Sistema de facturación electrónica (FEL) para Guatemala. Toma los documentos pendientes de Aspel SAE (SQL Server), arma el XML GT_Documento, lo firma y certifica con un proveedor autorizado (Infile, Megaprint, Guatefacturas, Cofidi), y guarda el resultado en la base `FEL` y en la bitácora por documento.

Componentes:
- **Librerías netstandard2.0** (`DTECore`, `ServiceCore`, `FELCore`): corren en Windows y Linux.
- **`FELWorker`** (.NET 10): servicio que procesa la cola de firma y expone la API local JWT en `127.0.0.1:5180`.
- **`desktop/`** (Electron + React): solo habla con la API del worker. Nunca toca SQL.

La WPF (`FELWPF`) fue retirada de este repositorio; su mantenimiento está en el repositorio original. Los nombres de dominio y los comentarios están en español: mantén esa convención.

## Build y pruebas

- Librerías y pruebas (Linux, macOS o Windows):
  - `dotnet build FELCoreTests/FELCoreTests.csproj -c Release`
  - `dotnet test FELCoreTests/FELCoreTests.csproj -c Release`
- Worker: `dotnet build FELWorker/FELWorker.csproj -c Release`
- Escritorio (en `desktop/`): `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Las pruebas de `FELCoreTests` no necesitan red ni base de datos. Las que dependen de los certificadores reales deben marcarse para no correr sin credenciales.
- CI (`.github/workflows/dotnet-desktop.yml`, en `ubuntu-latest`): compila y prueba las librerías y el worker con .NET 10, sube las DLL y corre typecheck, lint, pruebas y build del escritorio con Node 24. No se compila nada de .NET Framework.
- No hay configuración de linter ni formateador para .NET.

## Estructura y dependencias

```
FELWorker (.NET 10: SignWorker, API JWT, migraciones EF, arranque)
 ├─> FELCore     (netstandard2.0: CONTROLLER, DAO, MODEL, SERVICE, SAT, Guatefac, SEGURIDAD, HELPER, Connected Services)
 ├─> DTECore     (netstandard2.0: XML GT_Documento, addendas, AddOns)
 └─> ServiceCore (netstandard2.0: clientes de certificadores, base Service.cs, Megaprint)
FELCoreTests -> FELCore, DTECore, ServiceCore (MSTest)
desktop/     (Electron + React; habla solo con la API del worker)
```

Carpetas de SQL en `database/`:
- `Upgrade/`: scripts por ticket (`US_128.sql`, `US_129.sql`, `US_130.sql`...). Son idempotentes. El worker los incrusta como recursos (`FELWorker.csproj`) y los aplica con migraciones EF y el arranque.
- `Downgrade/`: reversiones de esquema, a mano.
- `Procedures/`, `Structure/`, `Stored Procedures/`: definiciones de referencia (el origen de US_129 es `Stored Procedures/original-procedures.sql`).

## Arranque del worker

`FELWorker/Program.cs` ejecuta, en este orden:

1. Modos de línea de comandos: `--importar-cfg`, `--migrar-claves` (salen al terminar).
2. `ArranqueFel.Ejecutar` (`FELWorker/Migraciones/ArranqueFel.cs`):
   - Sin `Configuration.cfg`: en consola pide usuario y clave de SQL, y el token. Sin consola, registra el aviso y sale con código 1.
   - Crea la base `FEL` si no existe (conexión a `master`). Requiere permiso para crear bases.
   - Llama a `MigracionesFel.Aplicar`.
3. `MigracionesFel.Aplicar`: migraciones EF (`FelDbContext`, historial en `__EFMigrationsHistory`) con `US128_BitacoraDocumento` y `US130_TablasFel`; luego aplica `US_129` (procedimientos) en cada arranque. Cada paso registra su error y no detiene la API.
4. `SemillaInicial.Aplicar`: columnas de permisos, rol ADMIN, usuario admin, certificadores. Idempotente.
5. API (`Api:Url`) y `SignWorker` si `SignWorker:Habilitado` es `true`.

`US_129` crea procedimientos **con datos ficticios** para los documentos (`cusp_FEL_WIS_FACT`, `FCAM`, `NCRE`, `NDEB`, `NABN`) y pendientes vacíos. Si la base de un cliente no tiene los procedimientos reales de SAE, el worker podría certificar documentos reales con datos inventados. No lo cambies sin revisar esto con el responsable.

## Flujo de emisión

1. **Lectura.** `SignWorker` llama a `TransactionService.Certificacion()` (`FELCore/SERVICE/TransactionService.cs`). Los pendientes salen de `WIS_GETPENDIENTES`; los datos del documento, de los procedimientos `cusp_FEL_WIS_*` (SAE). Los valores llegan como `DataTable`.
2. **Reserva.** `pendientes.TakeTransacction` reserva el documento para que dos equipos no lo firmen.
3. **XML.** `GenerateDocument.GenerarXML` (con `BaseXmlGenerator` e `IDocumentRequestGenerator` por proveedor) arma el GT_Documento. Los importes y los impuestos vienen del procedimiento; no se recalculan en C#, según la decisión de la versión 1.1.4.3.
4. **Bitácora (request).** `BitacoraDocumento.RegistrarRequest` guarda el XML enviado.
5. **Proveedor.** Firma y certificación por `InfileService`, `MegaprintService`, `CofidiService`, `FELCore/Guatefac`. Las clases de `ServiceCore` (base `Service.cs`) son el patrón de cliente.
6. **Respuesta.** `CertificateInfile`, `CertificateMegaprint` y la rama de Cofidi guardan el XML de respuesta (`BitacoraDocumento.GuardarRespuesta`) y el PDF en `RutaPDF`.
7. **Resultado.** `TransactionModel.ActionTransactions` actualiza el estatus del documento en `DOCUMENTOS` (`ACEPTADA` o `RECHAZADA`) y `BitacoraDocumento.RegistrarResultado` guarda estatus, UUID y mensaje.

Anulación: `AnulacionInfile`, `AnulacionMegaprint`, `AnulacionCofidi` y sus versiones manuales en `TransactionService`, con `WIS_GETANULACION` para los datos. Las anulaciones todavía no tienen fila propia en la bitácora.

Bitácora: tabla `BITACORA_DOCUMENTO`, una fila por intento de certificación. Un fallo al escribirla nunca detiene la emisión: se registra en el log de archivo.

Logs operativos: `HandleCgf.SaveLog`, en `LogDirectory\Logs\LogAAAAMMDD.log`. `LectorLogs` los lee para la pantalla de Logs.

## API y permisos

- Endpoints en `FELWorker/Api/*.cs`. Cada uno declara su permiso con `RequireAuthorization(Permisos.X)`. Las constantes están en `Contratos.cs`.
- Los permisos salen de las banderas del rol (`AuthEndpoints.PermisosDelRol`). Para agregar un permiso: columna en `ROLE` (en `SemillaInicial` y en el script de upgrade), mapeo en `PermisosDelRol`, política en `Program.cs`, constante en `Contratos.cs`.
- Logs y Configuración: solo para el rol llamado `ADMIN`, sin importar sus banderas.
- Errores de la API: `{ codigo, mensaje }`, con el mensaje en español.

## Escritorio

- El proceso principal (`desktop/src/main/`) es el único que hace HTTP y guarda el token. `rutas.ts` es la allowlist: una ruta fuera de la lista se rechaza.
- `preload` expone solo `window.fel`. El renderizador no tiene acceso a Node ni a SQL.
- La conexión es solo `http` a loopback. El modo de red con HTTPS y huella fijada está pendiente.
- Las pantallas están en `desktop/src/renderer/paginas/`: Documentos, Usuarios, Roles, Empresas, Sucursales, Certificadores, Clientes, Configuración, Logs, VisorPdf.

## Configuración y secretos

- Rutas en `FELWorker/appsettings.json`: `LogDirectory`, `RutaPDF`, `CfgPath`, `Api:Url`, `Api:RutaClave`, `SignWorker:Habilitado`, `Simulacion:Habilitada`.
- `Configuration.cfg` (junto al ejecutable) guarda la conexión y el token, cifrados con `EncriptarDatos`/`DesencriptarDatos`. La llave de la API es `api-jwt.key`, también junto al ejecutable.
- Nunca pongas credenciales en el código, en `appsettings.json` ni en los scripts. Las credenciales de certificadores y las llaves de empresa se capturan desde la aplicación.
- `.gitignore` excluye `Configuration.cfg`, `api-jwt.key` y los archivos de token. Revisa antes de cada commit.

## Cosas que muerden

- **Procedimientos de ejemplo (US_129).** Ver la sección de arranque. Son el riesgo operativo más grande del repo.
- **Routing de empresa fijo.** `getCompanyNoForCnn` en `controlDocumentoElectrónico` tiene "Policintas" en el código. Revísalo antes de agregar una empresa.
- **Estado estático compartido.** `controlDocumentoElectrónico` usa `static` mutable (`totalImpuesto`, `FraseMedicamento`). `TransactionService._nit` también es estático y lo comparten tareas paralelas. Reinícialos por documento o corrige la condición de carrera al tocar ese código.
- **Constantes sensibles en código.** `TransactionService` tiene una constante `CLAVE` y `Seguridad.cs` tiene una llave AES fija para el cifrado legado. No las copies ni las amplíes; su reemplazo está pendiente.
- **Cifrado de instalación sin conectar.** `CifradoInstalacion` (PBKDF2 y AES-GCM) está listo, pero las credenciales todavía no lo usan.
- **Scripts de base.** Un script nuevo en `database/Upgrade/`, sin editar los publicados. La numeración actual (`US_128` a `US_130`) es secuencial y no corresponde a tickets reales; confirma el número con el responsable antes de crear uno.
- **Proxies WCF** en `FELCore/Connected Services/` se generan con `dotnet-svcutil --sync` desde el WSDL de cada carpeta. No edites `Reference.cs`. El WSDL de Infile importa su XSD desde una URL: apunta a la copia local antes de generar. Los enlaces y los bindings están en `ClientesWS.cs`.
- **Nombres en español.** Usa `NIT`, `serie`, `numero`, `clase` y los nombres de documento del país, igual que el código que los rodea.
- **Referencias a la WPF.** No queda código WPF en este repo. Si una documentación menciona `VIEW/`, `wdwMainWindow` o `ScriptMaster`, es anterior a la migración: no las uses como guía.

## Colaboración

Ver `README.md`, sección "Colaboración": `dev` es la rama base, los temas salen con prefijo `feature/` o `fix/`, los commits van en español con prefijo de tipo, y `master` solo recibe merges desde `dev` cuando una versión está lista.
