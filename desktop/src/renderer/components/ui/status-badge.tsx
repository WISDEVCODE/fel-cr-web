import { CircleCheck, CircleSlash, PauseCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

// On/off states, wherever one is shown: a member's account, a platform, an
// environment, a result type.
//
// All three used to be a grey `secondary` badge, which is the one thing a
// status column must not be — "Active" and "Deactivated" carried identical
// weight, so the column answered a question nobody could read the answer to.
// Each state now has a hue, an icon and a shape, in that order of subtlety:
//
//   active       green, filled dot     in use
//   inactive     amber, pause          switched off on purpose, reversible
//   deactivated  red, slash            locked out
//
// Green and red are the pair a colour-blind reader is least able to
// separate, which is exactly why the icons differ in *silhouette* rather
// than in hue, and why the word is always present (WCAG 1.4.1).
const STATUS: Record<StatusTone, { icon: LucideIcon; className: string }> = {
  active: {
    icon: CircleCheck,
    className: "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  inactive: {
    icon: PauseCircle,
    className: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  deactivated: {
    icon: CircleSlash,
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

export type StatusTone = "active" | "inactive" | "deactivated";

export function StatusBadge({
  tone,
  label,
  className,
}: {
  tone: StatusTone;
  label: string;
  className?: string;
}) {
  const style = STATUS[tone];
  const Icon = style.icon;

  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs font-medium whitespace-nowrap",
        style.className,
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {label}
    </span>
  );
}
