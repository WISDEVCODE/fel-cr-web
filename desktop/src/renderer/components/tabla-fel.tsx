import type { ColumnDef } from '@tanstack/react-table'
import type { ReactNode } from 'react'
import { columnaAcciones, DataTable, type AccionFila } from './data-table'
import { cn } from '@/lib/utils'

export interface ColumnaFel<T> {
  titulo: string
  celda: (fila: T) => ReactNode
  ordenable?: boolean
  /** Ancho maximo del contenido: el texto largo se ajusta de linea en vez de empujar las demas columnas. */
  anchoMax?: string
}

// El texto de las celdas se ajusta de linea; la columna de acciones queda fija a la derecha para que siempre se vea.
const CELDA = 'whitespace-normal break-words align-top'
const ACCIONES_FIJAS = 'sticky right-0 z-10 w-24 bg-card'

/** Tabla de Signa (DataTable) con columnas simples: el texto de cada celda lo decide quien la usa. */
export function TablaFel<T>({
  datos,
  columnas,
  claveFila,
  acciones,
  nombreFila,
  cargando = false,
  vacio,
  claveReinicio,
}: {
  datos: T[]
  columnas: ColumnaFel<T>[]
  claveFila: (fila: T) => string
  acciones?: (fila: T) => AccionFila[]
  nombreFila?: (fila: T) => string
  cargando?: boolean
  vacio: ReactNode
  /** Cuando cambia (p. ej. un filtro), la tabla vuelve a la primera página. */
  claveReinicio?: string
}) {
  const defs: ColumnDef<T, unknown>[] = columnas.map((c, i) => ({
    id: `col-${i}`,
    header: c.titulo,
    enableSorting: c.ordenable ?? false,
    meta: { etiqueta: c.titulo, celdaClassName: cn(CELDA, c.anchoMax) },
    cell: ({ row }) => c.celda(row.original),
  }))
  if (acciones) {
    const base = columnaAcciones<T>(nombreFila ?? claveFila, acciones)
    defs.push({ ...base, meta: { ...base.meta, className: ACCIONES_FIJAS, celdaClassName: cn('text-right', ACCIONES_FIJAS) } })
  }
  return <DataTable key={claveReinicio} columns={defs} data={datos} getRowId={claveFila} cargando={cargando} vacio={vacio} />
}
