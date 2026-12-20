import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import type { FieldError as RhfFieldError } from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { cn } from '@/lib/utils'

export const idAyuda = (id: string) => `${id}-ayuda`
export const idError = (id: string) => `${id}-error`

/** El `aria-describedby` del control de un `Campo`: su error si lo hay (qué corregir) y, si no, su ayuda. */
export function describedBy(id: string, o: { error?: unknown; descripcion?: ReactNode }): string | undefined {
  return o.error ? idError(id) : o.descripcion ? idAyuda(id) : undefined
}

/** Etiqueta visible, control, ayuda y error junto al campo (referencia §6). */
export function Campo({
  id,
  etiqueta,
  error,
  descripcion,
  children,
  className,
}: {
  id: string
  etiqueta: ReactNode
  error?: RhfFieldError | { message?: string }
  descripcion?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <Field data-invalid={error ? true : undefined} className={cn('gap-1.5', className)}>
      <FieldLabel htmlFor={id} className="text-[13px] font-medium">{etiqueta}</FieldLabel>
      {children}
      {descripcion && !error && <FieldDescription id={idAyuda(id)} className="text-xs">{descripcion}</FieldDescription>}
      {error?.message && <FieldError id={idError(id)} className="flex items-start gap-1.5 text-xs leading-relaxed"><CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />{error.message}</FieldError>}
    </Field>
  )
}
