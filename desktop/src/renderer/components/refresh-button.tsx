import { RefreshCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { mensajeDeError } from '@/api/http'
import { Button } from './ui/button'
import { Spinner } from './ui/spinner'

/** Una actualización por vez; el feedback permanece perceptible incluso con una respuesta inmediata. */
export function RefreshButton({ onRefresh, refreshing = false, disabled = false, label = 'Actualizar', title = 'Actualizar (F5)', className }: {
  onRefresh: () => Promise<unknown>
  refreshing?: boolean
  disabled?: boolean
  label?: string
  title?: string
  className?: string
}) {
  const [pending, setPending] = useState(false)
  const lock = useRef(false)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  const busy = pending || refreshing
  const refresh = async () => {
    if (lock.current || refreshing || disabled) return
    lock.current = true
    setPending(true)
    try {
      const [result] = await Promise.allSettled([Promise.resolve().then(onRefresh), new Promise((resolve) => setTimeout(resolve, 350))])
      if (result.status === 'rejected') throw result.reason
    } catch (error) {
      if (mounted.current) toast.error('No se pudo actualizar', { description: mensajeDeError(error) })
    } finally {
      lock.current = false
      if (mounted.current) setPending(false)
    }
  }
  return (
    <Button type="button" variant="outline" size="sm" className={className} title={title} disabled={disabled || busy} aria-busy={busy} onClick={() => void refresh()}>
      {busy ? <Spinner /> : <RefreshCw aria-hidden />}
      {busy ? 'Actualizando…' : label}
    </Button>
  )
}
