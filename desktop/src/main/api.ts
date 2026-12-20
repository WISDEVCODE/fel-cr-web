import type { Metodo } from '@shared/contrato'

export interface RespuestaHttp {
  status: number
  datos: unknown
}

const TIEMPO_MAXIMO_MS = 15_000

/**
 * Llama a la API de FELWorker desde el proceso principal (el renderer nunca hace HTTP).
 * Solo acepta el servidor loopback en http, o https (la huella fijada llega con el modo red).
 */
export async function llamarApi(
  base: string,
  metodo: Metodo,
  ruta: string,
  cuerpo: unknown,
  token: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<RespuestaHttp> {
  const cabeceras: Record<string, string> = { Accept: 'application/json' }
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json'
  if (token) cabeceras.Authorization = `Bearer ${token}`

  const respuesta = await fetchImpl(new URL(ruta, base), {
    method: metodo,
    headers: cabeceras,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    redirect: 'error',
    signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
  })

  const texto = await respuesta.text()
  let datos: unknown = null
  if (texto.length > 0) {
    try {
      datos = JSON.parse(texto)
    } catch {
      datos = { codigo: 'respuesta_invalida', mensaje: 'La API respondió algo que no es JSON.' }
    }
  }
  return { status: respuesta.status, datos }
}

/** Solo loopback en http; cualquier otro servidor debe usar https. */
export function servidorValido(url: string): boolean {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return false
  }
  if (u.protocol === 'https:') return true
  return u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost')
}
