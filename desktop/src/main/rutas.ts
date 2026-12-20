import type { Metodo } from '@shared/contrato'

// Lista cerrada de lo que el renderer puede pedir a la API. Cualquier otra ruta se rechaza aqui,
// antes de salir a la red. El id va validado como numero: la API lo exige igual.
export interface Ruta {
  metodo: Metodo
  patron: RegExp
  /** Permiso que la sesion debe tener; sin el, la ruta se rechaza en el cliente (la API lo vuelve a comprobar). */
  permiso?: string
}

const ID = '[1-9]\\d{0,9}'

export const RUTAS: readonly Ruta[] = Object.freeze([
  { metodo: 'GET', patron: /^\/transactions\/?$/, permiso: 'CanAccessMonitor' },
  { metodo: 'POST', patron: new RegExp(`^/transactions/${ID}/(retry|discard)$`), permiso: 'CanReprocess' },
  { metodo: 'GET', patron: new RegExp(`^/transactions/${ID}/pdf$`), permiso: 'CanAccessMonitor' },
  { metodo: 'POST', patron: new RegExp(`^/transactions/${ID}/annul$`), permiso: 'CanCancel' },
  { metodo: 'GET', patron: /^\/users\/?$/, permiso: 'CanAccessUsers' },
  { metodo: 'POST', patron: /^\/users\/?$/, permiso: 'CanAccessUsers' },
  { metodo: 'PUT', patron: new RegExp(`^/users/${ID}$`), permiso: 'CanAccessUsers' },
  { metodo: 'POST', patron: new RegExp(`^/users/${ID}/password$`), permiso: 'CanAccessUsers' },
  { metodo: 'GET', patron: /^\/roles\/?$/, permiso: 'CanAccessRoles' },
  { metodo: 'POST', patron: /^\/roles\/?$/, permiso: 'CanAccessRoles' },
  { metodo: 'PUT', patron: new RegExp(`^/roles/${ID}$`), permiso: 'CanAccessRoles' },
  { metodo: 'DELETE', patron: new RegExp(`^/roles/${ID}$`), permiso: 'CanAccessRoles' },
  { metodo: 'GET', patron: /^\/companies$/, permiso: 'CanAccessCompanies' },
  { metodo: 'POST', patron: /^\/companies$/, permiso: 'CanAccessCompanies' },
  { metodo: 'POST', patron: /^\/branches$/, permiso: 'CanAccessCompanies' },
  { metodo: 'PUT', patron: new RegExp(`^/companies/${ID}$`), permiso: 'CanAccessCompanies' },
  { metodo: 'PUT', patron: new RegExp(`^/branches/${ID}$`), permiso: 'CanAccessCompanies' },
  { metodo: 'PUT', patron: new RegExp(`^/certifiers/${ID}$`), permiso: 'CanAccessCertifiers' },
  { metodo: 'GET', patron: /^\/branches$/, permiso: 'CanAccessCompanies' },
  { metodo: 'GET', patron: /^\/certifiers\/?$/, permiso: 'CanAccessCertifiers' },
  { metodo: 'POST', patron: /^\/clients\/lookup$/, permiso: 'CanConsultClientes' },
  { metodo: 'POST', patron: /^\/clients$/, permiso: 'CanCreateClientes' },
  { metodo: 'GET', patron: /^\/logs$/, permiso: 'CanAccessLogs' },
  { metodo: 'GET', patron: /^\/config\/?$/, permiso: 'CanAccessConfigurations' },
  { metodo: 'POST', patron: /^\/config\/prueba$/, permiso: 'CanAccessConfigurations' },
  { metodo: 'POST', patron: /^\/config\/token$/, permiso: 'CanAccessConfigurations' },
  { metodo: 'PUT', patron: /^\/config\/sql$/, permiso: 'CanAccessConfigurations' },
  { metodo: 'PUT', patron: /^\/config\/aplicativo$/, permiso: 'CanAccessConfigurations' },
  { metodo: 'GET', patron: /^\/health$/ },
  // Cambio de clave: cualquier sesion (tambien la de clave inicial)
  { metodo: 'POST', patron: /^\/auth\/cambiar-clave$/ },
])

/** La ruta de la lista para este metodo, o undefined si no esta permitida. */
export function rutaPermitida(metodo: string, ruta: string): Ruta | undefined {
  return RUTAS.find((r) => r.metodo === metodo && r.patron.test(ruta))
}
