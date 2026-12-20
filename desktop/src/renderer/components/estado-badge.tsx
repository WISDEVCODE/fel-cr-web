import {
  Archive,
  Ban,
  CircleCheck,
  CircleX,
  Clock,
  LoaderCircle,
  PauseCircle,
  type LucideIcon,
} from 'lucide-react'
import { ESTADO_DOCUMENTO_ETIQUETA, type EstadoDocumento } from '@/domain/comunes'
import { cn } from '@/lib/utils'

// Pastillas de estado (referencia visual §3): borde, fondo al 10 %, texto del mismo tono, icono de
// 14 px y siempre la palabra. El color nunca es la única señal; los iconos además difieren en silueta,
// no solo en tono. «Apagado» (descartado, anulada) es un borde discontinuo sin fondo, con el mismo texto
// atenuado medido que «neutro» (≥ 4.5:1): se distingue por la forma, no bajando el contraste.

const PASTILLA =
  'inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs font-medium whitespace-nowrap'

export const TONO = {
  exito: 'border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  neutro: 'border-border bg-muted/40 text-muted-foreground',
  peligro: 'border-destructive/30 bg-destructive/10 text-destructive',
  aviso: 'border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  apagado: 'border-dashed border-border bg-transparent text-muted-foreground',
} as const
export type Tono = keyof typeof TONO

function Pastilla({ tono, icono: Icono, children, className, cargando = false }: {
  tono: Tono
  icono?: LucideIcon
  children: React.ReactNode
  className?: string
  cargando?: boolean
}) {
  return (
    <span data-tono={tono} className={cn(PASTILLA, TONO[tono], className)}>
      {Icono && <Icono aria-hidden className={cn('size-3.5', cargando && 'ui-spinner')} />}
      {children}
    </span>
  )
}

/**
 * Los siete estados de Signa: pendiente y procesando neutros, enviado aviso (el certificador lo recibió y la respuesta definitiva llega
 * después), aceptado éxito, rechazado peligro, descartado y anulada apagados.
 */
const DOCUMENTO: Record<EstadoDocumento, { tono: Tono; icono: LucideIcon }> = {
  PENDIENTE: { tono: 'neutro', icono: Clock },
  'EN-PROCESO': { tono: 'neutro', icono: LoaderCircle },
  ACEPTADO: { tono: 'exito', icono: CircleCheck },
  RECHAZADO: { tono: 'peligro', icono: CircleX },
  DESCARTADO: { tono: 'apagado', icono: Archive },
  ANULADA: { tono: 'apagado', icono: Ban },
}

export function EstadoDocumentoBadge({ estado, className }: { estado: EstadoDocumento; className?: string }) {
  const { tono, icono } = DOCUMENTO[estado]
  return (
    <Pastilla tono={tono} icono={icono} className={className} cargando={estado === 'EN-PROCESO'}>
      {ESTADO_DOCUMENTO_ETIQUETA[estado]}
    </Pastilla>
  )
}

export function EstadoUsuarioBadge({ estado }: { estado: 'activo' | 'inactivo' }) {
  return estado === 'activo' ? (
    <Pastilla tono="exito" icono={CircleCheck}>Activo</Pastilla>
  ) : (
    <Pastilla tono="peligro" icono={PauseCircle}>Inactivo</Pastilla>
  )
}

export function Pildora({ tono = 'neutro', children, className }: { tono?: Tono; children: React.ReactNode; className?: string }) {
  return <Pastilla tono={tono} className={className}>{children}</Pastilla>
}
