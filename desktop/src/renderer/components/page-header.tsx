import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { IconTile } from './icon-tile'
import { cn } from '@/lib/utils'

/** Título de página (h1) con descripción y acciones a la derecha en escritorio. */
export function PageHeader({
  titulo,
  descripcion,
  acciones,
  antes,
  icono,
  contexto,
  className,
}: {
  titulo: ReactNode
  descripcion?: ReactNode
  acciones?: ReactNode
  /** Algo que va encima del título, como un enlace de regreso. */
  antes?: ReactNode
  icono?: LucideIcon
  contexto?: string
  className?: string
}) {
  return (
    <div data-slot="page-header" className={cn('flex flex-col gap-4 border-b pb-5', className)}>
      {antes && <div className="page-back text-xs">{antes}</div>}
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div className="flex min-w-0 items-center gap-3.5">
          {icono && <IconTile icono={icono} size="lg" className="hidden sm:inline-flex" />}
          <div className="min-w-0 space-y-1.5">
            {contexto && <p className="text-[11px] leading-4 font-medium tracking-[0.12em] text-muted-foreground uppercase">{contexto}</p>}
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.035em] text-balance md:text-[30px]">{titulo}</h1>
            {descripcion && <div className="max-w-3xl text-[13px] leading-relaxed text-muted-foreground">{descripcion}</div>}
          </div>
        </div>
        {acciones && <div className="page-actions flex flex-wrap items-center gap-2 xl:max-w-[52%] xl:justify-end">{acciones}</div>}
      </div>
    </div>
  )
}
