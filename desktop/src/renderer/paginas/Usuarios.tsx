import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Power, UserPlus, Users } from 'lucide-react'
import { FormDialog } from '@/components/form-dialog'
import { Campo } from '@/components/campo'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { TablaFel } from '@/components/tabla-fel'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Rol, Usuario } from '@shared/contrato'
import { pedir } from '../api'

export function Usuarios() {
  const cliente = useQueryClient()
  const [abierto, setAbierto] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [nuevo, setNuevo] = useState({ userName: '', nombre: '', idRole: 0, clave: '' })

  const usuarios = useQuery({
    queryKey: ['usuarios'],
    queryFn: async () => {
      const r = await pedir<Usuario[]>('GET', '/users/')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })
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
      const r = await pedir<unknown>('POST', '/users/', {
        userName: nuevo.userName,
        idRol: nuevo.idRole,
        nombre: nuevo.nombre,
        clave: nuevo.clave,
      })
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: () => {
      setAviso('Usuario creado.')
      setAbierto(false)
      setNuevo({ userName: '', nombre: '', idRole: 0, clave: '' })
      void cliente.invalidateQueries({ queryKey: ['usuarios'] })
    },
    onError: (e) => setAviso(e.message),
  })

  const cambiarEstado = useMutation({
    mutationFn: async (u: Usuario) => {
      const r = await pedir<unknown>('PUT', `/users/${u.id}`, { idRol: u.idRole, nombre: u.nombre, estado: !u.estado })
      if (!r.ok) throw new Error(r.error.mensaje)
    },
    onSuccess: () => void cliente.invalidateQueries({ queryKey: ['usuarios'] }),
    onError: (e) => setAviso(e.message),
  })

  function enviar(e: FormEvent) {
    e.preventDefault()
    setAviso(null)
    crear.mutate()
  }

  return (
    <>
      <PageHeader
        titulo="Usuarios"
        descripcion="Personas que ingresan al sistema y el rol que tiene cada una."
        icono={Users}
        contexto="Administración"
        acciones={
          <Button onClick={() => setAbierto(true)}>
            <UserPlus aria-hidden /> Nuevo usuario
          </Button>
        }
      />

      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      {usuarios.isError && <ErrorState error={usuarios.error} onReintentar={() => usuarios.refetch()} />}

      {!usuarios.isError && (
        <TablaFel
          datos={usuarios.data ?? []}
          cargando={usuarios.isPending}
          claveFila={(u) => String(u.id)}
          nombreFila={(u) => u.userName}
          columnas={[
            { titulo: 'Usuario', celda: (u) => u.userName },
            { titulo: 'Nombre', celda: (u) => u.nombre },
            { titulo: 'Rol', celda: (u) => u.nombreRol ?? '—' },
            { titulo: 'Estado', celda: (u) => (u.estado ? 'Activo' : 'Desactivado') },
          ]}
          acciones={(u) => [
            { etiqueta: u.estado ? 'Desactivar' : 'Activar', icono: Power, destructiva: u.estado, onSelect: () => cambiarEstado.mutate(u) },
          ]}
          vacio={<EmptyState icon={Users} title="No hay usuarios" description="Cree el primer usuario con el boton Nuevo usuario." />}
        />
      )}

      <FormDialog
        abierto={abierto}
        onAbiertoChange={setAbierto}
        titulo="Nuevo usuario"
        descripcion="La clave inicial debe cambiarla la persona en su primer ingreso."
        contexto="Usuarios"
        ocupado={crear.isPending}
        onSubmit={enviar}
        pie={
          <>
            <Button variant="outline" type="button" onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button type="submit" disabled={crear.isPending}>Crear usuario</Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Campo id="u-usuario" etiqueta="Usuario">
            <Input id="u-usuario" required value={nuevo.userName} onChange={(e) => setNuevo({ ...nuevo, userName: e.target.value })} />
          </Campo>
          <Campo id="u-rol" etiqueta="Rol">
            <select id="u-rol" required className="bg-background border-border h-9 w-full rounded-md border px-2 text-sm" value={nuevo.idRole || ''} onChange={(e) => setNuevo({ ...nuevo, idRole: Number(e.target.value) })}>
              <option value="">Seleccione…</option>
              {(roles.data ?? []).filter((r) => r.estado).map((r) => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </select>
          </Campo>
          <Campo id="u-nombre" etiqueta="Nombre">
            <Input id="u-nombre" required value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
          </Campo>
          <div className="col-span-2">
            <Campo id="u-clave" etiqueta="Clave inicial (8 caracteres o más)">
              <Input id="u-clave" type="password" autoComplete="new-password" required value={nuevo.clave} onChange={(e) => setNuevo({ ...nuevo, clave: e.target.value })} />
            </Campo>
          </div>
        </div>
      </FormDialog>
    </>
  )
}
