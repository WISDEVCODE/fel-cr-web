import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Database, KeyRound, Settings, Timer } from 'lucide-react'
import { Campo } from '@/components/campo'
import { ErrorState } from '@/components/error-state'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { pedir } from '../api'

interface Resumen {
  servidor: string | null
  usuarioSql: string
  nit: string | null
  nombreCliente: string | null
  fechaVencimiento: string | null
  sistema: string | null
  syncTime: number
}

function Seccion({ titulo, descripcion, icono: Icono, children }: { titulo: string; descripcion: string; icono: typeof Database; children: React.ReactNode }) {
  return (
    <section className="border-border bg-card flex flex-col gap-4 rounded-xl border p-5">
      <header className="flex items-start gap-3">
        <Icono aria-hidden className="text-muted-foreground mt-0.5 size-5" />
        <div>
          <h2 className="font-medium">{titulo}</h2>
          <p className="text-muted-foreground text-sm">{descripcion}</p>
        </div>
      </header>
      {children}
    </section>
  )
}

/** Conectividad con SQL Server, llave del sistema (token) y tiempo de sincronización (lo que tenía la WPF). */
export function Configuracion() {
  const cliente = useQueryClient()
  const [aviso, setAviso] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [usuarioSql, setUsuarioSql] = useState('')
  const [claveSql, setClaveSql] = useState('')
  const [token, setToken] = useState('')
  const [sync, setSync] = useState<number | null>(null)

  const config = useQuery({
    queryKey: ['config'],
    queryFn: async () => {
      const r = await pedir<Resumen>('GET', '/config/')
      if (!r.ok) throw new Error(r.error.mensaje)
      return r.datos
    },
  })
  const version = useQuery({
    queryKey: ['version-servicio'],
    queryFn: async () => {
      const r = await pedir<{ version: string }>('GET', '/health')
      return r.ok ? r.datos.version : null
    },
  })

  const ejecutar = useMutation({
    mutationFn: async (p: { ruta: string; metodo: 'POST' | 'PUT'; cuerpo?: unknown; mensajeOk: string }) => {
      const r = await pedir<unknown>(p.metodo, p.ruta, p.cuerpo)
      if (!r.ok) throw new Error(r.error.mensaje)
      return p.mensajeOk
    },
    onSuccess: (mensaje) => {
      setError(null)
      setAviso(mensaje)
      setClaveSql('')
      void cliente.invalidateQueries({ queryKey: ['config'] })
    },
    onError: (e) => {
      setAviso(null)
      setError(e.message)
    },
  })

  function probar() {
    ejecutar.mutate({ ruta: '/config/prueba', metodo: 'POST', mensajeOk: 'Conexión exitosa con la base FELCR.' })
  }

  function guardarSql(e: FormEvent) {
    e.preventDefault()
    ejecutar.mutate({ ruta: '/config/sql', metodo: 'PUT', cuerpo: { usuarioSql, claveSql }, mensajeOk: 'Conexión guardada.' })
  }

  // Solo hace falta el token nuevo: la conexión SQL y el tiempo de sincronización se conservan
  function actualizarToken(e: FormEvent) {
    e.preventDefault()
    ejecutar.mutate({ ruta: '/config/token', metodo: 'POST', cuerpo: { token: token.trim() }, mensajeOk: 'Llave del sistema actualizada.' })
    setToken('')
  }

  function guardarSync(e: FormEvent) {
    e.preventDefault()
    if (sync === null) return
    ejecutar.mutate({ ruta: '/config/aplicativo', metodo: 'PUT', cuerpo: { syncTime: sync }, mensajeOk: 'Tiempo de sincronización guardado.' })
    setSync(null)
  }

  if (config.isError) {
    return (
      <>
        <PageHeader titulo="Configuración" icono={Settings} contexto="Sistema" />
        <ErrorState error={config.error} onReintentar={() => config.refetch()} />
      </>
    )
  }

  const c = config.data

  return (
    <>
      <PageHeader
        titulo="Configuración"
        descripcion="Conexión con SQL Server, llave del sistema y tiempos. Las claves no se muestran."
        icono={Settings}
        contexto="Sistema"
      />

      {c && (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-4">
          <div><dt className="text-muted-foreground">Servidor SQL</dt><dd>{c.servidor ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">Usuario SQL</dt><dd>{c.usuarioSql || '—'}</dd></div>
          <div><dt className="text-muted-foreground">Cliente</dt><dd>{c.nombreCliente ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">NIT</dt><dd>{c.nit ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">Vence</dt><dd>{c.fechaVencimiento ?? '—'}</dd></div>
          <div><dt className="text-muted-foreground">Sincronización</dt><dd>{c.syncTime} s</dd></div>
          <div><dt className="text-muted-foreground">Versión del servicio</dt><dd>{version.data ?? '—'}</dd></div>
        </dl>
      )}

      {aviso && <p role="status" className="text-sm">{aviso}</p>}
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Seccion titulo="Conectividad con SQL Server" descripcion="Usuario y clave de la base FELCR. Se prueba la conexión antes de guardar." icono={Database}>
          <form onSubmit={guardarSql} className="flex flex-col gap-4">
            <Campo id="sql-usuario" etiqueta="Usuario">
              <Input id="sql-usuario" required value={usuarioSql} onChange={(e) => setUsuarioSql(e.target.value)} />
            </Campo>
            <Campo id="sql-clave" etiqueta="Clave (solo escritura)">
              <Input id="sql-clave" type="password" required value={claveSql} onChange={(e) => setClaveSql(e.target.value)} />
            </Campo>
            <div className="flex gap-2">
              <Button type="submit" disabled={ejecutar.isPending}>Guardar conexión</Button>
              <Button type="button" variant="outline" disabled={ejecutar.isPending} onClick={probar}>Probar conexión</Button>
            </div>
          </form>
        </Seccion>

        <Seccion titulo="Llave del sistema (token)" descripcion="Pegue el token nuevo. Se reemplazan los datos del cliente y la llave; la conexión SQL actual se conserva." icono={KeyRound}>
          <form onSubmit={actualizarToken} className="flex flex-col gap-4">
            <Campo id="tok" etiqueta="Token nuevo">
              <Textarea id="tok" rows={4} required value={token} onChange={(e) => setToken(e.target.value)} />
            </Campo>
            <Button type="submit" disabled={ejecutar.isPending || token.trim() === ''}>Actualizar token</Button>
          </form>
        </Seccion>

        <Seccion titulo="Aplicativo" descripcion="Cada cuántos segundos el servicio busca documentos pendientes (entre 5 y 3600)." icono={Timer}>
          <form onSubmit={guardarSync} className="flex items-end gap-3">
            <Campo id="sync" etiqueta="Tiempo de sincronización (segundos)">
              <Input id="sync" type="number" min={5} max={3600} value={sync ?? c?.syncTime ?? ''} onChange={(e) => setSync(Number(e.target.value))} className="w-40" />
            </Campo>
            <Button type="submit" disabled={ejecutar.isPending || sync === null}>Guardar</Button>
          </form>
        </Seccion>
      </div>
    </>
  )
}
