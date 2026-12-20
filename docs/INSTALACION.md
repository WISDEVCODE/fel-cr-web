# Manual de instalación — FEL Guatemala 3.0.0

Este manual cubre dos instalaciones:

- **A. Servidor:** el servicio `FELWorker` (firma documentos y expone la API local) y la base `FEL` en SQL Server.
- **B. Cliente:** la aplicación de escritorio, que solo consulta y administra a través de la API del servidor.

Haga primero la parte A. La parte B depende de que el servidor esté corriendo.

> **Antes de empezar**
> - Tenga a mano: el **token de la instalación** (archivo de texto), el **usuario y la clave de SQL Server** de la base `FEL` (solo para la primera instalación), y permiso de administrador en el equipo.
> - Haga un **respaldo completo de la base `FEL`** antes del primer arranque. El servicio agrega columnas a las tablas `ROLE`, `USUARIO`, `EMPRESA`, `ESTABLECIMIENTO` y `CERTIFICADOR`, crea las tablas que falten y, si la base no existe, la crea.
> - **Advertencia sobre los procedimientos de ejemplo:** en cada arranque, el servicio crea los procedimientos de SAE que falten, y los de documentos (`cusp_FEL_WIS_FACT`, `cusp_FEL_WIS_FCAM`, `cusp_FEL_WIS_NCRE`, etc.) devuelven **datos ficticios**. Si la base de este cliente no tiene los procedimientos reales de Aspel SAE, el servicio podría certificar documentos reales con datos inventados. Antes del primer arranque, confirme que la base tiene los procedimientos reales (ver A.6).

---

## Parte A — Servidor (FELWorker)

### A.1 Requisitos del servidor

| Requisito | Detalle |
|---|---|
| Sistema operativo | Windows Server 2016 o posterior, o Linux con systemd |
| SQL Server | Instancia accesible desde el servidor. Si la base `FEL` no existe, el servicio la crea: la cuenta de SQL necesita el rol `dbcreator` (o permiso de crear bases) la primera vez |
| Red | Salida a internet para los certificadores (Infile, Megaprint, Guatefacturas, Cofidi) |
| Puerto | `5180` libre, solo en la propia máquina (`127.0.0.1`) |

El paquete del servicio trae su propio runtime de .NET: no hace falta instalar .NET en el servidor.

### A.2 Obtener el paquete del servicio

El servidor **no necesita el repositorio**. Reciba el paquete publicado de la versión (un ZIP con la carpeta `FELWorker` ya compilada, que trae su propio runtime de .NET) y descomprímalo en el servidor, por ejemplo `C:\FEL\worker` o `/opt/fel/worker`.

La carpeta debe quedar **escribible** por la cuenta con la que corre el servicio, porque ahí se guardan `Configuration.cfg` y la llave de la API.

> Quien mantiene el proyecto genera ese paquete con el anexo "Para quien publica la versión" al final de este manual.

### A.3 Configurar el servicio

Edite `appsettings.json` en la carpeta publicada:

| Clave | Valor recomendado | Uso |
|---|---|---|
| `LogDirectory` | `C:\ASPEL\FEL` (Windows) o `/var/log/fel` (Linux) | Carpeta de los logs (`Logs\LogAAAAMMDD.log`). Debe existir y ser escribible. |
| `RutaPDF` | `C:\ASPEL\FEL\PDF` | Carpeta de PDF |
| `Api:Url` | `http://127.0.0.1:5180` | Dirección de la API. Déjela en loopback. |
| `Api:RutaClave` | `api-jwt.key` | Llave de firma de los tokens. Se crea junto al ejecutable la primera vez. |
| `SignWorker:Habilitado` | `true` | Debe quedar en `true` en producción. |
| `Simulacion:Habilitada` | `false` | Debe quedar en `false` en producción. |

Cree la carpeta de logs antes de arrancar:

```powershell
New-Item -ItemType Directory -Force C:\ASPEL\FEL
```

