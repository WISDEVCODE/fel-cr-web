// Forma de los datos que intercambian la API de FELWorker y el cliente. Solo tipos: no hay logica aqui.

export type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE'

export interface RespuestaError {
  codigo: string
  mensaje: string
}

export interface RespuestaLogin {
  token: string
  expira: string
  usuario: string
  rol: string
  permisos: string[]
  debeCambiarClave: boolean
}

export interface Transaccion {
  id: string
  empresa: string | null
  sucursal: string | null
  tipoDocumento: string | null
  serie: string | null
  numero: string | null
  uuid: string | null
  estatus: string
  motivo: string | null
  certificador: string | null
}

export interface Usuario {
  id: number
  idRole: number
  nombreRol: string | null
  userName: string
  nombre: string
  apellido: string
  estado: boolean
}

export interface Rol {
  id: number
  nombre: string
  estado: boolean
  puedeAnular: boolean
  puedeDescartar: boolean
  puedeConsultar: boolean
  puedeConsultarClientes: boolean
  puedeCrearClientes: boolean
  canAccessUsers: boolean
  canAccessRoles: boolean
  canAccessCompanies: boolean
  canAccessCertifiers: boolean
  canAccessLogs: boolean
  canAccessConfigurations: boolean
}

// Permisos que el cliente usa para mostrar o no una seccion (los mismos claims que emite la API)
export const PERMISOS = {
  monitor: 'CanAccessMonitor',
  anular: 'CanCancel',
  reprocesar: 'CanReprocess',
  usuarios: 'CanAccessUsers',
  roles: 'CanAccessRoles',
  empresas: 'CanAccessCompanies',
  certificadores: 'CanAccessCertifiers',
  consultarClientes: 'CanConsultClientes',
  crearClientes: 'CanCreateClientes',
  logs: 'CanAccessLogs',
  configuracion: 'CanAccessConfigurations',
} as const
