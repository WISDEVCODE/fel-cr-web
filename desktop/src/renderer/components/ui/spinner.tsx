import { LoaderCircleIcon } from "lucide-react";

import { cn } from "@/lib/utils";

// Indicador de trabajo en curso, con movimiento solo mientras la operación está pendiente. Va dentro del botón que
// lo lanzó, junto a su texto; el nombre accesible lo anuncia.
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LoaderCircleIcon
      data-slot="spinner"
      role="status"
      aria-label="Cargando"
      className={cn("ui-spinner size-4", className)}
      {...props}
    />
  );
}

export { Spinner };
