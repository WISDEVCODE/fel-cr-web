import { ListFilter, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { ChoiceChip } from '@/components/ui/choice-chip'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Selector } from '@/components/ui/selector'
import { SelectorRangoFechas } from '@/components/ui/selector-fecha'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { formatoFechaCivil } from '@/lib/format'
import { useIsMobile } from '@/lib/use-mobile'
import { cn } from '@/lib/utils'

// Barra de filtros de las listas, adaptada de sfh-testman/filter-bar.tsx. Los
// filtros viven en la URL (useSearchParams): un enlace a Documentos filtrados
// se puede compartir y el botón atrás del navegador los deshace.
//
//   escritorio  búsqueda, selects y rango de fechas en una fila, y Limpiar.
//   móvil       búsqueda, un botón "Filtros · n" que abre un Sheet, y una
//               pastilla por filtro activo que se quita sola.
//
// B4: un grupo de casillas (`varios`: la URL lleva la lista separada por comas;
// todas o ninguna = sin filtro), el rango por omisión que se muestra cuando la
// URL no trae fechas (`porDefecto`) y el error en línea de la búsqueda y de las
// fechas (`error`: el control queda `aria-invalid` y el texto lo describe).

export const CUALQUIERA = '__cualquiera'

export type OpcionFiltro = { id: string; nombre: string; grupo?: string }

export type CampoFiltro =
  | { tipo: 'busqueda'; clave: string; etiqueta: string; placeholder: string; error?: string }
  | {
      tipo: 'select'
      clave: string
      etiqueta: string
      /** La opción que quita el filtro: "Cualquier estado". */
      todos: string
      opciones: OpcionFiltro[]
      /** Claves que se borran al cambiar este filtro (p. ej. sucursal al cambiar empresa). */
      limpia?: string[]
      className?: string
    }
  | {
      tipo: 'fechas'
      desde: string
      hasta: string
      etiqueta: string
      /** El rango que aplica la pantalla cuando la URL no trae fechas (se muestra, no se escribe en la URL). */
      porDefecto?: { desde: string; hasta: string }
      error?: string
    }
  | { tipo: 'varios'; clave: string; etiqueta: string; opciones: OpcionFiltro[] }

function clavesDe(c: CampoFiltro) {
  return c.tipo === 'fechas' ? [c.desde, c.hasta] : [c.clave]
}

/** Los valores elegidos de un campo `varios`, en el orden de sus opciones (lo desconocido no cuenta). */
export function valoresVarios(campo: Extract<CampoFiltro, { tipo: 'varios' }>, params: URLSearchParams): string[] {
  const elegidos = new Set((params.get(campo.clave) ?? '').split(','))
  return campo.opciones.filter((o) => elegidos.has(o.id)).map((o) => o.id)
}

export function useEscribirFiltros(campos: CampoFiltro[]) {
  const [params, setParams] = useSearchParams()
  const escribir = (cambios: Record<string, string | undefined>, limpiar: string[] = []) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(cambios)) {
          if (!v || v === CUALQUIERA) next.delete(k)
          else next.set(k, v)
        }
        for (const k of limpiar) next.delete(k)
        // Cambiar un filtro vuelve a la primera página.
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }
  const limpiarTodo = () => {
    const next = new URLSearchParams(params)
    for (const k of campos.flatMap(clavesDe)) next.delete(k)
    next.delete('page')
    setParams(next, { replace: true })
  }
  return { params, escribir, limpiarTodo }
}

