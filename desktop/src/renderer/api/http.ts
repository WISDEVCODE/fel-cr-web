// Errores de la API ya en espanol (los produce el proceso principal). Tipos y ayuda para los componentes.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    mensaje: string,
  ) {
    super(mensaje)
    this.name = 'ApiError'
  }
}

export function mensajeDeError(e: unknown): string {
  if (e instanceof Error) return e.message
  if (typeof e === 'string') return e
  return 'No se pudo completar la acción.'
}
