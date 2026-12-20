import { CircleAlert, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { ApiError, mensajeDeError } from '@/api/http'
import { RefreshButton } from '@/components/refresh-button'
import { EmptyState } from '@/components/ui/empty-state'

/** Error de carga de una página: 404 dice qué no encontró; el resto, qué pasó. */
export function ErrorState({
  error,
  onReintentar,
  noEncontrado = 'No encontrado',
  accion,
  pagina = false,
}: {
  error: unknown
  onReintentar?: () => Promise<unknown>
  noEncontrado?: string
  accion?: ReactNode
  pagina?: boolean
}) {
  if (error instanceof ApiError && error.status === 404) {
    return <EmptyState nivelTitulo={pagina ? 1 : 2} icon={SearchX} title={noEncontrado} description="Puede que se haya eliminado o que el enlace esté mal." action={accion} />
  }
  return (
    <EmptyState
      nivelTitulo={pagina ? 1 : 2}
      ilustracion="conexion"
      icon={CircleAlert}
      title="No se pudo cargar"
      description={mensajeDeError(error)}
      action={
        onReintentar ? (
          <RefreshButton onRefresh={onReintentar} label="Reintentar" title="Reintentar la lectura" />
        ) : (
          accion
        )
      }
    />
  )
}
