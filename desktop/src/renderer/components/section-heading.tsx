import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function SectionHeading({ titulo, descripcion, icono: Icono, acciones, id, className }: {
  titulo: string
  descripcion?: ReactNode
  icono?: LucideIcon
  acciones?: ReactNode
  id?: string
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <div className="flex min-w-0 items-start gap-2.5">
        {Icono && <Icono aria-hidden strokeWidth={1.7} className="mt-0.5 size-[18px] shrink-0 text-brand" />}
        <div className="min-w-0 space-y-1">
          <h2 id={id} className="text-[17px] leading-6 font-semibold tracking-tight">{titulo}</h2>
          {descripcion && <div className="text-xs leading-relaxed text-muted-foreground">{descripcion}</div>}
        </div>
      </div>
      {acciones && <div className="flex shrink-0 items-center gap-2">{acciones}</div>}
    </div>
  )
}
