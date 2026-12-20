# FEL Costa Rica

Sistema de facturación electrónica para Costa Rica que se integra con **Aspel SAE 5.0**. Toma los documentos pendientes de la base SAE de cada empresa, arma el JSON de makeXML, los certifica con el proveedor de comprobantes electrónicos, consulta la respuesta de la DGT y guarda el PDF. Una aplicación de escritorio administra empresas, sucursales, certificadores, usuarios y roles, y muestra el monitor de documentos.

> **Estado: versión 1.0.0 de pruebas.** El certificador es **simulado**: el ciclo completo funciona (lectura de SAE, validación, makeXML, consulta a la DGT y PDF), pero **todavía no envía comprobantes reales** al certificador de Costa Rica. No la use para emitir documentos de un contribuyente.

## Índice

1. [Arquitectura](#arquitectura)
2. [Desarrollo](#desarrollo)
3. [Instalación en Windows](#instalación-en-windows)
4. [Instalación en Linux](#instalación-en-linux)
5. [Solución de problemas](#solución-de-problemas)
6. [Colaboración y ramas](#colaboración-y-ramas)
7. [Versiones y release](#versiones-y-release)

## Arquitectura

Tres piezas, que se comunican solo por la API local del servicio:

```
Aspel SAE 5.0 ──► FELWorker (servicio .NET 10) ──► Certificador (makeXML, consultahacienda, consultapdf)
                  │  SignWorker: ciclo de certificación
                  │  API JWT en 127.0.0.1:5180
                  ▼
              Base FELCR (SQL Server)  ◄── escritorio FEL (Electron + React)
```

- **`FELCore`** (librería netstandard2.0): acceso a datos parametrizado, administración, semilla, login, transacciones y bitácora.
- **`DTECore`** (netstandard2.0): arma el JSON de makeXML y valida los datos antes de enviar.
- **`ServiceCore`** (netstandard2.0): contrato del certificador (`ICertificadorCr`) y el simulador.
- **`FELWorker`** (.NET 10): servicio de Windows o systemd. Procesa la cola, expone la API y aplica las migraciones al arrancar.
- **`desktop/`** (Electron + React): solo habla con la API del servicio; no tiene acceso a SQL.
- **`database/`**: `Upgrade/` (scripts idempotentes por número de ticket: `US_128` a `US_132`), `Legacy/` (esquema y procedimientos de referencia del sistema SAE).

**Base de datos `FELCR`.** Esquema legacy (`Certificador`, `Company`, `Subsidiary`, `Role`, `User`, `Document`, `Setting`) más la bitácora `BITACORA_DOCUMENTO`, con una fila por intento de envío. Los procedimientos `cusp_FEL_WIS` y `cusp_WIS_FEL_FACT_Get` leen el documento desde SAE; `FEL_GetPendings` lista los pendientes.

**Estados de un documento:** `PENDIENTE` → `EN-PROCESO` (enviado, esperando la DGT) → `ACEPTADO` o `RECHAZADO`. También `DESCARTADO` y `ANULADA`. Un documento rechazado antes de enviar (datos incompletos) se puede reintentar desde el monitor.

**Flujo de certificación** (cada ciclo del servicio):
1. Toma los pendientes y los reserva.
2. Lee las líneas de la factura en SAE.
3. Valida: CABYS de 13 dígitos en cada producto, identificación del receptor (9, 10, 11 o 12 dígitos), unidad, cantidad y tarifa de IVA.
4. Envía makeXML. La respuesta trae la clave de 50 dígitos y el XML sellado.
5. Consulta la DGT en cada ciclo hasta que responda. Si acepta, pide el PDF y lo guarda en `RutaPDF`.

## Desarrollo

Requisitos: .NET SDK 10, Node.js 24 y un SQL Server accesible.

```bash
dotnet build FELCR.slnx
dotnet test FELCR.slnx                 # 30 pruebas, sin base ni red
dotnet run --project FELWorker         # servicio y API en http://127.0.0.1:5180

cd desktop
npm ci
npm run dev                            # escritorio con recarga en caliente
npm run typecheck && npm run lint && npm test
npm run dist:linux                     # AppImage
npm run dist:win                       # instalador NSIS (en Windows)
```

En Linux, el escritorio en desarrollo necesita `npx electron-vite dev -- --no-sandbox` si el sandbox SUID no está configurado. Las pruebas de la base y del certificador están en `CLAUDE.md`.

## Instalación en Windows

La instalación tiene dos partes: el **servicio** (en el servidor, donde está SQL Server) y el **cliente de escritorio** (en la misma máquina, porque la conexión es solo local).

### Requisitos

| Requisito | Detalle |
|---|---|
| Sistema | Windows Server 2016 o posterior, o Windows 10/11 para el cliente |
| SQL Server | Accesible desde el servidor. La cuenta SQL debe poder crear la base `FELCR` la primera vez (rol `dbcreator`) |
| Token de la instalación | Archivo de texto que entrega el proveedor. Debe identificar el sistema `FELCR` |
| Puerto | `5180` libre en `127.0.0.1` |

El servicio trae su propio runtime de .NET: no hace falta instalarlo.

### A. Servicio (servidor)

1. **Descargue** `FELWorker-1.0.0-win-x64.zip` de la [release v1.0.0](https://github.com/WISDEVCODE/fel-cr-web/releases/tag/v1.0.0) y extráigalo en `C:\FELCR\Servicio`.
2. **Cree las carpetas de registros y PDF** que indica la configuración: `C:\ASPEL\FELCR\Logs` y `C:\ASPEL\FELCR\PDF`. El servicio debe tener permiso de escritura.
3. **Guarde el token** en un archivo, por ejemplo `C:\FELCR\token.txt`.
4. **Cree el archivo de conexión.** Abra PowerShell en `C:\FELCR\Servicio` y ejecute:
   ```powershell
   .\FELWorker.exe --importar-cfg --token-archivo C:\FELCR\token.txt --usuario-sql aspel
   ```
   Pedirá la clave de SQL sin mostrarla. Si la conexión falla, no escribe el archivo y muestra el motivo. Al terminar, `Configuration.cfg` queda junto al ejecutable.
5. **Registre el servicio** y arránquelo, desde una consola de administrador:
   ```powershell
   sc.exe create FELCR-Servicio binPath= "C:\FELCR\Servicio\FELWorker.exe" start= auto
   sc.exe start FELCR-Servicio
   ```
6. **Verifique** que el servicio esté en ejecución y que `C:\ASPEL\FELCR\Logs` tenga un archivo del día con la línea `Base FELCR verificada`. La primera vez crea la base `FELCR`, sus tablas y los procedimientos.

### B. Cliente de escritorio

1. **Instale** `FEL-Costa-Rica-Setup-1.0.0-x64.exe`. Elija la carpeta de instalación.
2. Windows mostrará el aviso de SmartScreen porque el instalador **no está firmado** por ahora: haga clic en **Más información** y después en **Ejecutar de todas formas**.
3. **Abra la aplicación.** Si el servidor está en `127.0.0.1:5180`, se conecta sola.
4. **Primer ingreso:** usuario `admin`, clave inicial `admin`. El sistema obliga a cambiarla antes de usar el resto de las pantallas. Cámbiela de inmediato.

## Instalación en Linux

El paquete del servicio se publica y se compila para Linux; la configuración de systemd que sigue es la propuesta y todavía no se probó en un servidor real. El paquete es autocontenido, pero necesita **ICU** para la globalización de .NET (en Ubuntu/Debian: `sudo apt install libicu-dev`).

### A. Servicio (servidor)

1. **Descargue** `FELWorker-1.0.0-linux-x64.zip` de la release v1.0.0 y extráigalo en `/opt/felcr/servicio`:
   ```bash
   sudo mkdir -p /opt/felcr/servicio && sudo unzip FELWorker-1.0.0-linux-x64.zip -d /opt/felcr/servicio
   sudo chmod +x /opt/felcr/servicio/FELWorker
   ```
2. **Cambie las rutas de registros y PDF.** La configuración trae rutas de Windows. En `/opt/felcr/servicio/appsettings.json` ajuste:
   ```json
   "LogDirectory": "/var/log/felcr",
   "RutaPDF": "/var/lib/felcr/pdf",
   ```
   y cree las carpetas con dueño del usuario que correrá el servicio:
   ```bash
   sudo useradd --system --home /opt/felcr felcr
   sudo mkdir -p /var/log/felcr /var/lib/felcr/pdf
   sudo chown -R felcr:felcr /var/log/felcr /var/lib/felcr /opt/felcr
   ```
3. **Guarde el token** en un archivo con permisos restringidos, por ejemplo `/root/felcr-token.txt` (`chmod 600`).
4. **Cree el archivo de conexión** (la clave de SQL se pide sin mostrarla):
   ```bash
   sudo /opt/felcr/servicio/FELWorker --importar-cfg --token-archivo /root/felcr-token.txt --usuario-sql aspel
   sudo chown felcr:felcr /opt/felcr/servicio/Configuration.cfg
   ```
5. **Cree el servicio systemd** en `/etc/systemd/system/felcr.service`:
   ```ini
   [Unit]
   Description=FEL Costa Rica (servicio de certificación y API local)
   After=network-online.target

   [Service]
   User=felcr
   WorkingDirectory=/opt/felcr/servicio
   ExecStart=/opt/felcr/servicio/FELWorker
   Restart=always

   [Install]
   WantedBy=multi-user.target
   ```
   Actívelo:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now felcr
   sudo systemctl status felcr
   ```
6. **Verifique** con `journalctl -u felcr -n 50` y con el log del día en `/var/log/felcr`. La primera vez crea la base `FELCR`, sus tablas y los procedimientos.

### B. Cliente de escritorio

1. **Descargue** `FEL-Costa-Rica-1.0.0.AppImage`, déle permiso de ejecución y ábralo:
   ```bash
   chmod +x FEL-Costa-Rica-1.0.0.AppImage
   ./FEL-Costa-Rica-1.0.0.AppImage
   ```
   En Ubuntu 22.04 o posterior puede hacer falta `sudo apt install libfuse2`.
2. Si el sandbox de Electron no arranca en su distribución, consulte [Solución de problemas](#solución-de-problemas).
3. **Primer ingreso:** usuario `admin`, clave inicial `admin`. Cámbiela de inmediato.

## Solución de problemas

- **El servicio no arranca y el log dice que falta `Configuration.cfg`.** Ejecute el paso A.4 antes de registrar el servicio. Un servicio sin ese archivo sale con código 1.
- **`--importar-cfg` dice que el token no es válido para este sistema.** El token debe identificar el sistema `FELCR`. Pida al proveedor un token nuevo.
- **`--importar-cfg` dice que no pudo conectar a la base.** Revise el nombre de la instancia (que va cifrado en el token), el usuario y la clave. El archivo no se escribe si la conexión falla.
- **El escritorio no conecta.** Compruebe que el servicio esté corriendo y escuche en `http://127.0.0.1:5180`. El escritorio solo se conecta por la misma máquina; las conexiones remotas todavía no están disponibles.
- **Linux: el AppImage no abre o muestra un error de sandbox.** Ejecútelo con `./FEL-Costa-Rica-1.0.0.AppImage --no-sandbox`.
- **Los documentos quedan en `PENDIENTE`.** Revise el log: si el certificador no responde, el documento se reintenta en el siguiente ciclo.
- **El monitor muestra `RECHAZADO` con un motivo de datos.** Corrija el dato en SAE (por ejemplo, el CABYS del producto o la identificación del cliente) y reintente el documento desde el monitor.

## Colaboración y ramas

- **`dev`** es la rama base de trabajo. Todo cambio entra por ahí.
- **`master`** solo recibe cambios desde `dev` cuando una versión está lista para release.
- Los temas se trabajan en ramas con prefijo `feature/` (funcionalidad) o `fix/` (corrección), y se integran a `dev`.
- Mensajes de commit en español, con el tipo al inicio: `feat`, `fix`, `refactor`, `ci`, `build`, `docs`.
- Antes de subir: `dotnet test FELCR.slnx` y `npm run typecheck && npm run lint && npm test` en `desktop/`.
- No se versionan respaldos de bases (`*.BAK`), `Configuration.cfg`, `api-jwt.key`, tokens ni credenciales. Revise `git status` antes de cada commit.

## Versiones y release

Versión actual: **1.0.0**. Las notas están en [RELEASE_NOTES.md](RELEASE_NOTES.md).

Para publicar una versión:

1. Actualice la versión en `desktop/package.json` y en `FELWorker/FELWorker.csproj`. Deben coincidir con la etiqueta.
2. Agregue la sección de la versión en `RELEASE_NOTES.md`.
3. Integre `dev` en `master` y etiquete:
   ```bash
   git tag -a v1.0.0 -m "FEL Costa Rica 1.0.0" && git push origin v1.0.0
   ```

Al subir la etiqueta, el workflow `.github/workflows/release.yml` verifica que las versiones coincidan y publica en la release de GitHub:

- `FEL-Costa-Rica-Setup-<versión>-x64.exe` (instalador de Windows)
- `FEL-Costa-Rica-<versión>.AppImage` (cliente de Linux)
- `FELWorker-<versión>-win-x64.zip` y `FELWorker-<versión>-linux-x64.zip` (servicio)

Los instaladores no están firmados. Para firmarlos hay que agregar el certificado de código al repositorio como secreto.
