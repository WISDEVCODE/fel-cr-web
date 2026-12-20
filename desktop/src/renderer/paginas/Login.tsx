import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthBackdrop } from '@/components/brand/auth-backdrop'
import { MarcaFel } from '@/components/brand/logo-mark'
import { VersionApp } from '@/components/version-app'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SesionActual } from '../sesion'
import { useSesion } from '../sesion'

export function Login() {
  const navegar = useNavigate()
  const { setSesion } = useSesion()
  const [servidor, setServidor] = useState('')
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)

  async function entrar(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setOcupado(true)
    try {
      if (servidor.trim() !== '') {
        const g = await window.fel.servidor.guardar(servidor.trim())
        if (!g.ok) return setError(g.mensaje ?? 'Dirección no válida.')
      }
      const r = await window.fel.login(usuario, clave)
      if (!r.ok) return setError(r.error.mensaje)
      const s = r.sesion as SesionActual
      setSesion(s)
      navegar(s.debeCambiarClave ? '/cambiar-clave' : '/', { replace: true })
    } finally {
      setOcupado(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <AuthBackdrop />
      <section className="bg-card/80 border-border relative z-10 flex w-full max-w-[420px] flex-col gap-8 rounded-2xl border p-8 shadow-xl backdrop-blur">
        <MarcaFel />
        <VersionApp className="text-center" />
        <form onSubmit={entrar} className="flex flex-col gap-4">
          <div className="space-y-2">
            <Label htmlFor="servidor">Servidor</Label>
            <Input id="servidor" placeholder="http://127.0.0.1:5180" value={servidor} onChange={(e) => setServidor(e.target.value)} className="h-11 rounded-xl px-3.5" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="usuario">Usuario</Label>
            <Input id="usuario" autoComplete="username" required value={usuario} onChange={(e) => setUsuario(e.target.value)} className="h-11 rounded-xl px-3.5" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="clave">Clave</Label>
            <Input id="clave" type="password" autoComplete="current-password" required value={clave} onChange={(e) => setClave(e.target.value)} className="h-11 rounded-xl px-3.5" />
          </div>
          {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
          <Button type="submit" className="h-11 w-full rounded-xl" disabled={ocupado}>
            {ocupado ? 'Ingresando…' : 'Ingresar'}
          </Button>
        </form>
      </section>
    </main>
  )
}
