import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type HeaderContext,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table'
import { useMemo, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { SkeletonRows } from '@/components/ui/page-skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useIsMobile } from '@/lib/use-mobile'
import { cn } from '@/lib/utils'
import { EncabezadoColumna, MenuColumnas, PaginacionTabla, type AccionFila } from './data-table-partes'

export { columnaAcciones, EncabezadoColumna, MenuAccionesFila, type AccionFila } from './data-table-partes'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Clases de la cabecera, p. ej. anchos fijos (w-28) o alineación. */
    className?: string
    /** Clases de cada celda de la columna. */
    celdaClassName?: string
    /** Nombre de la columna en el menú Columnas; sin él no se puede ocultar desde ahí. */
    etiqueta?: string
    accionesFila?: (fila: TData) => AccionFila[]
    nombreAcciones?: (fila: TData) => string
  }
}

// La tabla de las listas, armada como la guía Data Table de shadcn sobre
// TanStack Table: encabezados ordenables con menú, columnas visibles,
// selección con acciones en bloque, acciones por fila y paginación con filas
// por página (en cliente, o de servidor cuando la lista viene paginada).
//
// Bajo md se convierte en tarjetas si la pantalla da una `tarjeta`; se decide
// con useIsMobile para no tener dos copias de cada fila en el DOM.
//
// B4, filas activables (`onActivarFila`): un clic en la fila (fuera de sus
// controles) la abre, y la celda principal lleva un botón con
// `data-fila-principal` que recibe el foco. Con el foco en él, ↑ ↓ Inicio y Fin
// pasan a otra fila y la desplazan a la vista (`scrollIntoView({block:
// 'nearest'})`: la fila activa nunca queda fuera; regla de B3); Intro la abre.

