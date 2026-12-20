import type { Metodo, RespuestaLogin, RespuestaError } from '@shared/contrato'
import { llamarApi, type RespuestaHttp } from './api'
import { rutaPermitida } from './rutas'

export interface EstadoSesion {
  usuario: string
  rol: string
  permisos: string[]
  debeCambiarClave: boolean
}

export type ResultadoLogin = { ok: true; sesion: EstadoSesion } | { ok: false; error: RespuestaError }
export type ResultadoApi = { ok: true; respuesta: RespuestaHttp } | { ok: false; error: RespuestaError }

/**
 * Sesion del proceso principal. El token vive solo aqui: el renderer nunca lo recibe.
 * Cerrar la aplicacion cierra la sesion (no se guarda en disco).
 */
export class Sesion {
  private token: string | undefined
  private expira: Date | undefined
  private estado: EstadoSesion | undefined

  constructor(private readonly servidor: () => string, private readonly fetchImpl: typeof fetch = fetch, private readonly ahora: () => Date = () => new Date()) {}

  estadoPublico(): EstadoSesion | undefined {
    if (this.token && this.expira && this.expira <= this.ahora()) this.cerrar()
    return this.estado
  }

  async login(usuario: string, clave: string): Promise<ResultadoLogin> {
    if (usuario.trim().length === 0 || clave.length === 0) {
      return { ok: false, error: { codigo: 'validacion', mensaje: 'Escriba el usuario y la clave.' } }
    }
    const r = await this.llamar('POST', '/auth/login', { usuario: usuario.trim(), clave }, false)
    if (r.status !== 200) return { ok: false, error: this.errorDe(r) }
    const datos = r.datos as RespuestaLogin
    this.token = datos.token
    this.expira = new Date(datos.expira)
    this.estado = { usuario: datos.usuario, rol: datos.rol, permisos: datos.permisos, debeCambiarClave: datos.debeCambiarClave }
    return { ok: true, sesion: this.estado }
  }

  cerrar(): void {
    this.token = undefined
    this.expira = undefined
    this.estado = undefined
  }

  /** Llamada desde el renderer: la ruta y el permiso se comprueban aqui antes de salir a la red. */
  async api(metodo: Metodo, ruta: string, cuerpo: unknown): Promise<ResultadoApi> {
    const sesion = this.estadoPublico()
    if (!this.token || !sesion) {
      return { ok: false, error: { codigo: 'sin_sesion', mensaje: 'Inicie sesión para continuar.' } }
    }
    const permitida = rutaPermitida(metodo, ruta)
    if (!permitida) {
      return { ok: false, error: { codigo: 'ruta_no_permitida', mensaje: 'Esa operación no está disponible en esta aplicación.' } }
    }
    if (permitida.permiso && !sesion.permisos.includes(permitida.permiso)) {
      return { ok: false, error: { codigo: 'sin_permiso', mensaje: 'Su rol no tiene permiso para está acción.' } }
    }
    const respuesta = await this.llamar(metodo, ruta, cuerpo, true)
    if (respuesta.status === 401) this.cerrar()
    // Tras cambiar la clave inicial, la sesion deja de estar obligada a cambiarla
    if (metodo === 'POST' && ruta === '/auth/cambiar-clave' && respuesta.status === 204 && this.estado) {
      this.estado = { ...this.estado, debeCambiarClave: false }
    }
    return { ok: true, respuesta }
  }

  private llamar(metodo: Metodo, ruta: string, cuerpo: unknown, conToken: boolean): Promise<RespuestaHttp> {
    let base: string
    try {
      base = this.servidor()
    } catch {
      return Promise.resolve({ status: 0, datos: { codigo: 'servidor', mensaje: 'Configure la dirección del servidor.' } })
    }
    return llamarApi(base, metodo, ruta, cuerpo, conToken ? this.token : undefined, this.fetchImpl).catch(
      (): RespuestaHttp => ({ status: 0, datos: { codigo: 'red', mensaje: 'No se pudo conectar con el servidor.' } }),
    )
  }

  private errorDe(r: RespuestaHttp): RespuestaError {
    const d = r.datos as Partial<RespuestaError> | null
    if (d && typeof d.mensaje === 'string') return { codigo: d.codigo ?? 'error', mensaje: d.mensaje }
    return { codigo: 'error', mensaje: `El servidor respondió ${r.status}.` }
  }
}
