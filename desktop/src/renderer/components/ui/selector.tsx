import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxClear,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
} from '@/components/ui/combobox'
import { cn } from '@/lib/utils'

// El único control de selección de la app: el Combobox de shadcn en su patrón
// Popup. El disparador se ve como un select (muestra el valor elegido) y la
// búsqueda vive dentro de la lista, así sirve igual para 3 opciones que para
// 30. Se eligió Combobox sobre Select porque además busca, limpia y agrupa.

export type OpcionSelector = { valor: string; etiqueta: string; descripcion?: string; grupo?: string }
type Grupo = { value: string; items: OpcionSelector[] }

export function Selector({
  id,
  valor,
  onCambio,
  opciones,
  placeholder,
  etiquetaBusqueda,
  nombre,
  limpiable = false,
  disabled = false,
  className,
  triggerClassName,
  'aria-invalid': invalido,
  'aria-label': ariaLabel,
  'aria-describedby': describedBy,
}: {
  id?: string
  valor: string | null
  onCambio: (valor: string | null) => void
  opciones: OpcionSelector[]
  placeholder: string
  /** Nombre accesible de la caja de búsqueda; por omisión "Buscar". */
  etiquetaBusqueda?: string
  /** Sustantivo para los textos del control ("departamento"); si falta, se usa aria-label. */
  nombre?: string
  limpiable?: boolean
  disabled?: boolean
  className?: string
  /** Estilo del control visible; className corresponde al contenedor. */
  triggerClassName?: string
  'aria-invalid'?: boolean
  'aria-label'?: string
  /** El elemento que lo describe (su error de validación): llega al disparador. */
  'aria-describedby'?: string
}) {
  const seleccionada = opciones.find((o) => o.valor === valor) ?? null
  const sustantivo = (nombre ?? ariaLabel ?? 'selección').toLowerCase()
  const agrupado = opciones.some((o) => o.grupo)
  const grupos: Grupo[] = agrupado
    ? [...new Set(opciones.map((o) => o.grupo ?? ''))].map((g) => ({ value: g, items: opciones.filter((o) => (o.grupo ?? '') === g) }))
    : []

  const item = (o: OpcionSelector) => (
    <ComboboxItem key={o.valor} value={o}>
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{o.etiqueta}</span>
        {o.descripcion && <span className="truncate text-xs text-muted-foreground">{o.descripcion}</span>}
      </span>
    </ComboboxItem>
  )

  return (
    <Combobox<OpcionSelector>
      items={agrupado ? (grupos as unknown as OpcionSelector[]) : opciones}
      value={seleccionada}
      onValueChange={(o) => onCambio(o?.valor ?? null)}
      itemToStringLabel={(o) => o.etiqueta}
      itemToStringValue={(o) => o.valor}
      isItemEqualToValue={(a, b) => a.valor === b.valor}
      autoHighlight
      disabled={disabled}
    >
      <div className={cn('relative w-full', className)}>
        <ComboboxTrigger
          id={id}
          aria-label={ariaLabel}
          aria-invalid={invalido || undefined}
          aria-describedby={describedBy}
          render={
            <Button
              variant="outline"
              className={cn('h-8 w-full justify-between gap-2 px-2.5 font-normal', seleccionada && limpiable && 'pr-14', triggerClassName)}
            />
          }
        >
          <span className={cn('min-w-0 flex-1 truncate text-left', !seleccionada && 'text-muted-foreground')}>
            <ComboboxValue placeholder={placeholder} />
          </span>
        </ComboboxTrigger>
        {limpiable && seleccionada && (
          <ComboboxClear
            aria-label={`Quitar ${sustantivo}`}
            className="absolute top-1/2 right-7 z-10 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          />
        )}
      </div>
      <ComboboxContent>
        <ComboboxInput
          showTrigger={false}
          placeholder={etiquetaBusqueda ?? 'Buscar'}
          aria-label={etiquetaBusqueda ?? `Buscar ${sustantivo}`}
        />
        <ComboboxEmpty>Sin resultados.</ComboboxEmpty>
        <ComboboxList>
          {agrupado
            ? (g: Grupo, i: number) => (
                <ComboboxGroup key={g.value || i} items={g.items}>
                  {i > 0 && <ComboboxSeparator />}
                  {g.value && <ComboboxLabel>{g.value}</ComboboxLabel>}
                  <ComboboxCollection>{(o: OpcionSelector) => item(o)}</ComboboxCollection>
                </ComboboxGroup>
              )
            : (o: OpcionSelector) => item(o)}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
