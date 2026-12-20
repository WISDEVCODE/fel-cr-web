import type { ReactNode } from 'react'
import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

// Etiqueta e icono pequeños, cifra dominante y contexto secundario.
// El color comunica el estado; la flecha distingue los indicadores navegables.

const DETALLE = {
  neutro: 'text-muted-foreground',
  exito: 'text-emerald-700 dark:text-emerald-400',
  peligro: 'text-destructive',
  aviso: 'text-amber-700 dark:text-amber-400',
} as const

export function KpiCard({
  etiqueta,
  valor,
  detalle,
  tono = 'neutro',
  to,
  icono: Icono,
}: {
  etiqueta: string
  valor: ReactNode
  detalle?: ReactNode
  tono?: keyof typeof DETALLE
  to?: string
  icono?: LucideIcon
}) {
  const cuerpo = (
    <>
      <div className="kpi-label-row flex items-center justify-between gap-2">
        <p className="kpi-label flex items-center gap-2 text-xs font-medium text-muted-foreground">{Icono && <Icono aria-hidden className={cn('size-4', DETALLE[tono])} strokeWidth={1.7} />}{etiqueta}</p>
        {to && <ArrowUpRight aria-hidden className="kpi-arrow size-3.5 text-muted-foreground/70 transition-colors group-hover:text-brand" />}
      </div>
      <p className="kpi-value font-heading my-1 text-[32px] leading-tight font-semibold tracking-tight tabular-nums">{valor}</p>
      {detalle && <p className="kpi-detail text-[11px] leading-relaxed text-muted-foreground">{detalle}</p>}
    </>
  )
  const clases = cn(
    'kpi-card group relative flex min-w-0 flex-col gap-1.5 overflow-hidden rounded-xl border bg-card p-5',
  )
  if (!to) return <div className={clases}>{cuerpo}</div>
  return (
    <Link
      to={to}
      className={cn(
        clases,
        'outline-none transition-colors hover:bg-accent/60 focus-visible:ring-3 focus-visible:ring-ring/50',
      )}
    >
      {cuerpo}
    </Link>
  )
}
