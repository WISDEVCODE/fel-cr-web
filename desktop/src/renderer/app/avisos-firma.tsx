import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { PERMISOS, type Transaccion } from '@shared/contrato'
import { pedir } from '../api'

/** Intervalo con el que el monitor revisa los documentos mientras la aplicación está abierta. */
export const INTERVALO_MONITOR_MS = 5_000

/** Trae los documentos; la pantalla de documentos y el monitor comparten esta consulta. */
export async function consultarDocumentos(): Promise<Transaccion[]> {
  const r = await pedir<Transaccion[]>('GET', '/transactions')
  if (!r.ok) throw new Error(r.error.mensaje)
  return r.datos
}

const etiquetaDocumento = (t: Transaccion) => `${t.serie ?? ''}-${t.numero ?? ''}`

/**
 * Monitor de firma: mientras la sesión puede ver documentos, revisa cada pocos segundos y avisa
 * con un toast cuando un documento pasa a ACEPTADO o RECHAZADO. Solo avisa cambios que ocurren
 * con la aplicación abierta: lo que ya estaba firmado al entrar no genera aviso.
 */
export function useMonitorDeFirma(puedeVer: boolean) {
  const anterior = useRef<Map<string, string> | null>(null)

  const consulta = useQuery({
    queryKey: ['transacciones'],
    queryFn: consultarDocumentos,
    enabled: puedeVer,
    refetchInterval: INTERVALO_MONITOR_MS,
  })

  useEffect(() => {
    const datos = consulta.data
    if (!datos) return
    const previo = anterior.current
    if (previo) {
      for (const t of datos) {
        const antes = previo.get(t.id)
        if (antes === undefined || antes === t.estatus) continue
        if (t.estatus === 'ACEPTADO') {
          toast.success('Documento firmado', { description: `${etiquetaDocumento(t)} · ${t.certificador ?? ''}`.trim() })
        } else if (t.estatus === 'RECHAZADO') {
          toast.error('Documento rechazado', { description: `${etiquetaDocumento(t)}: ${t.motivo ?? 'sin motivo'}` })
        }
      }
    }
    anterior.current = new Map(datos.map((t) => [t.id, t.estatus]))
  }, [consulta.data])
}

export const PUEDE_VER_DOCUMENTOS = PERMISOS.monitor
