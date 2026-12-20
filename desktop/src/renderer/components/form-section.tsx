import type { LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** A named group keeps the purpose of a form visible above its fields. */
export function FormSection({ titulo, descripcion, icono: Icono, children, className, contenidoClassName, compact = false }: {
  titulo: string
  descripcion?: ReactNode
  icono?: LucideIcon
  children: ReactNode
  className?: string
  contenidoClassName?: string
  compact?: boolean
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn('form-section min-w-0', !compact && 'overflow-hidden rounded-xl border bg-card', className)}>
      <div className={cn('flex items-start gap-2.5 border-b', compact ? 'pb-3' : 'bg-muted/20 px-4 py-3.5 sm:px-5')}>
        {Icono && <Icono aria-hidden strokeWidth={1.7} className="mt-0.5 size-4 shrink-0 text-brand" />}
        <div className="space-y-1">
          <h2 id={id} className="text-sm font-semibold tracking-tight">{titulo}</h2>
          {descripcion && <div className="text-xs leading-relaxed text-muted-foreground">{descripcion}</div>}
        </div>
      </div>
      <div className={cn('grid gap-4', compact ? 'pt-4' : 'p-4 sm:p-5', contenidoClassName)}>{children}</div>
    </section>
  )
}
