import { app, BrowserWindow, dialog, ipcMain, session, shell } from 'electron'
import { unlink, writeFile } from 'node:fs/promises'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import type { Metodo } from '@shared/contrato'
import { servidorValido } from './api'
import { Sesion } from './sesion'

const SERVIDOR_POR_DEFECTO = 'http://127.0.0.1:5180'
const METODOS: readonly Metodo[] = ['GET', 'POST', 'PUT', 'DELETE']

// Solo la direccion del servidor se guarda en disco. No hay token, clave ni datos de sesion.
function archivoServidor(): string {
  return join(app.getPath('userData'), 'servidor.json')
}

function leerServidor(): string {
  try {
    const url = JSON.parse(readFileSync(archivoServidor(), 'utf8')).url as string
    return servidorValido(url) ? url : SERVIDOR_POR_DEFECTO
  } catch {
    return SERVIDOR_POR_DEFECTO
  }
}

function guardarServidor(url: string): void {
  mkdirSync(app.getPath('userData'), { recursive: true })
  writeFileSync(archivoServidor(), JSON.stringify({ url }))
}

let servidorActual = SERVIDOR_POR_DEFECTO
const sesion = new Sesion(() => servidorActual)

function esTexto(v: unknown): v is string {
  return typeof v === 'string'
}

function registrarIpc(): void {
  ipcMain.handle('fel:version', () => app.getVersion())

  // PDF: el archivo se guarda o se imprime desde el proceso principal; el renderer solo manda los bytes en base64
  ipcMain.handle('fel:pdf:guardar', async (_e, base64: unknown, nombre: unknown) => {
    if (!esTexto(base64) || !esTexto(nombre)) return { ok: false, mensaje: 'Datos no validos.' }
    const destino = await dialog.showSaveDialog({
      defaultPath: `${nombre.replace(/[^\w.-]/g, '_')}.pdf`,
      filters: [{ name: 'PDF', extensions: ['pdf'] }],
    })
    if (destino.canceled || !destino.filePath) return { ok: false, cancelado: true }
    await writeFile(destino.filePath, Buffer.from(base64, 'base64'))
    return { ok: true }
  })

  ipcMain.handle('fel:pdf:imprimir', async (_e, base64: unknown) => {
    if (!esTexto(base64)) return { ok: false, mensaje: 'Datos no validos.' }
    const ruta = join(app.getPath('temp'), `fel-impresion-${Date.now()}.pdf`)
    await writeFile(ruta, Buffer.from(base64, 'base64'))
    const ventana = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true } })
    try {
      await ventana.loadFile(ruta)
      await new Promise<void>((resolver, rechazar) => {
        ventana.webContents.print({ silent: false }, (ok, motivo) => (ok ? resolver() : rechazar(new Error(motivo))))
      })
      return { ok: true }
    } catch (error) {
      return { ok: false, mensaje: error instanceof Error ? error.message : 'No se pudo imprimir.' }
    } finally {
      ventana.close()
      await unlink(ruta).catch(() => undefined)
    }
  })
  ipcMain.handle('fel:servidor:obtener', () => servidorActual)

  ipcMain.handle('fel:servidor:guardar', (_e, url: unknown) => {
    if (!esTexto(url) || !servidorValido(url)) {
      return { ok: false, mensaje: 'La dirección debe ser https://... o http://127.0.0.1:puerto.' }
    }
    guardarServidor(url)
    servidorActual = url
    sesion.cerrar()
    return { ok: true }
  })

  ipcMain.handle('fel:login', (_e, usuario: unknown, clave: unknown) => {
    if (!esTexto(usuario) || !esTexto(clave)) return { ok: false, error: { codigo: 'validacion', mensaje: 'Datos no válidos.' } }
    return sesion.login(usuario, clave)
  })

  ipcMain.handle('fel:logout', () => {
    sesion.cerrar()
    return { ok: true }
  })

  ipcMain.handle('fel:sesion', () => sesion.estadoPublico() ?? null)

  ipcMain.handle('fel:api', (_e, metodo: unknown, ruta: unknown, cuerpo: unknown) => {
    if (typeof metodo !== 'string' || !METODOS.includes(metodo as Metodo) || !esTexto(ruta)) {
      return { ok: false, error: { codigo: 'validacion', mensaje: 'Solicitud no válida.' } }
    }
    return sesion.api(metodo as Metodo, ruta, cuerpo)
  })
}

function crearVentana(): void {
  const ventana = new BrowserWindow({
    title: 'FEL Costa Rica',
    width: 1200,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  })

  ventana.once('ready-to-show', () => ventana.show())
  // La ventana no navega fuera de la aplicacion ni abre ventanas nuevas
  ventana.webContents.on('will-navigate', (e) => e.preventDefault())
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })

  const urlDev = process.env['ELECTRON_RENDERER_URL']
  if (urlDev) void ventana.loadURL(urlDev)
  else void ventana.loadFile(join(import.meta.dirname, '../renderer/index.html'))
}

app.whenReady().then(() => {
  servidorActual = leerServidor()
  // El renderer no sale a la red: solo carga archivos de la aplicacion (y el servidor de desarrollo, si lo hay)
  const dev = process.env['ELECTRON_RENDERER_URL']
  session.defaultSession.webRequest.onBeforeRequest((detalle, callback) => {
    const u = new URL(detalle.url)
    const permitido = u.protocol === 'file:' || u.protocol === 'devtools:' || (dev !== undefined && u.host === new URL(dev).host)
    callback({ cancel: !permitido })
  })
  registrarIpc()
  crearVentana()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) crearVentana()
  })
})

app.on('window-all-closed', () => {
  sesion.cerrar()
  app.quit()
})
