import { useRef, type ReactNode } from 'react'
import { CircleAlert, RefreshCw, type LucideIcon } from 'lucide-react'
import { IconTile } from './icon-tile'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'

// Confirmación con Dialog, nunca window.confirm. Cancelar a la izquierda y la
// acción a la derecha; si la acción es destructiva, el foco empieza en
// Cancelar para que Enter no destruya nada por accidente.
export function ConfirmDialog({
  abierto,
  onAbiertoChange,
  titulo,
  descripcion,
  confirmar,
  variante,
  pendiente = false,
  confirmarDeshabilitado = false,
  onConfirmar,
  children,
  icono,
}: {
  abierto: boolean
  onAbiertoChange: (abierto: boolean) => void
  titulo: string
  descripcion: ReactNode
  confirmar: string
  variante: 'destructive' | 'edit' | 'create'
  pendiente?: boolean
  /** La acción no se puede lanzar ahora (p. ej. la lectura de la que depende falló); «Cancelar» sigue disponible. */
  confirmarDeshabilitado?: boolean
  onConfirmar: () => void
  children?: ReactNode
  icono?: LucideIcon
}) {
  const cancelar = useRef<HTMLButtonElement>(null)
  return (
    <Dialog open={abierto} onOpenChange={onAbiertoChange}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
        initialFocus={variante === 'destructive' ? cancelar : undefined}
      >
        <DialogHeader className="pr-8">
          <IconTile icono={icono ?? (variante === 'destructive' ? CircleAlert : RefreshCw)} tono={variante === 'destructive' ? 'peligro' : 'marca'} className="mb-2" />
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descripcion}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button ref={cancelar} variant="ghost" onClick={() => onAbiertoChange(false)} disabled={pendiente}>
            Cancelar
          </Button>
          <Button variant={variante} onClick={onConfirmar} disabled={pendiente || confirmarDeshabilitado}>
            {pendiente && <Spinner />}
            {confirmar}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
