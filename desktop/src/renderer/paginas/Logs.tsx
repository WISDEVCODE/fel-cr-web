import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ScrollText } from 'lucide-react'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { TablaFel } from '@/components/tabla-fel'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { pedir } from '../api'

interface Registro { fecha: string; tipo: string; descripcion: string; consulta: string | null }
interface Respuesta { fecha: string; existe: boolean; lineasNoLeidas: number; registros: Registro[] }

const hoyAAAAMMDD = () => {
  const d = new Date()
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

/** Consulta de logs del servicio por día (la misma información que la pantalla de logs de la WPF). */
export function Logs() {
  const [fecha, setFecha] = useState(hoyAAAAMMDD())
  const [buscada, setBuscada] = useState(hoyAAAAMMDD())
  const [tipo, setTipo] = useState('')
  const [texto, setTexto] = useState('')

  const consulta = useQuery({
    queryKey: ['logs', buscada],
    queryFn: async () => {
      const r = await pedir<Respuesta>('GET', `/logs?fecha=${buscada}`)
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })

  const tipos = useMemo(() => [...new Set((consulta.data?.registros ?? []).map((r) => r.tipo))].sort(), [consulta.data])
  const filas = (consulta.data?.registros ?? []).filter(
    (r) =>
      (tipo === '' || r.tipo === tipo) &&
      (texto.trim() === '' || `${r.descripcion} ${r.consulta ?? ''}`.toLowerCase().includes(texto.trim().toLowerCase())),
  )

  return (
    <>
      <PageHeader titulo="Consulta Logs del Sistema" descripcion="Registro de lo que hizo el servicio. Elija el día y filtre por tipo o texto." icono={ScrollText} contexto="Sistema" />

      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          setBuscada(fecha)
        }}
      >
        <label className="flex flex-col gap-1 text-sm">
          Día (AAAAMMDD)
          <Input value={fecha} onChange={(e) => setFecha(e.target.value)} inputMode="numeric" maxLength={8} className="w-40" aria-label="Día del log" />
        </label>
        <Button type="submit">Buscar</Button>
        <label className="flex flex-col gap-1 text-sm">
          Tipo
          <select className="bg-background border-border h-9 rounded-md border px-2 text-sm" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="">Todos</option>
            {tipos.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Texto
          <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar en la descripción" className="w-64" />
        </label>
      </form>

      {consulta.isError && <ErrorState error={consulta.error} onReintentar={() => consulta.refetch()} />}
      {consulta.data && consulta.data.lineasNoLeidas > 0 && (
        <p role="status" className="text-muted-foreground text-sm">{consulta.data.lineasNoLeidas} línea(s) no se pudieron leer y se omitieron.</p>
      )}

      {!consulta.isError && (
        <TablaFel
          datos={consulta.data && consulta.data.existe ? filas : []}
          cargando={consulta.isPending}
          claveFila={(r) => `${r.fecha}-${r.tipo}-${r.descripcion.slice(0, 40)}`}
          columnas={[
            { titulo: 'Fecha', celda: (r) => r.fecha },
            { titulo: 'Tipo', celda: (r) => r.tipo },
            { titulo: 'Descripción', anchoMax: 'max-w-[32rem]', celda: (r) => r.descripcion },
            { titulo: 'Consulta', anchoMax: 'max-w-[18rem]', celda: (r) => r.consulta ?? '' },
          ]}
          vacio={
            <EmptyState
              icon={ScrollText}
              title={consulta.data && !consulta.data.existe ? 'No hay log para ese día' : 'Sin registros'}
              description={consulta.data && !consulta.data.existe ? `No existe el archivo Log${buscada}.log.` : 'Ajuste el día o los filtros.'}
            />
          }
        />
      )}
    </>
  )
}
