import { ChevronRight } from 'lucide-react'
import { useLocation } from 'react-router'
import { ubicacionDe } from './nav'

/** Migas de la barra superior: grupo › pantalla. La última es la pantalla actual. */
export function Breadcrumbs() {
  const { pathname } = useLocation()
  const u = ubicacionDe(pathname)
  return (
    <nav aria-label="Migas de pan" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
      {u && (
        <>
          <span className="truncate">{u.grupo.etiqueta}</span>
          <ChevronRight aria-hidden className="size-3.5 shrink-0" />
          <span aria-current="page" className="truncate font-medium text-foreground">
            {u.item.etiqueta}
          </span>
        </>
      )}
    </nav>
  )
}
