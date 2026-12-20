import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function IconTile({ icono: Icono, tono = 'marca', size = 'md', className }: {
  icono: LucideIcon
  tono?: 'marca' | 'neutro' | 'peligro' | 'exito' | 'aviso'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  return (
    <span aria-hidden className={cn(
      'icon-tile inline-flex shrink-0 items-center justify-center rounded-lg border',
      size === 'sm' ? 'size-8 [&_svg]:size-4' : size === 'lg' ? 'size-12 [&_svg]:size-6' : 'size-10 [&_svg]:size-5',
      {
        marca: 'border-brand/20 bg-brand/8 text-brand',
        neutro: 'border-border bg-muted/40 text-muted-foreground',
        peligro: 'border-destructive/20 bg-destructive/8 text-destructive',
        exito: 'border-create/20 bg-create/8 text-create',
        aviso: 'border-amber-600/25 bg-amber-500/8 text-amber-700 dark:text-amber-400',
      }[tono], className,
    )}>
      <Icono strokeWidth={1.65} />
    </span>
  )
}
