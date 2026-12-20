import { cn } from "@/lib/utils";

// La silueta conserva el espacio del contenido. Su movimiento suave respeta prefers-reduced-motion;
// el estado lo anuncia el role="status" de quien lo usa.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" className={cn("ui-skeleton-loading rounded-md bg-muted", className)} {...props} />;
}

export { Skeleton };