### A.4 Primera configuración (token y conexión SQL)

El token de la instalación crea `Configuration.cfg` (conexión a SQL Server y datos del cliente). Hay dos formas de crearlo.

**Forma 1 (recomendada): al arrancar en consola.** Si `Configuration.cfg` no existe, el worker pide, en este orden:
1. **Usuario de SQL Server.**
2. **Clave de SQL Server** (no se muestra al escribirla).
3. **Token de la instalación:** péguelo completo y presione Enter.

Si los datos son correctos, crea `Configuration.cfg` y continúa con el arranque (A.6). Si la conexión falla, muestra el motivo y no crea el archivo. Ejecute el servicio en consola solo para este paso.

**Forma 2: comando de importación.** Guarde el token en un archivo de texto, por ejemplo `C:\FEL\token.txt`, y ejecute desde la carpeta publicada:

**Windows:**
```powershell
cd C:\FEL\worker
.\FELWorker.exe --importar-cfg --token-archivo C:\FEL\token.txt --usuario-sql <usuario_sql>
```

**Linux:**
```bash
cd /opt/fel/worker
./FELWorker --importar-cfg --token-archivo /opt/fel/token.txt --usuario-sql <usuario_sql>
```

1. El comando pide la **clave de SQL** en la consola (no se muestra al escribirla).
2. Prueba la conexión antes de escribir nada. Si falla, revise el usuario, la clave y que la instancia sea accesible; no se crea el archivo.
3. Si todo va bien muestra `Configuration.cfg creado. Cliente: <nombre>`.
4. **Borre el archivo del token** cuando termine: contiene datos sensibles de la instalación.

**Si no existe `Configuration.cfg` y el servicio corre sin consola** (servicio de Windows o systemd), el worker no puede pedir los datos: escribe en el log `Falta Configuration.cfg` y se detiene con código de salida 1. Configúrelo primero en consola (forma 1 o 2) y después instale el servicio.

### A.5 Migrar las claves de usuario (solo si la base viene de la WPF)

Las claves de usuario de la WPF estaban cifradas con un cifrado fijo. El servicio las migra a PBKDF2. Primero una prueba que **no cambia nada**:

```bash
./FELWorker --migrar-claves          # Windows: .\FELWorker.exe --migrar-claves
```

Revise el resumen (usuarios totales, ya migrados y pendientes). Cuando esté de acuerdo, **con respaldo verificado**:

```bash
./FELWorker --migrar-claves --aplicar --confirmo-respaldo
```

La migración corre en una sola transacción: si un usuario falla, no cambia ninguno. Puede repetirla sin riesgo.

### A.6 Primer arranque (prueba en consola)

Antes de instalarlo como servicio, pruébelo en consola:

```bash
./FELWorker                          # Windows: .\FELWorker.exe
```

En otra terminal:
```bash
curl http://127.0.0.1:5180/health
```
Debe responder `{"estado":"ok","version":"..."}` (el campo `estado` es `ok`).

En cada arranque, el servicio hace lo siguiente, en este orden:

1. **Base `FEL`:** la crea si no existe. Requiere el permiso de la cuenta de SQL indicado en A.1.
2. **Tablas (migraciones EF):** crea las tablas que falten (`CERTIFICADOR`, `CONFIGURACION`, `DOCUMENTOS`, `EMPRESA`, `ESTABLECIMIENTO`, `FRASES`, `FRASES_DOCUMENTO`, `ROLE`, `ROLE_ESTABLECIMIENTO`, `USUARIO`) y la tabla de bitácora `BITACORA_DOCUMENTO`. El historial de migraciones queda en la tabla `__EFMigrationsHistory`. No cambia nada de lo que ya existe.
3. **Procedimientos:** crea los que falten. Los de documentos llevan **datos ficticios** (ver la advertencia de la sección Antes de empezar).
4. **Semilla:**
   - agrega las columnas que faltan en la base (permisos de roles, estado de empresas, sucursales y certificadores, cambio de clave obligatorio);
   - crea el rol **ADMIN** con todos los permisos y el usuario **admin** con clave inicial `admin`;
   - agrega los certificadores que no existan en la base.

