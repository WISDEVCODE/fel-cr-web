import type { Metodo, RespuestaError } from '@shared/contrato'

export type Resultado<T> = { ok: true; status: number; datos: T } | { ok: false; error: RespuestaError }

interface RespuestaPuente {
  ok: boolean
  error?: RespuestaError
  respuesta?: { status: number; datos: unknown }
}

/** Pide algo a la API por el puente. Los errores llegan ya en espanol desde el proceso principal. */
export async function pedir<T>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<Resultado<T>> {
  const r = (await window.fel.api(metodo, ruta, cuerpo)) as RespuestaPuente
  if (!r.ok || !r.respuesta) {
    return { ok: false, error: r.error ?? { codigo: 'error', mensaje: 'No se pudo completar la acción.' } }
  }
  const { status, datos } = r.respuesta
  if (status >= 200 && status < 300) return { ok: true, status, datos: datos as T }
  const d = datos as Partial<RespuestaError> | null
  return { ok: false, error: { codigo: d?.codigo ?? 'error', mensaje: d?.mensaje ?? `El servidor respondio ${status}.` } }
}
