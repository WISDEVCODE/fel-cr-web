import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const ICONOS = { info: Info, exito: CircleCheck, aviso: TriangleAlert, peligro: CircleAlert }

export function Notice({ titulo, children, tono = 'info', icono, accion, className, role = 'note', nombre }: {
  titulo?: string
  children: ReactNode
  tono?: keyof typeof ICONOS
  icono?: LucideIcon
  accion?: ReactNode
  className?: string
  role?: 'note' | 'status' | 'alert'
  /** El nombre accesible de la región (B8): un aviso que se busca por su título (`role="status"` con nombre). */
  nombre?: string
}) {
  const Icono = icono ?? ICONOS[tono]
  return (
    <div role={role} aria-label={nombre} className={cn('notice flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start', {
      info: 'border-brand/20 bg-brand/5',
      exito: 'border-create/20 bg-create/5',
      aviso: 'border-amber-600/25 bg-amber-500/5',
      peligro: 'border-destructive/25 bg-destructive/5',
    }[tono], className)}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Icono aria-hidden strokeWidth={1.8} className={cn('mt-0.5 size-[18px] shrink-0', {
          info: 'text-brand', exito: 'text-create', aviso: 'text-amber-700 dark:text-amber-400', peligro: 'text-destructive',
        }[tono])} />
        <div className="min-w-0 space-y-1">
          {titulo && <p className="text-sm font-semibold">{titulo}</p>}
          <div className="text-[13px] leading-relaxed text-muted-foreground">{children}</div>
        </div>
      </div>
      {accion && <div className="shrink-0 self-start sm:self-center">{accion}</div>}
    </div>
  )
}
