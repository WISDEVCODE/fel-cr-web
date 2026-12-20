import { contextBridge, ipcRenderer } from 'electron'
import type { Metodo } from '@shared/contrato'

// Unica superficie que ve el renderer. Nada de Node, ni tokens, ni HTTP: cada funcion manda un mensaje al proceso principal.
const api = {
  version: (): Promise<string> => ipcRenderer.invoke('fel:version'),
  pdf: {
    guardar: (base64: string, nombre: string): Promise<{ ok: boolean; cancelado?: boolean; mensaje?: string }> => ipcRenderer.invoke('fel:pdf:guardar', base64, nombre),
    imprimir: (base64: string): Promise<{ ok: boolean; mensaje?: string }> => ipcRenderer.invoke('fel:pdf:imprimir', base64),
  },
  servidor: {
    obtener: (): Promise<string> => ipcRenderer.invoke('fel:servidor:obtener'),
    guardar: (url: string): Promise<{ ok: boolean; mensaje?: string }> => ipcRenderer.invoke('fel:servidor:guardar', url),
  },
  login: (usuario: string, clave: string) => ipcRenderer.invoke('fel:login', usuario, clave),
  logout: () => ipcRenderer.invoke('fel:logout'),
  sesion: () => ipcRenderer.invoke('fel:sesion'),
  api: (metodo: Metodo, ruta: string, cuerpo?: unknown) => ipcRenderer.invoke('fel:api', metodo, ruta, cuerpo),
}

contextBridge.exposeInMainWorld('fel', api)

export type PuenteFel = typeof api
