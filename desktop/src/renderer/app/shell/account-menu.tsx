import { ChevronsUpDown, LogOut, Server } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar'
import { useSesion } from '../../sesion'

/** Hasta dos iniciales del usuario (o su primera letra). */
export function iniciales(nombre: string) {
  const partes = nombre.trim().split(/[\s._-]+/).filter(Boolean)
  return (partes.length > 1 ? partes.slice(0, 2).map((p) => p[0]).join('') : nombre.slice(0, 2)).toUpperCase()
}

/** Pie de la barra lateral: usuario, rol y servidor conectado, y cerrar sesion. */
export function AccountMenu() {
  const { sesion, setSesion } = useSesion()
  const navigate = useNavigate()
  const { isMobile } = useSidebar()
  const [servidor, setServidor] = useState('')

  useEffect(() => {
    void window.fel.servidor.obtener().then(setServidor)
  }, [])

  if (!sesion) return null
  const { usuario, rol } = sesion

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                aria-label={`Menú de cuenta de ${usuario}`}
                className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              />
            }
          >
            <Avatar className="size-8 rounded-lg">
              <AvatarFallback className="rounded-lg bg-brand/15 text-xs font-medium text-brand">{iniciales(usuario)}</AvatarFallback>
            </Avatar>
            <span className="grid min-w-0 flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{usuario}</span>
              <span className="truncate text-xs text-muted-foreground">{rol || 'Sin rol'}</span>
              <span className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
                <Server aria-hidden className="size-3 shrink-0" />
                <span className="truncate">{servidor}</span>
              </span>
            </span>
            <ChevronsUpDown aria-hidden className="ml-auto shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-60" side={isMobile ? 'bottom' : 'right'} align="end" sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5 font-normal">
                <span className="text-sm font-medium text-foreground">{usuario}</span>
                <span className="text-xs text-muted-foreground">{rol || 'Sin rol'} · {servidor}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={async () => {
                  await window.fel.logout()
                  setSesion(null)
                  navigate('/login', { replace: true })
                }}
              >
                <LogOut aria-hidden />
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
