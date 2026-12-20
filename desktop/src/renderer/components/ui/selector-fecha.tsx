import { format, isSameDay, isSameYear, startOfMonth, subDays, subMonths, endOfMonth } from 'date-fns'
import { es } from 'react-day-picker/locale'
import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { fechaCivilDe } from '@/lib/format'
import { useIsMobile } from '@/lib/use-mobile'
import { cn } from '@/lib/utils'

// Date picker de shadcn (Popover + Calendar) para rangos de FECHAS CIVILES. Los valores
// entran y salen como texto AAAA-MM-DD, que es como viven los filtros en la URL; "hoy"
// es el día en El Salvador (`fechaCivilDe`). Dentro del calendario cada día es un Date
// LOCAL de medianoche (lo que pide react-day-picker) que se crea y se vuelve a escribir
// con los mismos componentes locales (`aFecha`/`aTexto`): ida y vuelta exacta en
// cualquier zona de la PC, sin pasar nunca por UTC.

const aTexto = (d: Date) => format(d, 'yyyy-MM-dd')
const aFecha = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
/** Lee una fecha de la URL; si no es un AAAA-MM-DD real (enlace viejo o
 *  editado a mano), la trata como vacía en vez de romper la pantalla. */
const leerFecha = (s: string | null) => {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  const f = aFecha(s)
  return aTexto(f) === s ? f : null
}

function textoRango(desde: Date | null, hasta: Date | null) {
  const corto = (d: Date) => format(d, 'd MMM', { locale: es })
  const largo = (d: Date) => format(d, 'd MMM yyyy', { locale: es })
  if (desde && hasta) {
    if (isSameDay(desde, hasta)) return largo(desde)
    return isSameYear(desde, hasta) ? `${corto(desde)} – ${largo(hasta)}` : `${largo(desde)} – ${largo(hasta)}`
  }
  if (desde) return `Desde ${largo(desde)}`
  if (hasta) return `Hasta ${largo(hasta)}`
  return 'Cualquier fecha'
}

export function SelectorRangoFechas({
  id,
  etiqueta,
  desde,
  hasta,
  onCambio,
  hoy = new Date(),
  className,
  'aria-invalid': invalido,
  'aria-describedby': descrito,
}: {
  id?: string
  etiqueta: string
  desde: string | null
  hasta: string | null
  onCambio: (desde: string | null, hasta: string | null) => void
  /** Para pruebas; por omisión, ahora. */
  hoy?: Date
  className?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}) {
  const [abierto, setAbierto] = useState(false)
  const esMovil = useIsMobile()
  const d = leerFecha(desde)
  const h = leerFecha(hasta)
  const base = aFecha(fechaCivilDe(hoy))
  const meses = esMovil ? 1 : 2
  const texto = textoRango(d, h)

  const atajos: { etiqueta: string; rango: [Date, Date] }[] = [
    { etiqueta: 'Hoy', rango: [base, base] },
    { etiqueta: 'Ayer', rango: [subDays(base, 1), subDays(base, 1)] },
    { etiqueta: 'Últimos 7 días', rango: [subDays(base, 6), base] },
    { etiqueta: 'Últimos 30 días', rango: [subDays(base, 29), base] },
    { etiqueta: 'Este mes', rango: [startOfMonth(base), base] },
    { etiqueta: 'Mes anterior', rango: [startOfMonth(subMonths(base, 1)), endOfMonth(subMonths(base, 1))] },
  ]

  // Regla explícita con el día pulsado: sin inicio, o con un rango ya completo,
  // el clic empieza un rango nuevo; con solo el inicio, lo cierra (invirtiendo
  // si el segundo día va antes).
  const elegir = (_: DateRange | undefined, dia: Date) => {
    if (!d || h) return onCambio(aTexto(dia), null)
    const [a, b] = dia < d ? [dia, d] : [d, dia]
    onCambio(aTexto(a), aTexto(b))
  }

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            aria-label={`${etiqueta}: ${texto}`}
            aria-invalid={invalido}
            aria-describedby={descrito}
            className={cn('h-9 justify-start gap-2 px-2.5 font-normal', !d && !h && 'text-muted-foreground', className)}
          />
        }
      >
        <CalendarDays aria-hidden className="text-muted-foreground" />
        <span className="truncate">{texto}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <div className="flex flex-col sm:flex-row">
          <ul className="flex flex-wrap gap-1 border-b p-2 sm:w-36 sm:flex-col sm:flex-nowrap sm:border-r sm:border-b-0" aria-label="Atajos">
            {atajos.map((a) => (
              <li key={a.etiqueta}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start font-normal"
                  onClick={() => {
                    onCambio(aTexto(a.rango[0]), aTexto(a.rango[1]))
                    setAbierto(false)
                  }}
                >
                  {a.etiqueta}
                </Button>
              </li>
            ))}
          </ul>
          <Calendar
            mode="range"
            locale={es}
            weekStartsOn={1}
            numberOfMonths={meses}
            showOutsideDays={false}
            defaultMonth={meses === 2 ? subMonths(h ?? d ?? base, 1) : (h ?? d ?? base)}
            selected={d ? { from: d, to: h ?? undefined } : undefined}
            onSelect={elegir}
            disabled={{ after: base }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 border-t p-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onCambio(null, null)
              setAbierto(false)
            }}
          >
            Limpiar
          </Button>
          <Button size="sm" onClick={() => setAbierto(false)}>
            Listo
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
