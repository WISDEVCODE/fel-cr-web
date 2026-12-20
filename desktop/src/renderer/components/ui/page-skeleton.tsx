import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// The vocabulary every `loading.tsx` in the app is built from (docs/PLAN.md
// §B5 9A). Two rules make these worth having as primitives rather than as
// 18 hand-rolled fallbacks:
//
// 1. A loading state must occupy the *same box* as the screen it precedes —
//    same container width, same padding, same vertical rhythm — or the
//    content jumps when it arrives, which is the layout shift §B8 budgets
//    against.
// 2. It must say nothing to a screen reader beyond "loading". The grey
//    blocks are decoration; `PageSkeleton` marks them `aria-hidden` and
//    carries a single live region instead.

const CONTAINER_WIDTHS = {
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
} as const;

export type SkeletonWidth = keyof typeof CONTAINER_WIDTHS;

export function PageSkeleton({
  width = "6xl",
  label = "Cargando",
  children,
}: {
  /** Must match the `max-w-*` of the page this stands in for. */
  width?: SkeletonWidth;
  /** Qué se está cargando, p. ej. "Cargando documentos". Solo para lectores de pantalla. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex w-full flex-col gap-6", CONTAINER_WIDTHS[width])}>
      <span role="status" className="sr-only">
        {label}
      </span>
      <div aria-hidden className="flex flex-col gap-6">
        {children}
      </div>
    </div>
  );
}

/** Breadcrumb row, for detail screens that render one. */
export function SkeletonBreadcrumb() {
  return (
    <div className="flex items-center gap-2">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-4 w-3" />
      <Skeleton className="h-4 w-24" />
    </div>
  );
}

/** Title + subtitle, with the primary action's slot held open on the right. */
export function SkeletonHeader({ action = true }: { action?: boolean }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-64 max-w-full" />
      </div>
      {action && <Skeleton className="h-7 w-28 shrink-0" />}
    </div>
  );
}

/** The filter bar: `count` dropdowns, optionally preceded by a search box. */
export function SkeletonFilters({
  count = 3,
  search = true,
}: {
  count?: number;
  search?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {search && <Skeleton className="h-9 w-full sm:w-64" />}
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-9 w-full sm:w-36" />
      ))}
    </div>
  );
}

/** Dashboard stat tiles. */
export function SkeletonTiles({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex flex-col gap-2 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
        >
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-14" />
        </div>
      ))}
    </div>
  );
}

/**
 * A panel whose body is a chart. Deliberately *not* SkeletonPanel with more
 * lines: a chart is one tall block, and standing in for it with four text
 * rules would collapse to a fifth of the height the moment the data lands.
 */
export function SkeletonChartPanel({
  height = 224,
  className,
}: {
  /** Match the chart's own height, in px, so nothing shifts on arrival. */
  height?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10",
        className,
      )}
    >
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3 w-44 max-w-full" />
      </div>
      <Skeleton className="w-full" style={{ height }} />
    </div>
  );
}

// One shape for both list layouts: the desktop table and the mobile card
// stack are the same rows at different densities, so a row of "identifier ·
// title · trailing badge" reads correctly either way. Guessing more
// precisely than that would be guessing wrong on half the screens.
export function SkeletonRows({ rows = 8 }: { rows?: number }) {
  return (
    <div className="flex flex-col divide-y rounded-lg border">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <Skeleton className="h-4 w-16 shrink-0" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-16 shrink-0 rounded-4xl" />
        </div>
      ))}
    </div>
  );
}

/** A grid of link cards — the settings index and the project chooser. */
export function SkeletonCards({ count = 4, columns = 2 }: { count?: number; columns?: 1 | 2 }) {
  return (
    <div className={cn("grid gap-4", columns === 2 && "sm:grid-cols-2")}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-lg border p-6">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

/** A bordered content section: heading plus `lines` lines of text. */
export function SkeletonPanel({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-lg border p-4", className)}>
      <Skeleton className="h-4 w-24" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-4", i === lines - 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}

/** Label/control pairs, then the submit row. */
export function SkeletonForm({ fields = 4 }: { fields?: number }) {
  return (
    <div className="flex flex-col gap-5">
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
      <div className="flex gap-2">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  );
}
