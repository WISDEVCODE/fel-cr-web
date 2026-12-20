import { Building2, FileText, Landmark, ScrollText, Settings, Shield, ShieldCheck, UserSearch, Users, type LucideIcon } from 'lucide-react'
import { PERMISOS } from '@shared/contrato'

// La matriz de navegacion de FELCR: la unica fuente de que ve cada rol. El servidor vuelve a comprobar cada ruta;
// esto solo oculta lo que el rol no puede usar.

export interface ItemNav {
  etiqueta: string
  to: string
  icono: LucideIcon
  requiere: string[]
}

export interface GrupoNav {
  etiqueta: string
  items: ItemNav[]
}

export const NAV: readonly GrupoNav[] = [
  {
    etiqueta: 'Operación',
    items: [{ etiqueta: 'Consulta Documentos', to: '/', icono: FileText, requiere: [PERMISOS.monitor] }],
  },
  {
    etiqueta: 'Administración',
    items: [
      { etiqueta: 'Usuarios', to: '/usuarios', icono: Users, requiere: [PERMISOS.usuarios] },
      { etiqueta: 'Roles', to: '/roles', icono: Shield, requiere: [PERMISOS.roles] },
      { etiqueta: 'Empresa', to: '/empresas', icono: Building2, requiere: [PERMISOS.empresas] },
      { etiqueta: 'Sucursal', to: '/sucursales', icono: Landmark, requiere: [PERMISOS.empresas] },
      { etiqueta: 'Certificadores', to: '/certificadores', icono: ShieldCheck, requiere: [PERMISOS.certificadores] },
      { etiqueta: 'Consulta de Clientes', to: '/clientes', icono: UserSearch, requiere: [PERMISOS.consultarClientes] },
    ],
  },
  {
    etiqueta: 'Sistema',
    items: [
      { etiqueta: 'Configuracion', to: '/configuracion', icono: Settings, requiere: [PERMISOS.configuracion] },
      { etiqueta: 'Logs', to: '/logs', icono: ScrollText, requiere: [PERMISOS.logs] },
    ],
  },
]

export function cumple(permisos: readonly string[], requiere: readonly string[]): boolean {
  return requiere.every((p) => permisos.includes(p))
}

export function navPermitida(permisos: readonly string[]): GrupoNav[] {
  return NAV.map((g) => ({ ...g, items: g.items.filter((i) => cumple(permisos, i.requiere)) })).filter((g) => g.items.length > 0)
}

/** La pantalla de una ruta (`/usuarios` es Usuarios) y su grupo, o `undefined`. */
export function ubicacionDe(pathname: string): { grupo: GrupoNav; item: ItemNav } | undefined {
  for (const grupo of NAV) {
    for (const item of grupo.items) {
      const coincide = item.to === '/' ? pathname === '/' : pathname === item.to || pathname.startsWith(`${item.to}/`)
      if (coincide) return { grupo, item }
    }
  }
  return undefined
}