export function FilterBar({ campos, trailing, className }: { campos: CampoFiltro[]; trailing?: ReactNode; className?: string }) {
  const { params, escribir, limpiarTodo } = useEscribirFiltros(campos)
  const esMovil = useIsMobile()
  const [abierto, setAbierto] = useState(false)
  const busqueda = campos.find((c) => c.tipo === 'busqueda')
  const resto = campos.filter((c) => c.tipo !== 'busqueda')
  const activos = pastillasActivas(campos, params)

  const cajaBusqueda = busqueda && (
    <CajaBusqueda
      key={busqueda.clave}
      campo={busqueda}
      valor={params.get(busqueda.clave) ?? ''}
      onEnviar={(v) => escribir({ [busqueda.clave]: v.trim() || undefined })}
      className={esMovil ? undefined : 'min-w-60 flex-1'}
    />
  )

  if (esMovil) {
    const enHoja = activos.filter((a) => a.clave !== busqueda?.clave).length
    return (
      <div className={cn('filter-bar flex flex-col gap-3 rounded-xl border bg-card p-3', className)}>
        {cajaBusqueda}
        {resto.length > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="outline" className="flex-1 justify-start" aria-expanded={abierto} onClick={() => setAbierto(true)}>
              <ListFilter />
              Filtros
              {enHoja > 0 && (
                <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-medium text-background tabular-nums">
                  {enHoja}
                </span>
              )}
            </Button>
            {trailing}
          </div>
        )}
        {activos.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activos.map((a) => (
              <button
                key={a.clave}
                type="button"
                onClick={() => escribir(a.limpiar)}
                className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border border-brand/40 bg-brand/10 py-0.5 pr-1.5 pl-2.5 text-xs outline-none hover:bg-brand/20 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="truncate">
                  <span className="text-muted-foreground">{a.etiqueta} </span>
                  <span className="font-medium">{a.valor}</span>
                </span>
                <X aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="sr-only">Quitar este filtro</span>
              </button>
            ))}
            <Button variant="ghost" size="sm" onClick={limpiarTodo}>
              Limpiar todo
            </Button>
          </div>
        )}
        <Sheet open={abierto} onOpenChange={setAbierto}>
          <SheetContent side="responsive" className="gap-0">
            <SheetHeader className="border-b pt-7 pb-3 sm:pt-4">
              <SheetTitle>Filtros</SheetTitle>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
              {resto.map((c) => (
                <ControlFiltro key={clavesDe(c)[0]} campo={c} params={params} escribir={escribir} apilado />
              ))}
            </div>
            <SheetFooter className="flex-row border-t">
              <Button variant="ghost" className="flex-1" onClick={() => { limpiarTodo(); setAbierto(false) }}>
                Restablecer
              </Button>
              <Button className="flex-1" onClick={() => setAbierto(false)}>
                Ver resultados
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    )
  }

  return (
    <div className={cn('filter-bar flex flex-wrap items-start gap-3 rounded-xl border bg-card p-4', className)}>
      {cajaBusqueda}
      {resto.map((c) => (
        <ControlFiltro key={clavesDe(c)[0]} campo={c} params={params} escribir={escribir} />
      ))}
      {activos.length > 0 && (
        <Button variant="ghost" className="h-9 self-end" onClick={limpiarTodo}>
          <X />
          Limpiar
        </Button>
      )}
      {trailing && <div className="ml-auto flex items-center gap-2 self-end">{trailing}</div>}
    </div>
  )
}

function ControlFiltro({
  campo,
  params,
  escribir,
  apilado = false,
}: {
  campo: Exclude<CampoFiltro, { tipo: 'busqueda' }>
  params: URLSearchParams
  escribir: (cambios: Record<string, string | undefined>, limpiar?: string[]) => void
  apilado?: boolean
}) {
  if (campo.tipo === 'varios') {
    const elegidos = valoresVarios(campo, params)
    const cambiar = (id: string, marcado: boolean) => {
      const siguiente = campo.opciones.map((o) => o.id).filter((x) => (x === id ? marcado : elegidos.includes(x)))
      const todos = siguiente.length === 0 || siguiente.length === campo.opciones.length
      escribir({ [campo.clave]: todos ? undefined : siguiente.join(',') })
    }
    return (
      <fieldset className={cn('flex min-w-0 flex-1 basis-[34rem] flex-col gap-1', apilado && 'w-full')}>
        <legend className="mb-1 text-xs text-muted-foreground">{campo.etiqueta}</legend>
        <div className="flex flex-wrap gap-1.5">
          {campo.opciones.map((o) => (
            <ChoiceChip
              key={o.id}
              type="checkbox"
              name={`filtro-${campo.clave}`}
              value={o.id}
              checked={elegidos.includes(o.id)}
              onSelect={(marcado) => cambiar(o.id, marcado)}
              className="[&>span]:min-h-7 [&>span]:px-2.5 [&>span]:py-0.5 [&>span]:text-[13px]"
            >
              {o.nombre}
            </ChoiceChip>
          ))}
        </div>
      </fieldset>
    )
  }
  if (campo.tipo === 'select') {
    const valor = params.get(campo.clave)
    const id = `filtro-${campo.clave}`
    return (
      <div className={cn('flex flex-col gap-1', apilado ? 'w-full' : 'min-w-44', campo.className)}>
        <Label htmlFor={id} className="text-xs text-muted-foreground">
          {campo.etiqueta}
        </Label>
        <Selector
          id={id}
          aria-label={campo.etiqueta}
          className="[&_[data-slot=combobox-trigger]]:h-9"
          valor={campo.opciones.some((o) => o.id === valor) ? valor : null}
          onCambio={(v) => escribir({ [campo.clave]: v ?? undefined }, campo.limpia)}
          opciones={campo.opciones.map((o) => ({ valor: o.id, etiqueta: o.nombre, grupo: o.grupo }))}
          placeholder={campo.todos}
          etiquetaBusqueda={`Buscar ${campo.etiqueta.toLowerCase()}`}
          limpiable
        />
      </div>
    )
  }
  const enUrl = params.has(campo.desde) || params.has(campo.hasta)
  const idError = `filtro-${campo.desde}-error`
  return (
    <div className={cn('flex flex-col gap-1', apilado && 'w-full')}>
      <Label htmlFor={`filtro-${campo.desde}`} className="text-xs text-muted-foreground">
        {campo.etiqueta}
      </Label>
      <SelectorRangoFechas
        id={`filtro-${campo.desde}`}
        etiqueta={campo.etiqueta}
        desde={enUrl ? params.get(campo.desde) : (campo.porDefecto?.desde ?? null)}
        hasta={enUrl ? params.get(campo.hasta) : (campo.porDefecto?.hasta ?? null)}
        onCambio={(d, h) => escribir({ [campo.desde]: d ?? undefined, [campo.hasta]: h ?? undefined })}
        className={apilado ? 'w-full' : 'min-w-52'}
        aria-invalid={campo.error ? true : undefined}
        aria-describedby={campo.error ? idError : undefined}
      />
      {campo.error && <MensajeError id={idError}>{campo.error}</MensajeError>}
    </div>
  )
}

