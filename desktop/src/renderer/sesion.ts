import { createContext, useContext } from 'react'

export interface SesionActual {
  usuario: string
  rol: string
  permisos: string[]
  debeCambiarClave: boolean
}

export interface ValorSesion {
  sesion: SesionActual | null | undefined
  setSesion: (s: SesionActual | null) => void
}

export const SesionContexto = createContext<ValorSesion>({ sesion: null, setSesion: () => undefined })

export function useSesion(): ValorSesion {
  return useContext(SesionContexto)
}

export function tiene(sesion: SesionActual | null | undefined, permiso: string): boolean {
  return sesion?.permisos.includes(permiso) ?? false
}