type PaginacionServidor = {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
  onPageSize: (pageSize: number) => void
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
  cargando = false,
  vacio,
  tarjeta,
  paginacion,
  seleccionable = false,
  accionesSeleccion,
  columnasOcultables = false,
  ordenable = true,
  nombreFila,
  etiqueta,
  className,
  onActivarFila,
  filaActiva = null,
}: {
  columns: ColumnDef<T, unknown>[]
  data: T[]
  getRowId: (fila: T) => string
  cargando?: boolean
  vacio: ReactNode
  tarjeta?: (fila: T) => ReactNode
  /** De servidor si viene `servidor`; `false` quita la paginación; por omisión, en cliente de 10 en 10. */
  paginacion?: { servidor: PaginacionServidor } | false
  seleccionable?: boolean
  accionesSeleccion?: (filas: T[], limpiar: () => void) => ReactNode
  columnasOcultables?: boolean
  /** false cuando el orden lo decide el servidor (listas paginadas allá). */
  ordenable?: boolean
  /** Texto de cada fila para el nombre accesible de su casilla ("Seleccionar FA-1043"). */
  nombreFila?: (fila: T) => string
  etiqueta?: string
  className?: string
  /** La fila se abre con un clic (fuera de sus controles) o con su botón principal. */
  onActivarFila?: (fila: T) => void
  /** El id de la fila abierta ahora (se marca). */
  filaActiva?: string | null
}) {
  const [orden, setOrden] = useState<SortingState>([])
  const [visibles, setVisibles] = useState<VisibilityState>({})
  const [seleccion, setSeleccion] = useState<RowSelectionState>({})
  const [paginaCliente, setPaginaCliente] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })
  const esMovil = useIsMobile()
  const servidor = paginacion ? paginacion.servidor : undefined
  const paginarEnCliente = paginacion === undefined

  const columnasFinales = useMemo<ColumnDef<T, unknown>[]>(() => {
    // Un encabezado de texto se vuelve el encabezado de shadcn con menú de
    // orden y ocultar, y su texto nombra la columna en el menú Columnas.
    const conEncabezado = columns.map((c): ColumnDef<T, unknown> => {
      if (typeof c.header !== 'string') return c
      const titulo = c.header
      // TanStack toma el id del encabezado de texto; al volverlo función hay que darlo explícito.
      const id = c.id ?? ('accessorKey' in c && c.accessorKey ? String(c.accessorKey) : titulo)
      return {
        ...c,
        id,
        meta: { ...c.meta, etiqueta: c.meta?.etiqueta ?? titulo },
        header: ({ column }: HeaderContext<T, unknown>) => <EncabezadoColumna column={column} titulo={titulo} />,
      } as ColumnDef<T, unknown>
    })
    if (!seleccionable) return conEncabezado
    const nombre = (f: T) => (nombreFila ? nombreFila(f) : getRowId(f))
    return [
      {
        id: 'seleccion',
        enableSorting: false,
        enableHiding: false,
        meta: { className: 'w-10' },
        header: ({ table }) => (
          <Checkbox
            aria-label="Seleccionar todas"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(Boolean(v))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Seleccionar ${nombre(row.original)}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(Boolean(v))}
          />
        ),
      },
      ...conEncabezado,
    ]
  }, [columns, seleccionable, nombreFila, getRowId])

  // TanStack Table devuelve funciones nuevas en cada render; el compilador de React lo sabe.
  // eslint-disable-next-line react-hooks/incompatible-library
  const tabla = useReactTable({
    // Que los datos se refresquen (monitor, consultas en segundo plano) no devuelve a la primera página.
    autoResetPageIndex: false,
    data,
    columns: columnasFinales,
    getRowId: (fila) => getRowId(fila),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: paginarEnCliente ? getPaginationRowModel() : undefined,
    manualPagination: !paginarEnCliente,
    enableRowSelection: seleccionable,
    enableSorting: ordenable,
    enableHiding: columnasOcultables,
    state: {
      sorting: orden,
      columnVisibility: visibles,
      rowSelection: seleccion,
      ...(paginarEnCliente ? { pagination: paginaCliente } : {}),
    },
    onSortingChange: setOrden,
    onColumnVisibilityChange: setVisibles,
    onRowSelectionChange: setSeleccion,
    onPaginationChange: setPaginaCliente,
  })

  if (cargando && data.length === 0) {
    return (
      <div className={className}>
        <span role="status" className="sr-only">
          Cargando
        </span>
        <div aria-hidden>
          <SkeletonRows rows={8} />
        </div>
      </div>
    )
  }

  if (data.length === 0) return <div className={className}>{vacio}</div>

  const actualizando = cargando && data.length > 0
  const elegidas = tabla.getSelectedRowModel().rows.map((r) => r.original)
  const limpiar = () => setSeleccion({})
  const filasVisibles = tabla.getRowModel().rows
  const barra = (seleccionable && elegidas.length > 0 && accionesSeleccion) || (columnasOcultables && !esMovil)

  const pie = servidor ? (
    <PaginacionTabla
      page={servidor.page}
      pageSize={servidor.pageSize}
      total={servidor.total}
      onPage={servidor.onPage}
      onPageSize={servidor.onPageSize}
      seleccion={seleccionable ? { elegidas: elegidas.length, visibles: data.length } : undefined}
    />
  ) : paginarEnCliente && (data.length > 10 || paginaCliente.pageSize !== 10 || seleccionable) ? (
    <PaginacionTabla
      page={paginaCliente.pageIndex + 1}
      pageSize={paginaCliente.pageSize}
      total={data.length}
      onPage={(p) => tabla.setPageIndex(p - 1)}
      onPageSize={(n) => tabla.setPagination({ pageIndex: 0, pageSize: n })}
      seleccion={seleccionable ? { elegidas: elegidas.length, visibles: data.length } : undefined}
    />
  ) : null

  return (
    <div className={cn('data-table flex min-w-0 flex-col gap-3', className)}>
      {barra && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2">
          <span className="text-xs font-medium text-muted-foreground">{etiqueta} <span className="ml-1.5 rounded-md bg-muted px-1.5 py-0.5 tabular-nums text-foreground">{servidor?.total ?? data.length}</span></span>
          {seleccionable && elegidas.length > 0 && accionesSeleccion && (
            <div className="flex flex-wrap items-center gap-2">{accionesSeleccion(elegidas, limpiar)}</div>
          )}
          {columnasOcultables && !esMovil && (
            <div className="ml-auto">
              <MenuColumnas table={tabla} />
            </div>
          )}
        </div>
      )}
      <div aria-busy={actualizando || undefined} className={cn('transition-opacity duration-200', actualizando && 'opacity-60')}>
        {esMovil && tarjeta ? (
          <ul className="flex flex-col gap-2" aria-label={etiqueta}>
            {filasVisibles.map((fila) => {
              const acciones = fila.getVisibleCells().find((c) => c.column.id === 'acciones')
              return (
                <li key={fila.id} className="mobile-table-row overflow-hidden rounded-xl border bg-card">
                  {tarjeta(fila.original)}
                  {(seleccionable || acciones) && (
                    <div className="flex items-center justify-between gap-3 border-t bg-muted/15 px-3 py-2">
                      {seleccionable ? (
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Checkbox checked={fila.getIsSelected()} onCheckedChange={(v) => fila.toggleSelected(Boolean(v))}
                            aria-label={`Seleccionar ${nombreFila ? nombreFila(fila.original) : getRowId(fila.original)}`} />
                          Seleccionar
                        </label>
                      ) : <span className="text-xs text-muted-foreground">Acciones</span>}
                      {acciones && flexRender(acciones.column.columnDef.cell, acciones.getContext())}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table aria-label={etiqueta}>
              <TableHeader>
                {tabla.getHeaderGroups().map((grupo) => (
                  <TableRow key={grupo.id} className="hover:bg-transparent">
                    {grupo.headers.map((h) => {
                      const sentido = h.column.getIsSorted()
                      return (
                        <TableHead
                          key={h.id}
                          className={cn('text-xs font-medium text-muted-foreground', h.column.columnDef.meta?.className)}
                          aria-sort={h.column.getCanSort() ? (sentido === 'asc' ? 'ascending' : sentido === 'desc' ? 'descending' : 'none') : undefined}
                        >
                          {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody onKeyDown={onActivarFila ? moverEntreFilas : undefined}>
                {filasVisibles.map((fila) => (
                  <TableRow
                    key={fila.id}
                    data-id={fila.id}
                    data-state={fila.getIsSelected() || filaActiva === fila.id ? 'selected' : undefined}
                    aria-current={filaActiva === fila.id ? 'true' : undefined}
                    className={onActivarFila ? 'cursor-pointer' : undefined}
                    onClick={onActivarFila ? (e: MouseEvent<HTMLTableRowElement>) => {
                      // Los controles de la fila (menú, casilla, enlaces) hacen lo suyo; el resto de la fila la abre.
                      if ((e.target as HTMLElement).closest('button, a, input, label, [role="menuitem"]')) return
                      onActivarFila(fila.original)
                    } : undefined}
                  >
                    {fila.getVisibleCells().map((celda) => (
                      <TableCell key={celda.id} className={celda.column.columnDef.meta?.celdaClassName}>
                        {flexRender(celda.column.columnDef.cell, celda.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
      {pie}
    </div>
  )
}

/** ↑ ↓ Inicio Fin entre los botones principales de las filas, con la fila de destino a la vista. */
function moverEntreFilas(e: KeyboardEvent<HTMLTableSectionElement>) {
  const actual = (e.target as HTMLElement).closest<HTMLElement>('[data-fila-principal]')
  if (!actual) return
  const principales = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-fila-principal]')]
  const i = principales.indexOf(actual)
  const destino = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: principales.length - 1 }[e.key]
  if (destino === undefined) return
  e.preventDefault()
  const siguiente = principales[Math.max(0, Math.min(principales.length - 1, destino))]
  if (!siguiente || siguiente === actual) return
  siguiente.focus({ preventScroll: true })
  siguiente.closest('tr')?.scrollIntoView({ block: 'nearest' })
}
