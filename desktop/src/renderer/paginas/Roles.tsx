import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Shield, ShieldPlus, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Campo } from '@/components/campo'
import { ErrorState } from '@/components/error-state'
import { FormDialog } from '@/components/form-dialog'
import { PageHeader } from '@/components/page-header'
import { TablaFel } from '@/components/tabla-fel'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Rol } from '@shared/contrato'
import { pedir } from '../api'

type Bandera = Exclude<keyof Rol, 'id' | 'nombre' | 'estado'>

const BANDERAS: { campo: Bandera; texto: string }[] = [
  { campo: 'canAccessUsers', texto: 'Modulo Usuarios' },
  { campo: 'canAccessRoles', texto: 'Modulo Roles' },
  { campo: 'canAccessCompanies', texto: 'Modulo Empresas' },
  { campo: 'canAccessCertifiers', texto: 'Modulo Certificadores' },
  { campo: 'canAccessLogs', texto: 'Modulo Logs' },
  { campo: 'canAccessConfigurations', texto: 'Modulo Configuracion' },
  { campo: 'puedeConsultar', texto: 'Modulo Consulta Documentos' },
  { campo: 'puedeAnular', texto: 'Anular' },
  { campo: 'puedeDescartar', texto: 'Reintentar y descartar' },
  { campo: 'puedeConsultarClientes', texto: 'Consultar clientes' },
  { campo: 'puedeCrearClientes', texto: 'Crear clientes' },
]

const SIN_PERMISOS: Record<Bandera, boolean> = {
  canAccessUsers: false, canAccessRoles: false, canAccessCompanies: false, canAccessCertifiers: false, canAccessLogs: false, canAccessConfigurations: false,
  puedeConsultar: false, puedeAnular: false, puedeDescartar: false, puedeConsultarClientes: false, puedeCrearClientes: false,
}

