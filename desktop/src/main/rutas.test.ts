import { describe, expect, it } from 'vitest'
import { rutaPermitida } from './rutas'

describe('lista de rutas', () => {
  it('permite la lista de documentos con su permiso', () => {
    expect(rutaPermitida('GET', '/transactions')?.permiso).toBe('CanAccessMonitor')
    expect(rutaPermitida('GET', '/transactions/')?.permiso).toBe('CanAccessMonitor')
  })

  it('solo permite reintentar y descartar con id numerico', () => {
    expect(rutaPermitida('POST', '/transactions/12/retry')).toBeDefined()
    expect(rutaPermitida('POST', '/transactions/12/discard')).toBeDefined()
    expect(rutaPermitida('POST', '/transactions/abc/retry')).toBeUndefined()
    expect(rutaPermitida('POST', '/transactions/0/retry')).toBeUndefined()
    expect(rutaPermitida('POST', '/transactions/12/retry/extra')).toBeUndefined()
  })

  it('rechaza rutas con consulta o fuera de la lista', () => {
    expect(rutaPermitida('GET', '/transactions?estatus=RECHAZADO')).toBeUndefined()
    expect(rutaPermitida('GET', '/auth/login')).toBeUndefined()
    expect(rutaPermitida('GET', '/configuracion-secreta')).toBeUndefined()
  })

  it('permite editar empresas, sucursales y certificadores', () => {
    expect(rutaPermitida('PUT', '/companies/3')).toBeDefined()
    expect(rutaPermitida('PUT', '/branches/3')).toBeDefined()
    expect(rutaPermitida('PUT', '/certifiers/3')?.permiso).toBe('CanAccessCertifiers')
    expect(rutaPermitida('PUT', '/companies/x')).toBeUndefined()
  })

  it('no mezcla metodos: borrar un usuario no existe', () => {
    expect(rutaPermitida('DELETE', '/users/3')).toBeUndefined()
    expect(rutaPermitida('DELETE', '/roles/3')).toBeDefined()
  })

  it('el cambio de clave no pide permiso (cualquier sesion)', () => {
    expect(rutaPermitida('POST', '/auth/cambiar-clave')?.permiso).toBeUndefined()
  })
})
