import { describe, expect, it, vi } from 'vitest'
import { llamarApi, servidorValido } from './api'

describe('servidorValido', () => {
  it('acepta https y loopback en http', () => {
    expect(servidorValido('https://fel.empresa.gt:5443')).toBe(true)
    expect(servidorValido('http://127.0.0.1:5180')).toBe(true)
    expect(servidorValido('http://localhost:5180')).toBe(true)
  })

  it('rechaza http hacia otra maquina y direcciones invalidas', () => {
    expect(servidorValido('http://10.0.0.5:5180')).toBe(false)
    expect(servidorValido('ftp://127.0.0.1')).toBe(false)
    expect(servidorValido('no es una url')).toBe(false)
  })
})

describe('llamarApi', () => {
  it('manda el token, el cuerpo JSON y no sigue redirecciones', async () => {
    const fetchFalso = vi.fn(async () => new Response('{"ok":true}', { status: 200 }))
    const r = await llamarApi('http://127.0.0.1:5180', 'POST', '/users/', { a: 1 }, 'tok', fetchFalso as unknown as typeof fetch)

    expect(r).toEqual({ status: 200, datos: { ok: true } })
    const [url, init] = fetchFalso.mock.calls[0] as unknown as [URL, RequestInit]
    expect(url.toString()).toBe('http://127.0.0.1:5180/users/')
    expect(init.redirect).toBe('error')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok')
    expect(init.body).toBe('{"a":1}')
  })

  it('una respuesta que no es JSON se informa como error, no se lanza', async () => {
    const fetchFalso = async () => new Response('<html>', { status: 502 })
    const r = await llamarApi('http://127.0.0.1:5180', 'GET', '/health', undefined, undefined, fetchFalso as unknown as typeof fetch)
    expect(r.status).toBe(502)
    expect(r.datos).toMatchObject({ codigo: 'respuesta_invalida' })
  })
})