export function Roles() {
  const cliente = useQueryClient()
  const [abierto, setAbierto] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [aEliminar, setAEliminar] = useState<Rol | null>(null)
  const [editando, setEditando] = useState<Rol | null>(null)
  const [edicion, setEdicion] = useState({ nombre: '', banderas: SIN_PERMISOS })
  const [nombre, setNombre] = useState('')
  const [banderas, setBanderas] = useState<Record<Bandera, boolean>>(SIN_PERMISOS)

  const roles = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const r = await pedir<Rol[]>('GET', '/roles/')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })

  const crear = useMutation({
    mutationFn: async () => {
      const r = await pedir<unknown>('POST', '/roles/', { nombre, estado: true, ...banderas })
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: () => {
      setAviso('Rol creado.')
      setAbierto(false)
      setNombre('')
      setBanderas(SIN_PERMISOS)
      void cliente.invalidateQueries({ queryKey: ['roles'] })
    },
    onError: (e) => setAviso(e.message),
  })

  const eliminar = useMutation({
    mutationFn: async (rol: Rol) => {
      const r = await pedir<unknown>('DELETE', `/roles/${rol.id}`)
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: (_d, rol) => {
      setAviso(`Rol ${rol.nombre} eliminado.`)
      void cliente.invalidateQueries({ queryKey: ['roles'] })
    },
    onError: (e) => setAviso(e.message),
  })

  const editar = useMutation({
    mutationFn: async (rol: Rol) => {
      const r = await pedir<unknown>('PUT', `/roles/${rol.id}`, { nombre: edicion.nombre, estado: rol.estado, ...edicion.banderas })
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: () => {
      setAviso('Rol guardado.')
      setEditando(null)
      void cliente.invalidateQueries({ queryKey: ['roles'] })
    },
    onError: (e) => setAviso(e.message),
  })

  function abrirEdicion(rol: Rol) {
    setAviso(null)
    setEdicion({
      nombre: rol.nombre,
      banderas: {
        canAccessUsers: rol.canAccessUsers, canAccessRoles: rol.canAccessRoles, canAccessCompanies: rol.canAccessCompanies,
        canAccessCertifiers: rol.canAccessCertifiers, canAccessLogs: rol.canAccessLogs, canAccessConfigurations: rol.canAccessConfigurations, puedeConsultar: rol.puedeConsultar, puedeAnular: rol.puedeAnular,
        puedeDescartar: rol.puedeDescartar, puedeConsultarClientes: rol.puedeConsultarClientes, puedeCrearClientes: rol.puedeCrearClientes,
      },
    })
    setEditando(rol)
  }

  function enviarEdicion(e: FormEvent) {
    e.preventDefault()
    if (editando) editar.mutate(editando)
  }

  function enviar(e: FormEvent) {
    e.preventDefault()
    setAviso(null)
    crear.mutate()
  }

  return (
    <>
      <PageHeader
        titulo="Roles"
        descripcion="Lo que puede hacer cada rol dentro del sistema. Los cambios aplican en el siguiente ingreso de cada usuario."
        icono={Shield}
        contexto="Administración"
        acciones={
          <Button onClick={() => setAbierto(true)}>
            <ShieldPlus aria-hidden /> Nuevo rol
          </Button>
        }
      />

      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      {roles.isError && <ErrorState error={roles.error} onReintentar={() => roles.refetch()} />}

      {!roles.isError && (
        <TablaFel
          datos={roles.data ?? []}
          cargando={roles.isPending}
          claveFila={(r) => String(r.id)}
          nombreFila={(r) => r.nombre}
          columnas={[
            { titulo: 'Rol', celda: (r) => r.nombre },
            { titulo: 'Estado', celda: (r) => (r.estado ? 'Activo' : 'Desactivado') },
            {
              titulo: 'Permisos',
              // Texto corto y ajustable: la columna no empuja a Acciones fuera de la pantalla
              celda: (r) => {
                const activos = BANDERAS.filter((b) => r[b.campo])
                if (activos.length === 0) return <span className="text-muted-foreground">Ninguno</span>
                if (activos.length === BANDERAS.length) return <span>Todos los permisos ({activos.length})</span>
                return (
                  <span className="block max-w-xs text-xs leading-relaxed whitespace-normal" title={activos.map((b) => b.texto).join(', ')}>
                    {activos.map((b) => b.texto).join(' · ')}
                  </span>
                )
              },
            },
          ]}
          // El rol ADMIN es el que administra el sistema: no se elimina
          acciones={(r) => [
            // El rol ADMIN administra el sistema: no se modifica ni se elimina
            ...(r.nombre.toUpperCase() === 'ADMIN' ? [] : [
              { etiqueta: 'Editar', icono: Pencil, onSelect: () => abrirEdicion(r) },
              { etiqueta: 'Eliminar', icono: Trash2, destructiva: true, separadorAntes: true, onSelect: () => setAEliminar(r) },
            ]),
          ]}
          vacio={<EmptyState icon={Shield} title="No hay roles" description="Cree un rol para asignar permisos a los usuarios." />}
        />
      )}

      <FormDialog
        abierto={editando !== null}
        onAbiertoChange={(a) => !a && setEditando(null)}
        titulo={`Editar rol ${editando?.nombre ?? ''}`}
        descripcion="Los cambios de permisos aplican en el siguiente ingreso de cada usuario."
        contexto="Roles"
        ancho="lg"
        ocupado={editar.isPending}
        onSubmit={enviarEdicion}
        pie={
          <>
            <Button variant="outline" type="button" onClick={() => setEditando(null)}>Cancelar</Button>
            <Button type="submit" disabled={editar.isPending}>Guardar cambios</Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <Campo id="re-nombre" etiqueta="Nombre (hasta 25 caracteres)">
            <Input id="re-nombre" required maxLength={25} disabled={editando?.nombre.toUpperCase() === 'ADMIN'} value={edicion.nombre} onChange={(e) => setEdicion({ ...edicion, nombre: e.target.value })} />
          </Campo>
          <fieldset className="grid grid-cols-2 gap-3">
            <legend className="mb-2 text-sm font-medium">Permisos</legend>
            {BANDERAS.map((b) => (
              <label key={b.campo} className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="accent-primary size-4" checked={edicion.banderas[b.campo]} onChange={(e) => setEdicion({ ...edicion, banderas: { ...edicion.banderas, [b.campo]: e.target.checked } })} />
                {b.texto}
              </label>
            ))}
          </fieldset>
        </div>
      </FormDialog>

      <ConfirmDialog
        abierto={aEliminar !== null}
        onAbiertoChange={(a) => !a && setAEliminar(null)}
        titulo="Eliminar rol"
        descripcion={`El rol ${aEliminar?.nombre ?? ''} se eliminara. Si tiene usuarios asignados, el sistema no lo permitira.`}
        confirmar="Eliminar"
        variante="destructive"
        pendiente={eliminar.isPending}
        onConfirmar={() => {
          if (aEliminar) eliminar.mutate(aEliminar)
          setAEliminar(null)
        }}
      />

      <FormDialog
        abierto={abierto}
        onAbiertoChange={setAbierto}
        titulo="Nuevo rol"
        descripcion="Marque solo los permisos que el rol necesita."
        contexto="Roles"
        ancho="lg"
        ocupado={crear.isPending}
        onSubmit={enviar}
        pie={
          <>
            <Button variant="outline" type="button" onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button type="submit" disabled={crear.isPending}>Crear rol</Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <Campo id="r-nombre" etiqueta="Nombre (hasta 25 caracteres)">
            <Input id="r-nombre" required maxLength={25} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </Campo>
          <fieldset className="grid grid-cols-2 gap-3">
            <legend className="mb-2 text-sm font-medium">Permisos</legend>
            {BANDERAS.map((b) => (
              <label key={b.campo} className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="accent-primary size-4" checked={banderas[b.campo]} onChange={(e) => setBanderas({ ...banderas, [b.campo]: e.target.checked })} />
                {b.texto}
              </label>
            ))}
          </fieldset>
        </div>
      </FormDialog>
    </>
  )
}
