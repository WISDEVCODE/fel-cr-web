import { ChevronLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { BanderaCostaRica, LogoMark } from '@/components/brand/logo-mark'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'
import { useSesion } from '../../sesion'
import { AccountMenu } from './account-menu'
import { VersionApp } from '@/components/version-app'
import { navPermitida, ubicacionDe } from './nav'

// La barra lateral de Signa (referencia visual §4: flotante, bajo la barra superior, contraíble a iconos) con los
// grupos de la matriz que la sesión puede ver (`navPermitida`). La página actual lleva el acento al 12 % y su texto en
// --sidebar-primary, nunca un fondo sólido.

const ACTIVO = 'data-active:bg-sidebar-primary/12 data-active:text-sidebar-primary data-active:font-medium hover:data-active:bg-sidebar-primary/16'

/** Contraer o expandir, pegado al borde del propio menú. */
function BotonAlternar() {
  const { state, toggleSidebar } = useSidebar()
  const colapsado = state === 'collapsed'
  const mac = typeof navigator !== 'undefined' && /Mac/.test(navigator.userAgent)
  const atajo = mac ? '⌘B' : 'Ctrl+B'
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label={colapsado ? 'Expandir el menú' : 'Contraer el menú'}
      title={`${colapsado ? 'Expandir el menú' : 'Contraer el menú'} (${atajo})`}
      className="absolute top-1/2 -right-1 z-20 hidden size-6 -translate-y-1/2 items-center justify-center rounded-full border border-sidebar-border bg-card text-muted-foreground shadow-(--sombra-flotante) transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:flex"
    >
      <ChevronLeft aria-hidden className={cn('size-3.5 transition-transform motion-reduce:transition-none', colapsado && 'rotate-180')} />
    </button>
  )
}

export function AppSidebar() {
  const { sesion } = useSesion()
  const { pathname } = useLocation()
  const actual = ubicacionDe(pathname)?.item.to
  const grupos = navPermitida(sesion?.permisos ?? [])

  return (
    <Sidebar collapsible="icon" variant="floating" style={{ top: 'var(--shell-header-height)', height: 'calc(100svh - var(--shell-header-height) - var(--shell-statusbar-height))' }}>
      <SidebarHeader className="border-b border-sidebar-border pb-2">
        <div className="flex min-w-0 items-center gap-2.5 px-1 py-1 group-data-[collapsible=icon]:px-0">
          <LogoMark size="sm" />
          <div className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="flex items-center gap-1.5 font-heading text-[15px] font-semibold tracking-[-0.02em]">
              FEL
              <BanderaCostaRica className="text-[0.75rem]" />
            </span>
            <span className="truncate text-[11px] text-muted-foreground">Facturación electrónica</span>
            <VersionApp className="text-[11px]" />
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Principal">
          {grupos.map((g) => (
            <SidebarGroup key={g.etiqueta}>
              <SidebarGroupLabel>{g.etiqueta}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {g.items.map((item) => {
                    const activo = item.to === actual
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          isActive={activo}
                          tooltip={item.etiqueta}
                          className={ACTIVO}
                          render={<Link to={item.to} aria-current={activo ? 'page' : undefined} />}
                        >
                          <item.icono aria-hidden strokeWidth={1.75} />
                          <span>{item.etiqueta}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border pt-2">
        <AccountMenu />
      </SidebarFooter>
      <SidebarRail />
      <BotonAlternar />
    </Sidebar>
  )
}
