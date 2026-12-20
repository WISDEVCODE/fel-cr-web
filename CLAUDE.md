# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

FEL Costa Rica: facturación electrónica para Aspel SAE (SQL Server). Lee documentos pendientes de la base SAE de cada empresa, arma el XML de Hacienda v4.4, lo envía a un certificador y guarda el resultado en la base `FELCR`. Las pantallas de administración y el monitor son un cliente Electron que solo habla con la API local.

Estado actual: el ciclo completo está conectado contra un certificador **simulado** (`CertificadorCrSimulado`, `ServiceCore/CertificadorCr/`). La capa de datos usa el esquema legacy (`database/Legacy/`). No hay llamadas HTTP reales al certificador todavía.

## Comandos

Desde la raíz:

- Compilar: `dotnet build FELCR.slnx`
- Pruebas de librerías (MSTest, sin red ni base): `dotnet test FELCR.slnx`
- Una sola prueba: `dotnet test FELCR.slnx --filter "FullyQualifiedName~HaciendaStubTests"` (o `~NombreDelMetodo`)
- Worker (API en `127.0.0.1:5180`): `dotnet run --project FELWorker`
- Importar `Configuration.cfg` desde un token: `printf '<clave>\n' | dotnet run --project FELWorker -- --importar-cfg --token-archivo <ruta> --usuario-sql <usuario>` (la clave se lee de stdin cuando no hay consola). El token debe traer `Sistema == "FELCR"`.

En `desktop/` (Node 24):

- `npm ci` y, si Electron no quedó instalado, `node node_modules/electron/install.js`
- `npm run typecheck`, `npm run lint`, `npm test` (Vitest; una prueba: `npx vitest run src/main/sesion.test.ts`), `npm run build`
- `npm run dev` abre la app con Vite en `localhost:5173`. En Linux sin sandbox SUID: `npx electron-vite dev -- --no-sandbox`

La base de desarrollo es un SQL Server local (`127.0.0.1,1433`, usuario `aspel`). No hay migraciones de prueba aisladas: los scripts son idempotentes y se pueden correr dos veces para verificarlo.

## Arquitectura

**Proyectos** (`FELCR.slnx`):
- `FELCore` (netstandard2.0): DAO parametrizado (`DAO/`), modelos (`MODEL/`), servicios de administración y de transacciones (`SERVICE/`), seguridad de claves y cifrado (`SEGURIDAD/`).
- `DTECore` (netstandard2.0): `Hacienda/ConstructorMakeXml` arma el JSON de makeXML y valida lo que falta antes de enviar; `DatosDocumento` es su entrada.
- `ServiceCore` (netstandard2.0): `CertificadorCr/ICertificadorCr` (makeXML, consultahacienda, consultapdf) con `CertificadorCrSimulado`, y la base `Service.cs`.
- `FELWorker` (net10.0): host, `SignWorker` (ciclo de firma), API JWT (`Api/`), migraciones EF y arranque (`Migraciones/`).
- `FELCoreTests` (MSTest).
- `desktop/`: Electron + React. Ver la sección de escritorio.

**Arranque del worker** (`FELWorker/Program.cs`, en orden):
1. `ArranqueFel`: si falta `Configuration.cfg`, en consola lo pide; sin consola sale con código 1. Crea la base `FELCR` si no existe.
2. `MigracionesFel`: `Database.Migrate()` con las migraciones EF `US128` (bitácora), `US130` (esquema legacy), `US131` (endpoints del certificador); después ejecuta `US_129` (procedimientos legacy) en cada arranque.
3. `SemillaInicial`: rol ADMIN, usuario `admin` y el certificador `CYBERFUEL` con sus endpoints de sandbox. Idempotente; los endpoints solo se llenan si están vacíos.
4. API y `SignWorker`.

**Migraciones.** Un script nuevo en `database/Upgrade/US_NNN.sql` necesita tres cosas: `EmbeddedResource` en `FELWorker.csproj`, una clase `[Migration]` en `FELWorker/Migraciones/` que llame `ScriptsSql.Lotes("US_NNN")`, y el número siguiente. No edites scripts ya aplicados: EF no vuelve a correr una migración registrada en `__EFMigrationsHistory`, así que los cambios van en un script nuevo. `US_129` es la excepción: son `CREATE OR ALTER` y corre en cada arranque.

**Modelo de datos.** Son las tablas legacy de `database/Legacy/SM1-2025-04-5 - Create Tables.sql` (`Certificador`, `Company`, `Subsidiary`, `Role`, `User`, `Document`, `Setting`) más columnas agregadas por `US_130` y `US_131`, y la bitácora `BITACORA_DOCUMENTO` (`US_128`). Los procedimientos legacy (`cusp_FEL_WIS`, `cusp_WIS_FEL_FACT_Get`, `cusp_WIS_FEL_FEXP_Get`, `cusp_WIS_FEL_NCRE_Get`, `FEL_GetPendings`) conservan su nombre: son el contrato con SAE. Los nombres de columna legacy se mapean a los nombres de la API con alias en SQL (`Name AS Nombre`, `State AS Estado`, `CanCancel AS PuedeAnular`...).

