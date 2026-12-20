import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Ban, FileDown, RotateCcw, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { EstadoDocumentoBadge } from '@/components/estado-badge'
import { PageHeader } from '@/components/page-header'
import { RefreshButton } from '@/components/refresh-button'
import { TablaFel } from '@/components/tabla-fel'
import type { AccionFila } from '@/components/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { VisorPdf } from './VisorPdf'
import { ErrorState } from '@/components/error-state'
import { FileText } from 'lucide-react'
import { PERMISOS, type Transaccion } from '@shared/contrato'
import { pedir } from '../api'
import { consultarDocumentos } from '../app/avisos-firma'
import { tiene, useSesion } from '../sesion'
import type { EstadoDocumento } from '@/domain/comunes'

const ESTADOS = ['PENDIENTE', 'EN-PROCESO', 'ACEPTADO', 'RECHAZADO', 'DESCARTADO', 'ANULADA'] as const

export function Documentos() {
  const { sesion } = useSesion()
  const cliente = useQueryClient()
  const [estatus, setEstatus] = useState<string>('')
  const [empresaFiltro, setEmpresaFiltro] = useState<string>('')
  const [tipoFiltro, setTipoFiltro] = useState<string>('')
  const [texto, setTexto] = useState<string>('')
  const [descartar, setDescartar] = useState<Transaccion | null>(null)
  const [anular, setAnular] = useState<Transaccion | null>(null)
  const [visor, setVisor] = useState<{ nombre: string; pdf: string } | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const consulta = useQuery({
    queryKey: ['transacciones'],
    queryFn: consultarDocumentos,
  })

  const accion = useMutation({
    mutationFn: async ({ id, tipo }: { id: string; tipo: 'retry' | 'discard' }) => {
      const r = await pedir<unknown>('POST', `/transactions/${id}/${tipo}`)
      if (!r.ok) throw new Error(r.error.mensaje)
      return tipo
    },
    onSuccess: (tipo) => {
      setAviso(tipo === 'retry' ? 'Documento enviado a reintentar.' : 'Documento descartado.')
      void cliente.invalidateQueries({ queryKey: ['transacciones'] })
    },
    onError: (e) => setAviso(e.message),
  })

  const todos = consulta.data ?? []
  const empresas = [...new Set(todos.map((t) => t.empresa).filter((x): x is string => !!x))].sort()
  const tipos = [...new Set(todos.map((t) => t.tipoDocumento).filter((x): x is string => !!x))].sort()
  const buscado = texto.trim().toLowerCase()
  const filas = todos.filter(
    (t) =>
      (estatus === '' || t.estatus === estatus) &&
      (empresaFiltro === '' || t.empresa === empresaFiltro) &&
      (tipoFiltro === '' || t.tipoDocumento === tipoFiltro) &&
      (buscado === '' || [t.serie, t.numero, t.uuid].some((v) => (v ?? '').toLowerCase().includes(buscado))),
  )
  const puedeReprocesar = tiene(sesion, PERMISOS.reprocesar)
  const puedeAnular = tiene(sesion, PERMISOS.anular)

  async function verPdf(t: Transaccion): Promise<void> {
    setAviso(null)
    const r = await pedir<{ nombre: string; pdf: string }>('GET', `/transactions/${t.id}/pdf`)
    if (!r.ok) {
      setAviso(r.error.mensaje)
      return
    }
    setVisor(r.datos)
  }

  const anulacion = useMutation({
    mutationFn: async (t: Transaccion) => {
      const r = await pedir<unknown>('POST', `/transactions/${t.id}/annul`)
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: () => {
      setAviso('Documento anulado.')
      void cliente.invalidateQueries({ queryKey: ['transacciones'] })
    },
    onError: (e) => setAviso(e.message),
  })

  return (
    <>
      <PageHeader
        titulo="Consulta Documentos"
        descripcion="Documentos tributarios de las empresas. Reintente los rechazados o descarte los que no deban certificarse."
        icono={FileText}
        contexto="Operación"
        acciones={
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Buscar por serie, número o UUID"
              placeholder="Serie, número o UUID"
              className="bg-background border-border h-9 w-56 rounded-md border px-2 text-sm"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <select aria-label="Filtrar por empresa" className="bg-background border-border h-9 max-w-56 rounded-md border px-2 text-sm" value={empresaFiltro} onChange={(e) => setEmpresaFiltro(e.target.value)}>
              <option value="">Todas las empresas</option>
              {empresas.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
            <select aria-label="Filtrar por tipo" className="bg-background border-border h-9 rounded-md border px-2 text-sm" value={tipoFiltro} onChange={(e) => setTipoFiltro(e.target.value)}>
              <option value="">Todos los tipos</option>
              {tipos.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
            <select
              aria-label="Filtrar por estatus"
              className="bg-background border-border h-9 rounded-md border px-2 text-sm"
              value={estatus}
              onChange={(e) => setEstatus(e.target.value)}
            >
              <option value="">Todos los estatus</option>
              {ESTADOS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <RefreshButton onRefresh={() => consulta.refetch()} refreshing={consulta.isFetching} />
          </div>
        }
      />

      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      {consulta.isError && <ErrorState error={consulta.error} onReintentar={() => consulta.refetch()} />}

      {!consulta.isError && (
        <TablaFel
          claveReinicio={`${estatus}|${empresaFiltro}|${tipoFiltro}|${texto}`}
          datos={filas}
          cargando={consulta.isPending}
          claveFila={(t) => t.id}
          nombreFila={(t) => `${t.serie ?? ''}-${t.numero ?? ''}`}
          columnas={[
            { titulo: 'Empresa', celda: (t) => t.empresa ?? '—' },
            { titulo: 'Sucursal', celda: (t) => t.sucursal ?? '—' },
            { titulo: 'Tipo Documento', celda: (t) => t.tipoDocumento ?? '—' },
            { titulo: 'SAE Serie', celda: (t) => t.serie ?? '—' },
            { titulo: 'SAE Número', celda: (t) => t.numero ?? '—' },
            { titulo: 'Estado', celda: (t) => <EstadoDocumentoBadge estado={t.estatus as EstadoDocumento} /> },
            { titulo: 'Motivo', celda: (t) => t.motivo ?? '' },
          ]}
          acciones={(t) => {
            if (t.estatus === 'ACEPTADO' || t.estatus === 'ANULADA') {
              const lista: AccionFila[] = [{ etiqueta: 'Ver PDF', icono: FileDown, onSelect: () => { void verPdf(t) } }]
              if (t.estatus === 'ACEPTADO' && puedeAnular) lista.push({ etiqueta: 'Anular', icono: Ban, destructiva: true, separadorAntes: true, onSelect: () => setAnular(t) })
              return lista
            }
            if (puedeReprocesar && t.estatus === 'RECHAZADO') {
              return [
                { etiqueta: 'Reintentar', icono: RotateCcw, onSelect: () => accion.mutate({ id: t.id, tipo: 'retry' }) },
                { etiqueta: 'Descartar', icono: Trash2, destructiva: true, separadorAntes: true, onSelect: () => setDescartar(t) },
              ]
            }
            return []
          }}
          vacio={
            <EmptyState
              icon={FileText}
              title="No hay documentos"
              description={estatus ? `No hay documentos con estatus ${estatus}.` : 'Cuando se emitan documentos aparecen aquí.'}
            />
          }
        />
      )}

      <ConfirmDialog
        abierto={descartar !== null}
        onAbiertoChange={(a) => !a && setDescartar(null)}
        titulo="Descartar documento"
        descripcion={`El documento ${descartar?.serie ?? ''}-${descartar?.numero ?? ''} no se certificará. Esta acción no se puede deshacer desde aquí.`}
        confirmar="Descartar"
        variante="destructive"
        pendiente={accion.isPending}
        onConfirmar={() => {
          if (descartar) accion.mutate({ id: descartar.id, tipo: 'discard' })
          setDescartar(null)
        }}
      />
          <ConfirmDialog
        abierto={anular !== null}
        onAbiertoChange={(a) => !a && setAnular(null)}
        titulo="Anular documento"
        descripcion={`¿Anular el documento ${anular?.serie ?? ''}-${anular?.numero ?? ''}${anular?.uuid ? ` (UUID ${anular.uuid})` : ''}? El certificador lo recibirá como anulado.`}
        confirmar="Anular"
        variante="destructive"
        pendiente={anulacion.isPending}
        onConfirmar={() => {
          if (anular) anulacion.mutate(anular)
          setAnular(null)
        }}
      />

      {visor && <VisorPdf pdf={visor.pdf} nombre={visor.nombre} onCerrar={() => setVisor(null)} />}
</>
  )
}
