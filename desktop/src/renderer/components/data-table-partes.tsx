import type { CellContext, Column, ColumnDef, Table } from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  EyeOff,
  MoreHorizontal,
  Settings2,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Selector } from '@/components/ui/selector'
import { cn } from '@/lib/utils'

// Piezas de la tabla tomadas de la guía Data Table de shadcn (Reusable
// Components): encabezado con menú de orden y ocultar, menú de columnas,
// paginación con filas por página y menú de acciones por fila.

/** Encabezado ordenable y ocultable (DataTableColumnHeader de shadcn). */
export function EncabezadoColumna<T>({ column, titulo, className }: { column: Column<T, unknown>; titulo: string; className?: string }) {
  const ordenable = column.getCanSort()
  const ocultable = column.getCanHide()
  if (!ordenable && !ocultable) return <span className={className}>{titulo}</span>
  const sentido = column.getIsSorted()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" className={cn('-ml-2 h-7 gap-1 px-2 text-xs font-medium text-muted-foreground data-popup-open:bg-accent', className)} />
        }
      >
        {titulo}
        {sentido === 'asc' ? (
          <ArrowUp aria-hidden className="size-3.5" />
        ) : sentido === 'desc' ? (
          <ArrowDown aria-hidden className="size-3.5" />
        ) : ordenable ? (
          <ChevronsUpDown aria-hidden className="size-3.5 opacity-60" />
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-36">
        <DropdownMenuGroup>
          {ordenable && (
            <>
              <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
                <ArrowUp />
                Ascendente
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
                <ArrowDown />
                Descendente
              </DropdownMenuItem>
            </>
          )}
          {ordenable && ocultable && <DropdownMenuSeparator />}
          {ocultable && (
            <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
              <EyeOff />
              Ocultar
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Menú para mostrar u ocultar columnas (DataTableViewOptions de shadcn). */
export function MenuColumnas<T>({ table }: { table: Table<T> }) {
  const columnas = table.getAllColumns().filter((c) => c.getCanHide() && c.columnDef.meta?.etiqueta)
  if (columnas.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="h-8" />}>
        <Settings2 />
        Columnas
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Mostrar columnas</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {columnas.map((c) => (
            <DropdownMenuCheckboxItem key={c.id} checked={c.getIsVisible()} onCheckedChange={(v) => c.toggleVisibility(Boolean(v))}>
              {c.columnDef.meta?.etiqueta}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export const TAMANOS_PAGINA = [10, 25, 50, 100]

/** Pie con conteo, filas por página y navegación (DataTablePagination de shadcn). */
export function PaginacionTabla({
  page,
  pageSize,
  total,
  onPage,
  onPageSize,
  seleccion,
}: {
  page: number
  pageSize: number
  total: number
  onPage: (p: number) => void
  onPageSize: (n: number) => void
  seleccion?: { elegidas: number; visibles: number }
}) {
  const paginas = Math.max(1, Math.ceil(total / pageSize))
  const desde = total === 0 ? 0 : (page - 1) * pageSize + 1
  const hasta = Math.min(total, page * pageSize)
  const boton = (etiqueta: string, destino: number, Icono: LucideIcon, deshabilitado: boolean, extra?: string) => (
    <Button variant="outline" size="icon-sm" className={extra} aria-label={etiqueta} title={etiqueta} disabled={deshabilitado} onClick={() => onPage(destino)}>
      <Icono />
    </Button>
  )
  return (
    <div className="flex flex-col gap-3 px-1 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite" className="flex flex-wrap gap-x-2 text-muted-foreground tabular-nums">
        <span>{`${desde}–${hasta} de ${total}`}</span>
        {seleccion && seleccion.elegidas > 0 && (
          <span className="font-medium text-foreground">{`${seleccion.elegidas} de ${seleccion.visibles} filas seleccionadas`}</span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium whitespace-nowrap">Filas por página</span>
          <Selector
            aria-label="Filas por página"
            className="w-20"
            valor={String(pageSize)}
            onCambio={(v) => v && onPageSize(Number(v))}
            opciones={TAMANOS_PAGINA.map((n) => ({ valor: String(n), etiqueta: String(n) }))}
            placeholder={String(pageSize)}
            etiquetaBusqueda="Buscar tamaño"
          />
        </div>
        <span className="text-xs font-medium whitespace-nowrap tabular-nums">{`Página ${page} de ${paginas}`}</span>
        <div className="flex items-center gap-1">
          {boton('Primera página', 1, ChevronsLeft, page <= 1, 'hidden sm:inline-flex')}
          {boton('Página anterior', page - 1, ChevronLeft, page <= 1)}
          {boton('Página siguiente', page + 1, ChevronRight, page >= paginas)}
          {boton('Última página', paginas, ChevronsRight, page >= paginas, 'hidden sm:inline-flex')}
        </div>
      </div>
    </div>
  )
}

export type AccionFila = {
  etiqueta: string
  icono?: LucideIcon
  onSelect?: () => void
  to?: string
  destructiva?: boolean
  separadorAntes?: boolean
  oculta?: boolean
  deshabilitada?: boolean
}

/**
 * El menú «⋯» de una fila con sus acciones visibles; nada si no tiene ninguna (un botón que no hace nada no se muestra). Lo usa
 * la columna de acciones de la tabla y, en Inicio, la lista de últimos rechazados (B4).
 */
export function MenuAccionesFila({ nombre, acciones }: { nombre: string; acciones: AccionFila[] }) {
  const visibles = acciones.filter((a) => !a.oculta)
  if (visibles.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${nombre}`} className="data-popup-open:bg-accent" />}
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuGroup>
          {visibles.map((a) => {
            const Icono = a.icono
            const contenido = (
              <>
                {Icono && <Icono />}
                {a.etiqueta}
              </>
            )
            return (
              <div key={a.etiqueta} className="contents">
                {a.separadorAntes && <DropdownMenuSeparator />}
                {a.to ? (
                  <DropdownMenuItem disabled={a.deshabilitada} render={<Link to={a.to} />}>{contenido}</DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={a.onSelect}
                    variant={a.destructiva ? 'destructive' : 'default'}
                    disabled={a.deshabilitada}
                  >
                    {contenido}
                  </DropdownMenuItem>
                )}
              </div>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** A stable cell preserves its open menu when background queries refresh. */
function CeldaAcciones<T>({ row, column }: CellContext<T, unknown>) {
  return (
    <MenuAccionesFila
      nombre={column.columnDef.meta?.nombreAcciones?.(row.original) ?? row.id}
      acciones={column.columnDef.meta?.accionesFila?.(row.original) ?? []}
    />
  )
}

/** Columna final con el menú de acciones de cada fila (Row Actions de shadcn). */
export function columnaAcciones<T>(nombreFila: (fila: T) => string, acciones: (fila: T) => AccionFila[]): ColumnDef<T, unknown> {
  return {
    id: 'acciones',
    enableSorting: false,
    enableHiding: false,
    header: () => <span className="block text-right">Acciones</span>,
    meta: { className: 'w-24', celdaClassName: 'text-right', accionesFila: acciones, nombreAcciones: nombreFila },
    cell: CeldaAcciones,
  }
}
