
import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

// A tappable option: one of a set in the filter drawer, one of many in the
// case editor's platform picker.
//
// Chips rather than a `<Select>` wherever the whole set fits on screen. A
// dropdown on a phone answers "which one is chosen" and hides "what are the
// choices" behind a tap — and on the filter drawer, *what can be filtered* is
// exactly the question the old stack of five unlabelled dropdowns couldn't
// answer. Chips show the set and the choice at once.
//
// The semantics are real, not painted on: a radio input for a single-choice
// group and a checkbox for a multi-select one, visually hidden inside the
// label, so the browser handles arrow-key roving, form association and the
// "selected" announcement. `relative` on the label is load-bearing — see the
// note in app-shell.tsx about absolute boxes escaping into the shell's
// scrollable overflow.
export function ChoiceChip({
  name,
  value,
  type = "radio",
  checked,
  onSelect,
  disabled,
  children,
  dot,
  className,
}: {
  name: string;
  value: string;
  type?: "radio" | "checkbox";
  checked: boolean;
  onSelect: (checked: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
  /** A catalog colour, shown as a dot — never as the text colour. */
  dot?: string | null;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative inline-flex cursor-pointer",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onSelect(event.target.checked)}
        className="peer sr-only"
      />
      <span
        className={cn(
          // 44 px on touch, 32 in a dense desktop drawer — the same split
          // Button and Input make with `pointer-coarse`.
          "flex min-h-8 w-full items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm transition-colors pointer-coarse:min-h-11",
          "hover:bg-accent hover:text-accent-foreground",
          "peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
          // Nested, so it can't be its own `peer-checked:` target — the
          // variant compiles to a sibling combinator.
          "peer-checked:border-brand peer-checked:bg-brand/10 peer-checked:font-medium peer-checked:text-foreground",
          // The tick belongs to the checked state, and it is nested inside
          // this span rather than a sibling of the input — so the variant has
          // to be composed here, where `peer-checked:` still resolves.
          "peer-checked:[&_[data-slot=chip-check]]:scale-100 peer-checked:[&_[data-slot=chip-check]]:opacity-100",
        )}
      >
        {dot && (
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: dot }}
          />
        )}
        <span className="min-w-0 flex-1 truncate text-left">{children}</span>
        {/* The redundant cue. A chip that differs from its neighbours only by
            a tinted border is a chip whose state is carried by colour alone
            (WCAG 1.4.1) — and on a coloured palette bed the tint is subtle. */}
        <Check
          aria-hidden
          data-slot="chip-check"
          className="size-4 shrink-0 scale-75 text-brand opacity-0 transition-[opacity,scale] duration-150 motion-reduce:transition-none"
        />
      </span>
    </label>
  );
}
