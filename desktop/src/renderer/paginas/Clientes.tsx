import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Copy, UserSearch } from 'lucide-react'
import { Campo } from '@/components/campo'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { TablaFel } from '@/components/tabla-fel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/ui/empty-state'
import { pedir } from '../api'

interface ClienteSae { clave: string; nombre: string; direccion: string; nit: string }
interface Consulta {
  origen: 'sae' | 'no_encontrado'
  clientes: ClienteSae[]
  mensaje?: string
}

/** Consulta de clientes en la base SAE de la empresa, por Nit (la misma busqueda que tenia la WPF). */
export function Clientes() {
  const [idEmpresa, setIdEmpresa] = useState('')
  const [nit, setNit] = useState('')
  const [consulta, setConsulta] = useState<Consulta | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const empresas = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const r = await pedir<Array<{ id: number; nombreEmisor: string; estado: boolean }>>('GET', '/companies')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })

  const buscar = useMutation({
    mutationFn: async (e: FormEvent) => {
      e.preventDefault()
      const r = await pedir<Consulta>('POST', '/clients/lookup', { idEmpresa: Number(idEmpresa), nit })
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
    onMutate: () => { setError(null); setAviso(null) },
    onSuccess: (d) => {
      setConsulta(d)
      if (d.origen === 'no_encontrado') setAviso(d.mensaje ?? 'Cliente no encontrado en SAE.')
    },
    onError: (e) => { setError(e.message); setConsulta(null) },
  })

  function copiar(clave: string) {
    void navigator.clipboard?.writeText(clave).then(() => setAviso(`Código ${clave} copiado al portapapeles.`))
  }

  const empresaActiva = empresas.data?.some((x) => String(x.id) === idEmpresa && x.estado) ?? false

  return (
    <>
      <PageHeader
        titulo="Consulta de Clientes"
        descripcion="Busque un cliente por Nit en la base SAE de la empresa."
        icono={UserSearch}
        contexto="Administración"
      />

      {empresas.isError && <ErrorState error={empresas.error} onReintentar={() => empresas.refetch()} />}

      <form onSubmit={(e) => buscar.mutate(e)} className="flex flex-wrap items-end gap-4">
        <Campo id="cl-empresa" etiqueta="Empresa">
          <select id="cl-empresa" required className="bg-background border-border h-9 min-w-64 rounded-md border px-2 text-sm" value={idEmpresa} onChange={(e) => { setIdEmpresa(e.target.value); setConsulta(null) }}>
            <option value="">Seleccione…</option>
            {(empresas.data ?? []).filter((x) => x.estado).map((x) => (
              <option key={x.id} value={x.id}>{x.nombreEmisor}</option>
            ))}
          </select>
        </Campo>
        <Campo id="cl-nit" etiqueta="Nit del cliente">
          <Input id="cl-nit" required value={nit} onChange={(e) => setNit(e.target.value)} className="w-48" />
        </Campo>
        <Button type="submit" disabled={buscar.isPending || !empresaActiva}>
          {buscar.isPending ? 'Consultando…' : 'Consultar'}
        </Button>
      </form>

      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      {aviso && <p role="status" className="text-sm">{aviso}</p>}

      {consulta?.origen === 'sae' && (
        <TablaFel
          datos={consulta.clientes}
          claveFila={(c) => c.clave}
          nombreFila={(c) => c.clave}
          columnas={[
            { titulo: 'Código', celda: (c) => c.clave },
            { titulo: 'Nombre', celda: (c) => c.nombre },
            { titulo: 'Nit', celda: (c) => c.nit },
            { titulo: 'Dirección', celda: (c) => c.direccion || '—' },
          ]}
          acciones={(c) => [{ etiqueta: 'Copiar código', icono: Copy, onSelect: () => copiar(c.clave) }]}
          vacio={<EmptyState icon={UserSearch} title="Sin resultados" />}
        />
      )}
    </>
  )
}