Si un paso falla (por ejemplo, la cuenta de SQL no puede crear la base), el servicio registra el error en el log y sigue con los demás pasos; la API arranca igual. Revise el log `LogAAAAMMDD.log` de hoy en `LogDirectory`: debe aparecer `Base FEL verificada`, `Migraciones EF de FEL verificadas` y `Semilla: ...` sin errores.

**Verificar los procedimientos reales antes de usar el cliente:** la base debe tener los procedimientos de Aspel SAE (`cusp_FEL_WIS_FACT`, `WIS_GETPENDIENTES`, etc.) con sus definiciones reales. El log solo confirma que los procedimientos se verificaron; no distingue cuáles creó. Por eso confirme antes, con quien mantiene la base, que los procedimientos de documentos son los reales de SAE.

Detenga la prueba con `Ctrl+C` cuando termine.

### A.7 Instalar como servicio

**Windows** (PowerShell como administrador):
```powershell
sc.exe create FELWorker binPath= "C:\FEL\worker\FELWorker.exe" start= auto DisplayName= "FEL Worker"
sc.exe description FELWorker "Firma documentos FEL y expone la API local"
sc.exe failure FELWorker reset= 86400 actions= restart/60000/restart/60000/restart/60000
sc.exe start FELWorker
sc.exe query FELWorker
```
El último comando debe mostrar `STATE : 4 RUNNING`.

**Linux** (systemd): cree el usuario de servicio y el archivo de unidad:
```bash
sudo useradd --system --home /opt/fel fel
sudo chown -R fel:fel /opt/fel/worker /var/log/fel
sudo chmod +x /opt/fel/worker/FELWorker
```
Archivo `/etc/systemd/system/fel-worker.service`:
```ini
[Unit]
Description=FEL Worker
After=network-online.target
Wants=network-online.target

[Service]
Type=notify
User=fel
WorkingDirectory=/opt/fel/worker
ExecStart=/opt/fel/worker/FELWorker
Restart=always
RestartSec=60

[Install]
WantedBy=multi-user.target
```
Luego:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now fel-worker
systemctl status fel-worker
```

### A.8 Verificar el servidor

1. `curl http://127.0.0.1:5180/health` responde `ok`.
2. Entrar a la API con el usuario admin (ver A.9) devuelve permisos: `curl -X POST -H "Content-Type: application/json" -d "{\"usuario\":\"admin\",\"clave\":\"admin\"}" http://127.0.0.1:5180/auth/login`.
3. Los logs del día aparecen en `LogDirectory\Logs`.

### A.9 Primer ingreso y cambio de la clave de admin

El usuario **admin** arranca con la clave `admin` y **debe cambiarla** en el primer ingreso. Hágalo desde la aplicación de escritorio (parte B) o con la API:

```bash
curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer <token>" \
  -d "{\"claveActual\":\"admin\",\"claveNueva\":\"<nueva clave de 8+ caracteres>\"}" \
  http://127.0.0.1:5180/auth/cambiar-clave
```

Después cree las personas que usarán el sistema y asígneles roles (sección Administración de la aplicación). **El rol ADMIN solo debe tenerlo el administrador del sistema.**

---

## Parte B — Cliente de escritorio

El cliente se entrega como **instalador** (en Windows, el archivo `.exe`). No necesita el repositorio, SQL Server ni .NET: solo que el servidor esté accesible.

### B.1 Obtener el instalador

Reciba el instalador de la versión publicada (quien mantiene el proyecto lo descarga de la release de GitHub y se lo envía):

| Sistema | Archivo | Uso |
|---|---|---|
| Windows (la mayoría de equipos) | `FEL.Guatemala-Setup-3.0.0-x64.exe` | Instalador normal |
| Linux | `FEL.Guatemala-3.0.0.AppImage` | Ejecutable sin instalación |