/** El error en línea de un filtro: qué está mal y cómo corregirlo. */
function MensajeError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="max-w-sm text-xs leading-snug text-destructive">
      {children}
    </p>
  )
}

function CajaBusqueda({
  campo,
  valor,
  onEnviar,
  className,
}: {
  campo: Extract<CampoFiltro, { tipo: 'busqueda' }>
  valor: string
  onEnviar: (valor: string) => void
  className?: string
}) {
  const idError = `filtro-${campo.clave}-error`
  return (
    <form
      role="search"
      className={cn('flex flex-col gap-1', className)}
      onSubmit={(e) => {
        e.preventDefault()
        onEnviar(String(new FormData(e.currentTarget).get(campo.clave) ?? ''))
      }}
    >
      <Label htmlFor={`filtro-${campo.clave}`} className="text-xs text-muted-foreground">
        {campo.etiqueta}
      </Label>
      <div className="relative">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      {/* No controlado y con key en el valor de la URL: atrás, adelante y
          Limpiar lo reinician sin un efecto que sincronice dos copias. */}
      <Input
        key={valor}
        name={campo.clave}
        type="search"
        defaultValue={valor}
        onBlur={(e) => {
          if (e.target.value.trim() !== valor) onEnviar(e.target.value)
        }}
        id={`filtro-${campo.clave}`}
        placeholder={campo.placeholder}
        aria-invalid={campo.error ? true : undefined}
        aria-describedby={campo.error ? idError : undefined}
        className="h-9 pl-9"
      />
      </div>
      {campo.error && <MensajeError id={idError}>{campo.error}</MensajeError>}
    </form>
  )
}

type Pastilla = { clave: string; etiqueta: string; valor: string; limpiar: Record<string, undefined> }

function pastillasActivas(campos: CampoFiltro[], params: URLSearchParams): Pastilla[] {
  const out: Pastilla[] = []
  for (const c of campos) {
    if (c.tipo === 'busqueda') {
      const v = params.get(c.clave)
      if (v) out.push({ clave: c.clave, etiqueta: 'Búsqueda', valor: v, limpiar: { [c.clave]: undefined } })
    } else if (c.tipo === 'select') {
      const v = params.get(c.clave)
      const o = c.opciones.find((x) => x.id === v)
      if (o) out.push({ clave: c.clave, etiqueta: c.etiqueta, valor: o.nombre, limpiar: { [c.clave]: undefined } })
    } else if (c.tipo === 'varios') {
      const elegidos = valoresVarios(c, params)
      if (params.has(c.clave) && elegidos.length > 0) {
        const nombres = c.opciones.filter((o) => elegidos.includes(o.id)).map((o) => o.nombre)
        out.push({ clave: c.clave, etiqueta: c.etiqueta, valor: nombres.join(', '), limpiar: { [c.clave]: undefined } })
      }
    } else {
      const d = params.get(c.desde)
      const h = params.get(c.hasta)
      if (d || h) {
        out.push({
          clave: c.desde,
          etiqueta: c.etiqueta,
          valor: d && h ? `${formatoFechaCivil(d)} a ${formatoFechaCivil(h)}` : d ? `desde ${formatoFechaCivil(d)}` : `hasta ${formatoFechaCivil(h!)}`,
          limpiar: { [c.desde]: undefined, [c.hasta]: undefined },
        })
      }
    }
  }
  return out
}

/** ¿Hay algún filtro de estos campos activo en la URL? */
export function hayFiltros(campos: CampoFiltro[], params: URLSearchParams) {
  return pastillasActivas(campos, params).length > 0
}
