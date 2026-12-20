import { useEffect, useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { Toaster } from './components/ui/sonner'
import { ThemeProvider } from './app/theme'
import { AppShell } from './app/shell/app-shell'
import { Login } from './paginas/Login'
import { CambiarClave } from './paginas/CambiarClave'
import { Documentos } from './paginas/Documentos'
import { Usuarios } from './paginas/Usuarios'
import { Roles } from './paginas/Roles'
import { Empresas } from './paginas/Empresas'
import { Sucursales } from './paginas/Sucursales'
import { Certificadores } from './paginas/Certificadores'
import { Clientes } from './paginas/Clientes'
import { Configuracion } from './paginas/Configuracion'
import { Logs } from './paginas/Logs'
import { SesionContexto, type SesionActual } from './sesion'

export function App() {
  const [sesion, setSesion] = useState<SesionActual | null | undefined>(undefined)

  const puente = typeof window.fel !== 'undefined'

  useEffect(() => {
    if (!puente) return
    void window.fel.sesion().then((s: SesionActual | null) => setSesion(s))
  }, [puente])

  if (!puente) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p role="alert" className="text-destructive text-sm">
          No se cargo el puente con el proceso principal. Reinicie la aplicacion.
        </p>
      </main>
    )
  }

  if (sesion === undefined) return null

  return (
    <ThemeProvider>
    <SesionContexto.Provider value={{ sesion, setSesion }}>
      <HashRouter>
        <Routes>
          <Route path="/login" element={sesion ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/cambiar-clave" element={sesion ? <CambiarClave /> : <Navigate to="/login" replace />} />
          <Route element={sesion ? <AppShell /> : <Navigate to="/login" replace />}>
            <Route path="/" element={<Documentos />} />
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/roles" element={<Roles />} />
            <Route path="/empresas" element={<Empresas />} />
            <Route path="/sucursales" element={<Sucursales />} />
            <Route path="/certificadores" element={<Certificadores />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/configuracion" element={<Configuracion />} />
            <Route path="/logs" element={<Logs />} />
          </Route>
        </Routes>
      </HashRouter>
      <Toaster />
    </SesionContexto.Provider>
    </ThemeProvider>
  )
}