Verifique que el nombre corresponda a la versión que le indicaron (3.0.0 o la que corresponda) y que el archivo venga del canal oficial de entrega.

### B.2 Instalar en Windows

1. Ejecute `FEL.Guatemala-Setup-3.0.0-x64.exe`. Si pide permisos de administrador, acepte.
2. Si Windows muestra un aviso de **"Windows protegió su PC"** (SmartScreen), pulse **Más información** y luego **Ejecutar de todas formas**. Este aviso aparece porque el instalador no está firmado con certificado de código.
3. Elija la carpeta de instalación (la predeterminada sirve) y termine el asistente.
4. Abra **FEL Guatemala** desde el menú inicio o el escritorio.

### B.3 Instalar en Linux

1. Copie el AppImage a una carpeta, por ejemplo `~/Aplicaciones/`.
2. Dele permiso de ejecución: `chmod +x "FEL.Guatemala-3.0.0.AppImage"`.
3. Ejecútelo con doble clic o desde la terminal.

Si la ventana no abre y aparece un error del sandbox de Chromium, consulte al equipo de sistemas: el equipo debe permitir espacios de nombres de usuario o tener `chrome-sandbox` con dueño `root` y permisos `4755`.

### B.4 Conectar con el servidor

1. En la pantalla de ingreso, en **Servidor**, escriba la dirección de la API:
   - En la **misma máquina** que el servidor: `http://127.0.0.1:5180` (es el valor por defecto).
   - En **otra máquina**: hoy **no es posible**. La aplicación solo acepta `http` hacia `127.0.0.1`/`localhost`, y el acceso remoto con HTTPS y huella fijada todavía no está implementado. Mientras tanto, el cliente debe instalarse en el mismo equipo del servidor (por ejemplo, por escritorio remoto).
2. Ingrese con su usuario y clave. Si es el primer ingreso del admin, la aplicación le pedirá cambiar la clave.

### B.5 Verificar el cliente

1. Entre con un usuario con rol **ADMIN** y revise que aparezcan: Documentos, Usuarios, Roles y permisos, Empresas, Sucursales, Certificadores, Clientes, Sistema (Configuración y Logs).
2. Entre con un usuario de otro rol: el grupo **Sistema** no debe aparecer.
3. La versión de la aplicación aparece en el ingreso y bajo el nombre en la barra lateral.

---

## Cambiar el token (sin reinstalar)

Cuando el proveedor entrega un token nuevo, **no hace falta importar ningún archivo ni volver a escribir el usuario o la clave de SQL**. Solo se reemplaza el token:

1. Ingrese al cliente con un usuario **ADMIN**.
2. Abra **Sistema → Configuración**.
3. En **Llave del sistema (token)**, pegue el **token nuevo** completo.
4. Pulse **Actualizar token**.

Lo que pasa al guardar:
- Se reemplazan la llave y los datos del cliente (nombre, NIT, vencimiento) en `Configuration.cfg`, el mismo archivo que ya existe junto al ejecutable.
- Se conservan el **usuario y la clave de SQL** actuales y el **tiempo de sincronización**.
- Antes de escribir, el servicio prueba la conexión SQL con los datos conservados. Si falla o el token no es válido, **no cambia nada** y muestra el motivo.

Si el token trae su propio usuario y clave de SQL, el servicio los usa solo cuando los actuales no sirven. Si necesita cambiar la conexión SQL, use la sección **Conectividad con SQL Server** de la misma pantalla: primero pruebe y después guarde.

> La primera instalación sí usa la consola (sección A.4), porque todavía no existe `Configuration.cfg`. Para cualquier cambio posterior use la pantalla.

## Actualizar a una nueva versión

