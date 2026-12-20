import { describe, expect, it } from 'vitest'
import { Sesion } from './sesion'

type Respuesta = { status: number; cuerpo: unknown }

// Servidor falso: responde segun metodo y ruta, y anota las llamadas
function servidorFalso(respuestas: Record<string, Respuesta>) {
  const llamadas: string[] = []
  const fetchImpl = (async (url: URL | string, init?: RequestInit) => {
    const ruta = new URL(String(url)).pathname
    const clave = `${init?.method ?? 'GET'} ${ruta}`
    llamadas.push(clave)
    const r = respuestas[clave] ?? { status: 404, cuerpo: { codigo: 'no_encontrado', mensaje: 'No existe.' } }
    return new Response(r.cuerpo === undefined ? null : JSON.stringify(r.cuerpo), { status: r.status })
  }) as typeof fetch
  return { fetchImpl, llamadas }
}

const loginOk = {
  token: 'secreto',
  expira: new Date(Date.now() + 3_600_000).toISOString(),
  usuario: 'ana',
  rol: 'Contador',
  permisos: ['CanAccessMonitor', 'CanReprocess'],
  debeCambiarClave: false,
}

describe('Sesion', () => {
  it('login guarda el token en el proceso principal y no lo devuelve', async () => {
    const { fetchImpl } = servidorFalso({ 'POST /auth/login': { status: 200, cuerpo: loginOk } })
    const s = new Sesion(() => 'http://127.0.0.1:5180', fetchImpl)

    const r = await s.login('ana', 'clave-larga')

    expect(r).toEqual({ ok: true, sesion: { usuario: 'ana', rol: 'Contador', permisos: loginOk.permisos, debeCambiarClave: false } })
    expect(JSON.stringify(r)).not.toContain('secreto')
  })

  it('no sale a la red sin sesion', async () => {
    const { fetchImpl, llamadas } = servidorFalso({})
    const s = new Sesion(() => 'http://127.0.0.1:5180', fetchImpl)

    const r = await s.api('GET', '/transactions', undefined)

    expect(r).toMatchObject({ ok: false, error: { codigo: 'sin_sesion' } })
    expect(llamadas).toHaveLength(0)
  })

  it('rechaza una ruta fuera de la lista sin llamar a la API', async () => {
    const { fetchImpl, llamadas } = servidorFalso({ 'POST /auth/login': { status: 200, cuerpo: loginOk } })
    const s = new Sesion(() => 'http://127.0.0.1:5180', fetchImpl)
    await s.login('ana', 'clave-larga')

    const r = await s.api('GET', '/configuracion-secreta', undefined)

    expect(r).toMatchObject({ ok: false, error: { codigo: 'ruta_no_permitida' } })
    expect(llamadas).toEqual(['POST /auth/login'])
  })

  it('exige el permiso de la ruta antes de llamar', async () => {
    const { fetchImpl, llamadas } = servidorFalso({ 'POST /auth/login': { status: 200, cuerpo: loginOk } })
    const s = new Sesion(() => 'http://127.0.0.1:5180', fetchImpl)
    await s.login('ana', 'clave-larga')

    const r = await s.api('GET', '/users/', undefined)

    expect(r).toMatchObject({ ok: false, error: { codigo: 'sin_permiso' } })
    expect(llamadas).not.toContain('GET /users/')
  })

  it('un 401 de la API cierra la sesion', async () => {
    const { fetchImpl } = servidorFalso({
      'POST /auth/login': { status: 200, cuerpo: loginOk },
      'GET /transactions': { status: 401, cuerpo: { codigo: 'no_autenticado', mensaje: 'x' } },
    })
    const s = new Sesion(() => 'http://127.0.0.1:5180', fetchImpl)
    await s.login('ana', 'clave-larga')

    await s.api('GET', '/transactions', undefined)

    expect(s.estadoPublico()).toBeUndefined()
  })

  it('tras cambiar la clave inicial la sesion deja de estar obligada', async () => {
    const { fetchImpl } = servidorFalso({
      'POST /auth/login': { status: 200, cuerpo: { ...loginOk, permisos: [], debeCambiarClave: true } },
      'POST /auth/cambiar-clave': { status: 204, cuerpo: undefined },
    })
    const s = new Sesion(() => 'http://127.0.0.1:5180', fetchImpl)
    await s.login('admin', 'admin')

    await s.api('POST', '/auth/cambiar-clave', { claveActual: 'admin', claveNueva: 'nueva-clave-1' })

    expect(s.estadoPublico()?.debeCambiarClave).toBe(false)
  })

  it('una sesion vencida se cierra sola', async () => {
    const { fetchImpl } = servidorFalso({ 'POST /auth/login': { status: 200, cuerpo: loginOk } })
    let ahora = new Date()
    const s = new Sesion(() => 'http://127.0.0.1:5180', fetchImpl, () => ahora)
    await s.login('ana', 'clave-larga')

    ahora = new Date(Date.now() + 7_200_000)

    expect(s.estadoPublico()).toBeUndefined()
  })
})
