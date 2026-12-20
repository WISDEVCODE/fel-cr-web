import type { FormEventHandler, ReactNode } from 'react'
import { ClipboardPenLine, type LucideIcon } from 'lucide-react'
import { IconTile } from '@/components/icon-tile'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { OcupadoContext } from './ocupado'

/**
 * Diálogo que envuelve un formulario: título, cuerpo con scroll y pie fijo. `ocupado` (una escritura en curso) deja el cuerpo como
 * `<fieldset disabled>` con `aria-busy` en el formulario: nada se edita mientras se envía, así que lo que viajó es lo que se ve (R18,
 * B6 C01). Los pies (Cancelar, enviar) los decide quien lo usa.
 */
export function FormDialog({
  abierto,
  onAbiertoChange,
  titulo,
  descripcion,
  children,
  pie,
  onSubmit,
  ancho = 'md',
  icono = ClipboardPenLine,
  contexto = 'Formulario',
  tono = 'marca',
  ocupado = false,
}: {
  abierto: boolean
  onAbiertoChange: (abierto: boolean) => void
  titulo: string
  descripcion?: ReactNode
  children: ReactNode
  pie: ReactNode
  onSubmit: FormEventHandler<HTMLFormElement>
  ancho?: 'md' | 'lg'
  icono?: LucideIcon
  contexto?: string
  tono?: 'marca' | 'peligro'
  ocupado?: boolean
}) {
  return (
    <Dialog open={abierto} onOpenChange={onAbiertoChange}>
      <DialogContent className={cn('max-h-[calc(100dvh-2rem)] p-0', ancho === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <form onSubmit={onSubmit} noValidate aria-busy={ocupado || undefined} className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <DialogHeader className="flex-row items-start gap-3.5 border-b bg-muted/20 p-5 pr-12 sm:p-6 sm:pr-12">
            <IconTile icono={icono} tono={tono} />
            <div className="min-w-0 space-y-1.5">
              <p className="text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">{contexto}</p>
              <DialogTitle>{titulo}</DialogTitle>
              {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
            </div>
          </DialogHeader>
          <div className="dialog-form-body min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
            <OcupadoContext value={ocupado}>
              <fieldset disabled={ocupado} className="m-0 min-w-0 border-0 p-0">
                {children}
              </fieldset>
            </OcupadoContext>
          </div>
          <DialogFooter className="mx-0 mb-0">{pie}</DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