1. Respaldo de la base `FEL`.
2. Detenga el servicio (`sc.exe stop FELWorker` o `sudo systemctl stop fel-worker`).
3. Reemplace la carpeta publicada del worker, **conservando** `Configuration.cfg`, `api-jwt.key` y `appsettings.json`.
4. Inicie el servicio. Revise el log del día: las migraciones se aplican de forma idempotente.
5. Reinstale el cliente con el instalador nuevo.

---

## Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| `/health` no responde | El servicio no está corriendo (`sc.exe query FELWorker` / `systemctl status fel-worker`) o el puerto 5180 está ocupado. |
| `Configuration.cfg` no se creó | El comando de importación no pudo conectar a SQL Server. Revise el usuario, la clave, la instancia y que la base `FEL` exista. |
| Login responde 503 | No hay conexión a la base: revise `Configuration.cfg` y el log del día. |
| La aplicación dice "no está disponible en esta aplicación" | Cierre sesión e ingrese de nuevo; si persiste, reinicie el cliente. |
| No aparece el grupo Sistema | El usuario no tiene el rol ADMIN. Es lo esperado para cualquier otro rol. |
| El servicio se detiene solo | Revise `LogDirectory\Logs` del día y los eventos del sistema (Windows) o `journalctl -u fel-worker` (Linux). |

## Dónde están las cosas

| Qué | Dónde |
|---|---|
| Logs del servicio | `LogDirectory\Logs\LogAAAAMMDD.log` |
| Configuración de conexión | `Configuration.cfg` junto al ejecutable |
| Evidencia por documento (XML enviado, respuesta del certificador, estatus, UUID y mensaje de cada intento) | Tabla `BITACORA_DOCUMENTO` en la base `FEL` |
| Historial de migraciones EF | Tabla `__EFMigrationsHistory` en la base `FEL` |

> **Nota:** las anulaciones todavía no tienen fila propia en `BITACORA_DOCUMENTO`; su resultado se registra solo cuando la certificación cambia el estatus del documento.
| Llave de firma de la API | `api-jwt.key` junto al ejecutable (no la borre: invalida las sesiones) |
| Scripts SQL de referencia | Carpeta `database/` del repositorio |

---

## Anexo — Para quien publica la versión

Esta sección es para quien mantiene el proyecto. No la necesita quien instala.

El paquete se genera solo, en GitHub Actions (`.github/workflows/release.yml`). No hace falta compilar en su equipo.

**Pasos**
1. Actualice la versión en tres lugares, con el mismo número: `desktop/package.json` (campo `version`), `FELWorker/FELWorker.csproj` (etiqueta `<Version>`) y la entrada nueva al inicio de `RELEASE_NOTES.md`.
2. Haga el merge de `dev` a `master` (PR).
3. En `master`, cree la etiqueta y súbala:
   ```bash
   git tag v3.0.0
   git push origin v3.0.0
   ```
4. El pipeline verifica que la etiqueta, `desktop/package.json` y `FELWorker.csproj` tengan la misma versión. Si no coinciden, se detiene con un error y no publica nada.
5. Si todo está bien, crea la release **v3.0.0** en GitHub con estos archivos:

| Archivo | Para quién |
|---|---|
| `FEL.Guatemala-Setup-3.0.0-x64.exe` | Cliente en Windows |
| `FEL.Guatemala-3.0.0.AppImage` | Cliente en Linux |
| `FELWorker-3.0.0-win-x64.zip` | Servidor en Windows |
| `FELWorker-3.0.0-linux-x64.zip` | Servidor en Linux |

Las notas de la release salen de la sección de esa versión en `RELEASE_NOTES.md`.

**Para entregar al cliente:** descargue desde la release solo lo que corresponda al cliente (el instalador o el paquete del servidor) y envíeselo. No envíe el código ni la carpeta del repositorio.

**Revisión antes de entregar:** el pipeline no firma los instaladores. Windows mostrará el aviso de SmartScreen descrito en B.2.

**Para probar el pipeline sin publicar:** ejecute el workflow a mano desde GitHub (Actions → Release → Run workflow), con la versión a empaquetar. Sube los archivos como artefactos y no crea la release.
