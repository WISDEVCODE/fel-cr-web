import { Outlet, useLocation } from 'react-router'
import { useMonitorDeFirma, PUEDE_VER_DOCUMENTOS } from '../avisos-firma'
import { tiene, useSesion } from '../../sesion'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { TransicionPagina } from '@/lib/motion'
import { AppSidebar } from './app-sidebar'
import { Breadcrumbs } from './breadcrumbs'
import { ThemeToggle } from './theme-toggle'

// El shell de Signa: barra superior de vidrio con migas y tema, barra lateral flotante y el contenido en un <main>.
// Quedan fuera (no aplican a FELCR todavia): notificaciones, paleta de comandos, barra de estado y actualizaciones.

export function AppShell() {
  const { pathname } = useLocation()
  const { sesion } = useSesion()
  useMonitorDeFirma(tiene(sesion, PUEDE_VER_DOCUMENTOS))

  return (
    <SidebarProvider className="min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:ring-3 focus:ring-ring/50"
      >
        Saltar al contenido
      </a>
      <header className="vidrio sticky top-0 z-30 flex h-(--shell-header-height) w-full shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1.5 md:hidden" />
        <Separator orientation="vertical" className="data-vertical:h-4 data-vertical:self-auto md:hidden" />
        <Breadcrumbs />
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
      </header>
      <div className="flex w-full min-w-0 flex-1">
        <AppSidebar />
        <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6 p-4 outline-none md:p-8">
          <TransicionPagina key={pathname} className="flex min-w-0 flex-col gap-6">
            <Outlet />
          </TransicionPagina>
        </main>
      </div>
    </SidebarProvider>
  )
}
