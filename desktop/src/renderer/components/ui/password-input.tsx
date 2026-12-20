import { Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { Button } from './button'
import { Input } from './input'

export function PasswordInput({ className, disabled, ...props }: ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="grid min-w-0 grid-cols-1 items-center">
      {/* La misma fuente y altura de línea al alternar; Input y sus consumidores conservan sus alturas. */}
      <Input {...props} disabled={disabled} type={visible ? 'text' : 'password'} className={cn(className, 'col-start-1 row-start-1 font-sans text-base leading-5 md:text-sm pr-12')} />
      {/* La celda del campo centra el ojo sin depender de la línea base ni de traslaciones; la ayuda queda fuera. */}
      <Button type="button" variant="ghost" size="icon" disabled={disabled} className="col-start-1 row-start-1 mr-1.5 justify-self-end text-muted-foreground"
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={visible} onClick={() => setVisible((v) => !v)}>
        {visible ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
      </Button>
    </div>
  )
}