Mapeos que no son obvios:
- `Certificador.Key` guarda el Client ID y `SecurityKey` la URL del token.
- `Certificador.PrintEndPoint` es la URL de impresión (PDF).
- `Role` tiene `CanDiscard` (agregada en `US_130`). Costa Rica no maneja consulta de clientes en SAE: las banderas de cliente se quitaron en `US_132`.
- `User.FullName` reemplaza nombre y apellido.

**Acceso a SAE.** La base SAE de cada empresa es `Company.DBSAE` y su sufijo `Company.SuffixTable`. Como no se pueden parametrizar nombres de base ni de tabla, cualquier consulta a SAE debe validar ambos con regex y armar los nombres con `QUOTENAME`, como hace `cusp_WIS_FEL_FACT_Get`.

**Flujo de emisión** (`FELCore/SERVICE/TransactionService.cs`, llamado por `SignWorker`):
1. Pendientes: `FEL_GetPendings` (Document `PENDIENTE`). Cada uno se reserva con un UPDATE condicional a `EN-PROCESO`.
2. Líneas: `cusp_FEL_WIS` lee SAE. Si falla o no hay filas, o si `ConstructorMakeXml.Validar` encuentra datos faltantes (CABYS, identificación, consecutivo), queda `RECHAZADO` con el motivo y una fila propia en `BITACORA_DOCUMENTO` (`RegistrarRechazoLocal`).
3. makeXML: se registra el request en bitácora y se llama al certificador. Código 1 guarda la clave en `UUID` y el XML sellado en `Sign` (`EN-PROCESO`). Otro código queda `RECHAZADO`. Si no hay respuesta, vuelve a `PENDIENTE`.
4. DGT: cada ciclo consulta `consultahacienda` para los `EN-PROCESO`. `aceptado` pide el PDF (`consultapdf`), lo guarda en `RutaPDF` y deja `ACEPTADO`. `rechazado` deja `RECHAZADO`. `procesando` no cambia nada.

El simulador: el receptor `000000000` devuelve código 28; un consecutivo que termina en `99` la DGT lo rechaza; la primera consulta de una clave responde `procesando`, la segunda `aceptado`. Modo en `Certificador:Modo` (solo `Simulado`).

**API y permisos.**
- Endpoints en `FELWorker/Api/*.cs`. Cada uno declara `RequireAuthorization(Permisos.X)`; las constantes están en `Contratos.cs` y las banderas del rol se traducen en `AuthEndpoints.PermisosDelRol`.
- Errores: `{ codigo, mensaje }`, mensaje en español.
- Una cuenta con clave inicial recibe token sin permisos (`debe_cambiar_clave`) hasta cambiarla.
- `TransaccionesEndpoints` usa `Document`; las acciones `retry` y `discard` solo cambian los estados permitidos (ver `TransactionModel.AccionTransaction`).

**Escritorio.**
- `desktop/src/main/`: único proceso con HTTP y token. `rutas.ts` es la allowlist: cualquier ruta fuera de ella se rechaza antes de salir a la red.
- `desktop/src/preload/`: expone solo `window.fel`.
- `desktop/src/shared/contrato.ts`: tipos de la API y `PERMISOS` (los nombres de claim). Si cambias un DTO de la API, cambia también el contrato y el formulario.
- `desktop/src/renderer/paginas/`: pantallas. Los títulos, menús y columnas siguen los nombres del WPF original (ver `git show 552bf53^:Views/`).

## Configuración y secretos

- `FELWorker/appsettings.json`: `LogDirectory`, `RutaPDF`, `Api:Url`, `Api:RutaClave`. La ruta `C:\ASPEL\FELCR` no existe en Linux: el worker crea una carpeta `C:` dentro del directorio de ejecución; bórrala antes de commitear.
- `Configuration.cfg` (junto al ejecutable) guarda la conexión SQL y el token. `api-jwt.key` es la llave de la API. Ambos están en `.gitignore`.
- Las credenciales de certificadores se capturan desde el CRUD y se guardan en `Certificador` (texto plano hoy: `CifradoInstalacion` existe pero no está conectado; es bloqueante para producción).
- Nunca pongas credenciales en el código, en scripts ni en `appsettings.json`.

## Cosas que muerden

- **`US_129` tiene nombres `cusp_FEL_*`** a propósito (contrato legacy). No los renombres sin acordarlo con SAE.
- **Retiro de GT.** Infile, Megaprint, Guatefac, Cofidi y `DataAction` ya no existen. Si encuentras referencias en `docs/` o en `.github/workflows/release.yml`, son anteriores a la migración.
- **Estados de documento:** `PENDIENTE`, `EN-PROCESO`, `ACEPTADO`, `RECHAZADO`, `DESCARTADO`, `ANULADA`. El escritorio y `TransactionModel` deben usar los mismos.
- **Los dos `.csproj` de librerías** no tienen `AssemblyInfo.cs`: lo genera el SDK. No lo agregues.
- **Carpeta `desktop/.claude/`** viene del repo de Guatemala (skills de diseño). No es configuración de este repo.
- **Ramas.** `dev` es la base de trabajo; `master` solo recibe merges al final, por decisión del equipo.
