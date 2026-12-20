import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Building2, Pencil, Plus, Power } from 'lucide-react'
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
  idCertificador: '', nit: '', nombreEmisor: '', direccion: '', municipio: '', provincia: '', telefono: '', carpetaDTE: '',
  nombreEmpreSae: '', sufijoTabla: '',
}
type Form = typeof VACIO
type Dialogo = { modo: 'alta' } | { modo: 'edicion'; fila: Fila } | null

const aForm = (f: Fila): Form => ({
  idCertificador: String(f['idCertificador'] ?? ''),
  nit: String(f['nit'] ?? ''),
  nombreEmisor: String(f['nombreEmisor'] ?? ''),
  direccion: String(f['direccion'] ?? ''),
  municipio: String(f['municipio'] ?? ''),
  provincia: String(f['provincia'] ?? ''),
  telefono: String(f['telefono'] ?? ''),
  carpetaDTE: String(f['carpetaDTE'] ?? ''),
  nombreEmpreSae: String(f['nombreEmpreSae'] ?? ''),
  sufijoTabla: String(f['sufijoTabla'] ?? ''),
})

export function Empresas() {
  const cliente = useQueryClient()
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [form, setForm] = useState<Form>(VACIO)
  const [aviso, setAviso] = useState<string | null>(null)

  const lista = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const r = await pedir<Fila[]>('GET', '/companies')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })
  const certificadores = useQuery({
    queryKey: ['certifiers'],
    queryFn: async () => {
      const r = await pedir<Array<{ id: number; nombre: string }>>('GET', '/certifiers/')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })

  const guardar = useMutation({
    mutationFn: async ({ dialogo: d, datos }: { dialogo: Dialogo; datos: Record<string, unknown> }) => {
      const r = d?.modo === 'edicion'
        ? await pedir<unknown>('PUT', `/companies/${d.fila.id}`, datos)
        : await pedir<unknown>('POST', '/companies', datos)
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: (_d, v) => {
      setAviso(v.dialogo?.modo === 'alta' ? 'Empresa creada.' : 'Empresa guardada.')
      setDialogo(null)
      void cliente.invalidateQueries({ queryKey: ['companies'] })
    },
    onError: (e) => setAviso(e.message),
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
    guardar.mutate({ dialogo, datos: { ...form, idCertificador: Number(form.idCertificador), estado } })
  }

  function cambiarEstado(f: Fila) {
    setAviso(null)
    guardar.mutate({ dialogo: { modo: 'edicion', fila: f }, datos: { ...aForm(f), idCertificador: Number(f['idCertificador']), estado: !f.estado } })
  }

  const campo = (clave: Exclude<keyof Form, 'idCertificador'>, texto: string, tipo = 'text') => (
    <Campo id={`e-${clave}`} etiqueta={texto}>
      <Input id={`e-${clave}`} type={tipo} value={form[clave]} onChange={(e) => setForm({ ...form, [clave]: e.target.value })} />
    </Campo>
  )

  return (
    <>
      <PageHeader
        titulo="Empresa"
        descripcion="Empresas registradas, con su certificador y su base en SAE."
        icono={Building2}
        contexto="Administración"
        acciones={<Button onClick={abrirAlta}><Plus aria-hidden /> Nueva empresa</Button>}
      />
      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      {lista.isError && <ErrorState error={lista.error} onReintentar={() => lista.refetch()} />}
      {!lista.isError && (
        <TablaFel
          datos={lista.data ?? []}
          cargando={lista.isPending}
          claveFila={(f) => String(f.id)}
          nombreFila={(f) => String(f['nombreEmisor'] ?? '')}
          columnas={[
            { titulo: 'Nit', celda: (f) => String(f['nit'] ?? '') },
            { titulo: 'Nombre', anchoMax: 'max-w-[14rem]', celda: (f) => String(f['nombreEmisor'] ?? '') },
            { titulo: 'Base SAE', anchoMax: 'max-w-[10rem]', celda: (f) => String(f['nombreEmpreSae'] ?? '') },
            { titulo: 'Certificador', anchoMax: 'max-w-[9rem]', celda: (f) => String(f['nombreCertificador'] ?? '—') },
            { titulo: 'Estado', celda: (f) => <EstadoActivo activo={f.estado} /> },
          ]}
          acciones={(f) => [
            { etiqueta: 'Editar', icono: Pencil, onSelect: () => abrirEdicion(f) },
            { etiqueta: f.estado ? 'Inactivar' : 'Activar', icono: Power, destructiva: f.estado, separadorAntes: true, onSelect: () => cambiarEstado(f) },
          ]}
          vacio={<EmptyState icon={Building2} title="No hay empresas" description="Cree la primera empresa con el botón Nueva empresa." />}
        />
      )}

      <FormDialog
        abierto={dialogo !== null}
        onAbiertoChange={(a) => !a && setDialogo(null)}
        titulo={dialogo?.modo === 'edicion' ? `Editar ${String(dialogo.fila['nombreEmisor'] ?? '')}` : 'Nueva empresa'}
        descripcion="Datos de la empresa y de su base en SAE."
        contexto="Empresas"
        ancho="lg"
        ocupado={guardar.isPending}
        onSubmit={enviar}
        pie={
          <>
            <Button variant="outline" type="button" onClick={() => setDialogo(null)}>Cancelar</Button>
            <Button type="submit" disabled={guardar.isPending}>{dialogo?.modo === 'alta' ? 'Crear empresa' : 'Guardar'}</Button>
          </>
        }
      >
        {aviso && <p role="alert" className="text-destructive text-sm">{aviso}</p>}
        <div className="grid grid-cols-2 gap-4">
          <Campo id="e-certificador" etiqueta="Certificador">
            <select id="e-certificador" required className="bg-background border-border h-9 w-full rounded-md border px-2 text-sm" value={form.idCertificador} onChange={(e) => setForm({ ...form, idCertificador: e.target.value })}>
              <option value="">Seleccione…</option>
              {(certificadores.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </Campo>
          {campo('nit', 'Nit')}
          {campo('nombreEmisor', 'Nombre')}
          {campo('direccion', 'Dirección')}
          {campo('municipio', 'Municipio')}
          {campo('provincia', 'Provincia')}
          {campo('telefono', 'Teléfono')}
          {campo('carpetaDTE', 'Carpeta DTE')}
          {campo('nombreEmpreSae', 'Base SAE (ej. SAE80Empre01)')}
          {campo('sufijoTabla', 'Sufijo de tablas SAE (2 dígitos)')}
        </div>
      </FormDialog>
    </>
  )
}
