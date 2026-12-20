import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { PortalIllustration } from '@/components/brand/portal-illustration'
import { IconTile } from '@/components/icon-tile'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  nivelTitulo = 2,
  ilustracion = 'busqueda',
}: {
  icon?: LucideIcon;
  title: string;
  // ReactNode, not string: the "nothing matches your filters" variant of
  // this state usually wants a "Clear them" link inside the sentence rather
  // than a button underneath it.
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  nivelTitulo?: 1 | 2;
  ilustracion?: 'busqueda' | 'conexion' | 'seguridad';
}) {
  const Heading = nivelTitulo === 1 ? 'h1' : 'h2'
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-xl border bg-card px-5 py-8 text-center",
        className,
      )}
    >
      {/* Decorative: the title already says what's missing, and an
          unnamed <svg> otherwise reads as a stray graphic. */}
      <div className="relative">
        <PortalIllustration variante={ilustracion} className="w-40 opacity-80" />
        {Icon && <IconTile icono={Icon} size="sm" className="absolute right-2 bottom-2 bg-card" />}
      </div>
      <div className="max-w-md space-y-2">
        <Heading className={cn('font-heading font-semibold tracking-tight', nivelTitulo === 1 ? 'text-2xl' : 'text-base')}>{title}</Heading>
        {description && <div className="text-[13px] leading-relaxed text-muted-foreground">{description}</div>}
      </div>
      {action}
    </div>
  );
}
