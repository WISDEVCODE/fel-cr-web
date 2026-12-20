import { Badge } from '@/components/ui/badge'

/** Activo o inactivo, con texto e icono además del color (no solo el tono). */
export function EstadoActivo({ activo }: { activo: boolean }) {
  return (
    <Badge variant={activo ? 'secondary' : 'outline'} className={activo ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}>
      {activo ? '● Activo' : '○ Inactivo'}
    </Badge>
  )
}
