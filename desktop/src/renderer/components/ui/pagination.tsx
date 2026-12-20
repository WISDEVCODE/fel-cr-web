import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// El paginador de las listas con paginación de servidor. Adaptado de
// sfh-testman: la misma ventana de números con primera y última página
// siempre a mano, pero sin navegación propia. La lista dueña decide dónde
// vive la página (en Documentos, en la URL) y recibe el cambio por onPage.

/** Cuántos números se muestran antes de colapsar el centro. */
const VENTANA = 7;

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
  className?: string;
}) {
  const paginas = Math.max(1, Math.ceil(total / pageSize));
  const desde = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const hasta = Math.min(total, page * pageSize);

  return (
    <nav
      aria-label="Paginación"
      className={cn(
        "flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      {/* aria-live: al paginar cambian las filas sin que nada lo anuncie. */}
      <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
        {desde}–{hasta} de {total}
      </p>

      {paginas > 1 && (
        <ul className="flex items-center gap-1">
          <li>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 px-2"
              disabled={page <= 1}
              aria-label="Página anterior"
              onClick={() => onPage(page - 1)}
            >
              <ChevronLeft />
              <span className="hidden sm:inline">Anterior</span>
            </Button>
          </li>

          {ventanaDePaginas(page, paginas).map((entrada, i) =>
            entrada === "salto" ? (
              <li
                key={`salto-${i}`}
                aria-hidden
                className="flex size-8 items-center justify-center"
              >
                <MoreHorizontal className="size-4 text-muted-foreground" />
              </li>
            ) : (
              <li key={entrada}>
                <Button
                  variant={entrada === page ? "default" : "ghost"}
                  size="icon-sm"
                  className={cn("size-8 tabular-nums", entrada === page && "pointer-events-none")}
                  aria-label={`Página ${entrada}`}
                  aria-current={entrada === page ? "page" : undefined}
                  onClick={() => onPage(entrada)}
                >
                  {entrada}
                </Button>
              </li>
            ),
          )}

          <li>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 px-2"
              disabled={page >= paginas}
              aria-label="Página siguiente"
              onClick={() => onPage(page + 1)}
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ChevronRight />
            </Button>
          </li>
        </ul>
      )}
    </nav>
  );
}

// Los números a mostrar, con "salto" donde se colapsó un tramo. Ancho fijo
// para que el control no cambie de tamaño bajo el cursor al paginar.
export function ventanaDePaginas(page: number, paginas: number): (number | "salto")[] {
  if (paginas <= VENTANA) return Array.from({ length: paginas }, (_, i) => i + 1);

  const tramo = VENTANA - 4;
  let inicio = Math.max(2, page - Math.floor(tramo / 2));
  const fin = Math.min(paginas - 1, inicio + tramo - 1);
  inicio = Math.max(2, fin - tramo + 1);

  const centro: number[] = [];
  for (let n = inicio; n <= fin; n += 1) centro.push(n);

  return [
    1,
    ...(inicio > 2 ? (["salto"] as const) : []),
    ...centro,
    ...(fin < paginas - 1 ? (["salto"] as const) : []),
    paginas,
  ];
}
