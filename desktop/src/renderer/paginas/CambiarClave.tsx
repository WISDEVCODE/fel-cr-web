import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthBackdrop } from '@/components/brand/auth-backdrop'
import { MarcaFel } from '@/components/brand/logo-mark'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { pedir } from '../api'
import { useSesion } from '../sesion'

export function CambiarClave() {
  const navegar = useNavigate()
  const { sesion, setSesion } = useSesion()
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [repetir, setRepetir] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function guardar(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (nueva !== repetir) return setError('La clave nueva y su repetición no coinciden.')
    const r = await pedir<unknown>('POST', '/auth/cambiar-clave', { claveActual: actual, claveNueva: nueva })
    if (!r.ok) return setError(r.error.mensaje)
    setSesion(await window.fel.sesion())
    navegar('/', { replace: true })
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center p-6">
      <AuthBackdrop />
      <section className="bg-card/80 border-border relative z-10 flex w-full max-w-[420px] flex-col gap-8 rounded-2xl border p-8 shadow-xl backdrop-blur">
        <MarcaFel />
        <div className="space-y-1 text-center">
          <h2 className="text-lg font-semibold">Cambie su clave</h2>
          <p className="text-muted-foreground text-sm">{sesion?.usuario}: debe cambiar la clave inicial antes de continuar.</p>
        </div>
        <form onSubmit={guardar} className="flex flex-col gap-4">
          <div className="space-y-2">
            <Label htmlFor="actual">Clave actual</Label>
            <Input id="actual" type="password" autoComplete="current-password" required value={actual} onChange={(e) => setActual(e.target.value)} className="h-11 rounded-xl px-3.5" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nueva">Clave nueva (8 caracteres o más)</Label>
            <Input id="nueva" type="password" autoComplete="new-password" required value={nueva} onChange={(e) => setNueva(e.target.value)} className="h-11 rounded-xl px-3.5" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="repetir">Repita la clave nueva</Label>
            <Input id="repetir" type="password" autoComplete="new-password" required value={repetir} onChange={(e) => setRepetir(e.target.value)} className="h-11 rounded-xl px-3.5" />
          </div>
          {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
          <Button type="submit" className="h-11 w-full rounded-xl">Guardar clave</Button>
        </form>
      </section>
    </main>
  )
}
