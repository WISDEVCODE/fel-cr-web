import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Landmark, Pencil, Plus, Power } from 'lucide-react'
import { Campo } from '@/components/campo'
import { ErrorState } from '@/components/error-state'
import { FormDialog } from '@/components/form-dialog'
import { PageHeader } from '@/components/page-header'
import { TablaFel } from '@/components/tabla-fel'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { pedir } from '../api'
import { EstadoActivo } from './Estado'

type Fila = Record<string, unknown> & { id: number; estado: boolean }

const VACIO = {
  idEmpresa: '', nombre: '', codigoEstablecimiento: '', codigoPostal: '', pais: '', carpetaSucursal: '',
}
type Form = typeof VACIO
type Dialogo = { modo: 'alta' } | { modo: 'edicion'; fila: Fila } | null

const aForm = (f: Fila): Form => ({
  idEmpresa: String(f['idEmpresa'] ?? ''),
  nombre: String(f['nombreEstablecimiento'] ?? ''),
  codigoEstablecimiento: String(f['codigoEstablecimiento'] ?? ''),
  codigoPostal: String(f['codigoPostal'] ?? ''),
  pais: String(f['pais'] ?? ''),
  carpetaSucursal: String(f['carpetaSucursal'] ?? ''),
})

export function Sucursales() {
  const cliente = useQueryClient()
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [form, setForm] = useState<Form>(VACIO)
  const [aviso, setAviso] = useState<string | null>(null)

  const lista = useQuery({
    queryKey: ['branches'],
    queryFn: async () => {
      const r = await pedir<Fila[]>('GET', '/branches')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })
  const empresas = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const r = await pedir<Array<{ id: number; nombreEmisor: string; estado: boolean }>>('GET', '/companies')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })

  const nombreEmpresa = (id: unknown) => empresas.data?.find((e) => e.id === Number(id))?.nombreEmisor ?? '—'

  const guardar = useMutation({
    mutationFn: async ({ dialogo: d, datos }: { dialogo: Dialogo; datos: Record<string, unknown> }) => {
      const r = d?.modo === 'edicion'
        ? await pedir<unknown>('PUT', `/branches/${d.fila.id}`, datos)
        : await pedir<unknown>('POST', '/branches', datos)
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: (_d, v) => {
      setAviso(v.dialogo?.modo === 'alta' ? 'Sucursal creada.' : 'Sucursal guardada.')
      setDialogo(null)
      void cliente.invalidateQueries({ queryKey: ['branches'] })
    },
    onError: (e) => setAviso(e.message),
  })

  const enviarDatos = (idEmpresa: string, estado: boolean, base: Form) => ({
    ...base,
    idEmpresa: Number(idEmpresa),
    estado,
  })

  function abrirAlta() {
    setAviso(null)
    setForm(VACIO)
    setDialogo({ modo: 'alta' })
  }

  function abrirEdicion(f: Fila) {
    setAviso(null)
    setForm(aForm(f))
    setDialogo({ modo: 'edicion', fila: f })
  }

  function enviar(e: FormEvent) {
    e.preventDefault()
    const estado = dialogo?.modo === 'edicion' ? dialogo.fila.estado : true
    guardar.mutate({ dialogo, datos: enviarDatos(form.idEmpresa, estado, form) })
  }

  function cambiarEstado(f: Fila) {
    setAviso(null)
    guardar.mutate({ dialogo: { modo: 'edicion', fila: f }, datos: enviarDatos(String(f['idEmpresa'] ?? ''), !f.estado, aForm(f)) })
  }

  const campo = (clave: Exclude<keyof Form, 'idEmpresa'>, texto: string) => (
    <Campo id={`s-${clave}`} etiqueta={texto}>
      <Input id={`s-${clave}`} value={form[clave]} onChange={(e) => setForm({ ...form, [clave]: e.target.value })} />
    </Campo>
  )

  return (
    <>
      <PageHeader
        titulo="Sucursal"
        descripcion="Establecimientos de cada empresa. Cada sucursal pertenece a una empresa."
        icono={Landmark}
        contexto="Administración"
        acciones={<Button onClick={abrirAlta}><Plus aria-hidden /> Nueva sucursal</Button>}
      />
      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      {lista.isError && <ErrorState error={lista.error} onReintentar={() => lista.refetch()} />}
      {!lista.isError && (
        <TablaFel
          datos={lista.data ?? []}
          cargando={lista.isPending}
          claveFila={(f) => String(f.id)}
          nombreFila={(f) => String(f['nombreEstablecimiento'] ?? '')}
          columnas={[
            { titulo: 'Empresa', anchoMax: 'max-w-[12rem]', celda: (f) => nombreEmpresa(f['idEmpresa']) },
            { titulo: 'Nombre Establecimiento', anchoMax: 'max-w-[14rem]', celda: (f) => String(f['nombreEstablecimiento'] ?? '') },
            { titulo: 'Código', celda: (f) => String(f['codigoEstablecimiento'] ?? '') },
            { titulo: 'Código postal', celda: (f) => String(f['codigoPostal'] || '—') },
            { titulo: 'País', celda: (f) => String(f['pais'] || '—') },
            { titulo: 'Estado', celda: (f) => <EstadoActivo activo={f.estado} /> },
          ]}
          acciones={(f) => [
            { etiqueta: 'Editar', icono: Pencil, onSelect: () => abrirEdicion(f) },
            { etiqueta: f.estado ? 'Inactivar' : 'Activar', icono: Power, destructiva: f.estado, separadorAntes: true, onSelect: () => cambiarEstado(f) },
          ]}
          vacio={<EmptyState icon={Landmark} title="No hay sucursales" description="Cree una sucursal y asígnela a su empresa." />}
        />
      )}

      <FormDialog
        abierto={dialogo !== null}
        onAbiertoChange={(a) => !a && setDialogo(null)}
        titulo={dialogo?.modo === 'edicion' ? `Editar ${String(dialogo.fila['nombreEstablecimiento'] ?? '')}` : 'Nueva sucursal'}
        contexto="Sucursales"
        ocupado={guardar.isPending}
        onSubmit={enviar}
        pie={
          <>
            <Button variant="outline" type="button" onClick={() => setDialogo(null)}>Cancelar</Button>
            <Button type="submit" disabled={guardar.isPending}>{dialogo?.modo === 'alta' ? 'Crear sucursal' : 'Guardar'}</Button>
          </>
        }
      >
        {aviso && <p role="alert" className="text-destructive text-sm">{aviso}</p>}
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Campo id="s-idEmpresa" etiqueta="Empresa a la que pertenece">
              <select id="s-idEmpresa" required className="bg-background border-border h-9 w-full rounded-md border px-2 text-sm" value={form.idEmpresa} onChange={(e) => setForm({ ...form, idEmpresa: e.target.value })}>
                <option value="">Seleccione…</option>
                {(empresas.data ?? []).filter((e) => e.estado || String(e.id) === form.idEmpresa).map((e) => (
                  <option key={e.id} value={e.id}>{e.nombreEmisor}</option>
                ))}
              </select>
            </Campo>
          </div>
          {campo('nombre', 'Nombre Establecimiento')}
          {campo('codigoEstablecimiento', 'Código del establecimiento (1 a 5 dígitos)')}
          {campo('codigoPostal', 'Código postal')}
          {campo('pais', 'País (2 letras)')}
          {campo('carpetaSucursal', 'Carpeta de la sucursal')}
        </div>
      </FormDialog>
    </>
  )
}
