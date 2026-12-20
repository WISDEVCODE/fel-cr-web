import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Power, ShieldCheck } from 'lucide-react'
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
  nombre: '', nombreComercial: '', nitCertificador: '', endPoint: '', endPointImpresion: '', makeXmlEndpoint: '', sendXmlEndpoint: '', getDocumentEndpoint: '', getDgtResponseEndpoint: '',
  clienteId: '', urlToken: '', usuarioWs: '', passwordWs: '',
}
type Form = typeof VACIO

export function Certificadores() {
  const cliente = useQueryClient()
  const [editando, setEditando] = useState<Fila | null>(null)
  const [form, setForm] = useState<Form>(VACIO)
  const [aviso, setAviso] = useState<string | null>(null)

  const lista = useQuery({
    queryKey: ['certifiers'],
    queryFn: async () => {
      const r = await pedir<Fila[]>('GET', '/certifiers/')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })

  const guardar = useMutation({
    mutationFn: async ({ id, datos }: { id: number; datos: Record<string, unknown> }) => {
      const r = await pedir<unknown>('PUT', `/certifiers/${id}`, datos)
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: () => {
      setAviso('Certificador guardado.')
      setEditando(null)
      void cliente.invalidateQueries({ queryKey: ['certifiers'] })
    },
    onError: (e) => setAviso(e.message),
  })

  const aForm = (f: Fila): Form => ({
    nombre: String(f['nombre'] ?? ''),
    nombreComercial: String(f['nombreComercial'] ?? ''),
    nitCertificador: String(f['nitCertificador'] ?? ''),
    endPoint: String(f['endPoint'] ?? ''),
    endPointImpresion: String(f['endPointImpresion'] ?? ''),
    makeXmlEndpoint: String(f['makeXmlEndpoint'] ?? ''),
    sendXmlEndpoint: String(f['sendXmlEndpoint'] ?? ''),
    getDocumentEndpoint: String(f['getDocumentEndpoint'] ?? ''),
    getDgtResponseEndpoint: String(f['getDgtResponseEndpoint'] ?? ''),
    clienteId: String(f['clienteId'] ?? ''),
    urlToken: String(f['urlToken'] ?? ''),
    usuarioWs: '',
    passwordWs: '',
  })

  function abrirEdicion(f: Fila) {
    setEditando(f)
    setAviso(null)
    setForm(aForm(f))
  }

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (!editando) return
    guardar.mutate({ id: editando.id, datos: { ...form, estado: editando.estado } })
  }

  function cambiarEstado(f: Fila) {
    setAviso(null)
    guardar.mutate({ id: f.id, datos: { ...aForm(f), estado: !f.estado } })
  }

  const campo = (clave: keyof Form, texto: string, tipo = 'text') => (
    <Campo id={`c-${clave}`} etiqueta={texto}>
      <Input id={`c-${clave}`} type={tipo} value={form[clave]} onChange={(e) => setForm({ ...form, [clave]: e.target.value })} />
    </Campo>
  )

  return (
    <>
      <PageHeader
        titulo="Certificadores"
        descripcion="Proveedores de certificación. El usuario y la clave del certificador solo se escriben: no se muestran."
        icono={ShieldCheck}
        contexto="Administración"
      />
      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      {lista.isError && <ErrorState error={lista.error} onReintentar={() => lista.refetch()} />}
      {!lista.isError && (
        <TablaFel
          datos={lista.data ?? []}
          cargando={lista.isPending}
          claveFila={(f) => String(f.id)}
          nombreFila={(f) => String(f['nombre'] ?? '')}
          columnas={[
            { titulo: 'Nombre', celda: (f) => String(f['nombre'] ?? '') },
            { titulo: 'Nombre comercial', celda: (f) => String(f['nombreComercial'] || '—') },
            { titulo: 'Estado', celda: (f) => <EstadoActivo activo={f.estado} /> },
          ]}
          acciones={(f) => [
            { etiqueta: 'Editar', icono: Pencil, onSelect: () => abrirEdicion(f) },
            { etiqueta: f.estado ? 'Inactivar' : 'Activar', icono: Power, destructiva: f.estado, separadorAntes: true, onSelect: () => cambiarEstado(f) },
          ]}
          vacio={<EmptyState icon={ShieldCheck} title="No hay certificadores" />}
        />
      )}

      <FormDialog
        abierto={editando !== null}
        onAbiertoChange={(a) => !a && setEditando(null)}
        titulo={`Editar ${editando ? String(editando['nombre'] ?? '') : ''}`}
        descripcion="Deje usuario y clave en blanco para conservar los actuales."
        contexto="Certificadores"
        ancho="lg"
        ocupado={guardar.isPending}
        onSubmit={enviar}
        pie={
          <>
            <Button variant="outline" type="button" onClick={() => setEditando(null)}>Cancelar</Button>
            <Button type="submit" disabled={guardar.isPending}>Guardar</Button>
          </>
        }
      >
        {aviso && <p role="alert" className="text-destructive text-sm">{aviso}</p>}
        <div className="grid grid-cols-2 gap-4">
          {campo('nombre', 'Nombre')}
          {campo('nombreComercial', 'Nombre comercial')}
          {campo('nitCertificador', 'Identificación del certificador')}
          <div className="col-span-2">{campo('endPoint', 'URL de API de recepción / firma')}</div>
          <div className="col-span-2">{campo('urlToken', 'URL para obtener el token (IdP)')}</div>
          {campo('clienteId', 'Client ID')}
          <div className="col-span-2">{campo('makeXmlEndpoint', 'URL para armar el XML')}</div>
          <div className="col-span-2">{campo('sendXmlEndpoint', 'URL para enviar el XML')}</div>
          <div className="col-span-2">{campo('getDocumentEndpoint', 'URL de consulta de documento')}</div>
          <div className="col-span-2">{campo('getDgtResponseEndpoint', 'URL de consulta ante Hacienda (DGT)')}</div>
          <div className="col-span-2">{campo('endPointImpresion', 'URL de impresión (PDF)')}</div>
          {campo('usuarioWs', 'Usuario del certificador (solo escritura)')}
          {campo('passwordWs', 'Clave del certificador (solo escritura)', 'password')}
        </div>
      </FormDialog>
    </>
  )
}
