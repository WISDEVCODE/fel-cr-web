import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// Label-over-value facts, in a grid that uses the width it has.
//
// The pattern this replaces was a one-column stack of short strings: a 12 px
// label, a three-word value, and 60% of the row left empty — the execution
// screen's Objective and Preconditions, the run header's Plan/Release/Build,
// a recorded result's who-and-when. Stacked, they read as a list of unrelated
// sentences and cost a screenful of scrolling to say six words.
//
// Two columns on a phone by default, because that is what makes the emptiness
// on the right into information density instead of margin. A fact whose value
// runs long asks for `span` and gets the full width back.
export function MetadataGrid({
  className,
  children,
  columns = 2,
}: {
  className?: string;
  children: ReactNode;
  columns?: 1 | 2;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-5",
        columns === 2 ? "grid-cols-2" : "grid-cols-1",
        className,
      )}
    >
      {children}
    </dl>
  );
}

export function MetadataItem({
  icon: Icon,
  label,
  children,
  span = false,
  className,
}: {
  icon?: LucideIcon;
  label: string;
  children: ReactNode;
  /** Take the whole row — for prose, or a value that would wrap badly. */
  span?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5 border-b border-border/60 pb-3 last:border-b-0", span && "col-span-full", className)}>
      <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        {Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}
        {label}
      </dt>
      <dd className="min-w-0 text-[13px] leading-relaxed font-medium wrap-anywhere whitespace-pre-line">{children}</dd>
    </div>
  );
}
