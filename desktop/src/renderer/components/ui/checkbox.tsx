
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";

import { cn } from "@/lib/utils";
import { useOcupado } from "@/components/ocupado";
import { CheckIcon, MinusIcon } from "lucide-react";

function Checkbox({ className, indeterminate, ...props }: CheckboxPrimitive.Root.Props) {
  const ocupado = useOcupado();
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground",
        // The box is 16 px; the `after` pseudo-element is the actual hit
        // area. At 40×32 that was fine for a mouse and too small for a
        // thumb — and the execution board is checkbox-driven on a phone.
        // `-inset-3.5` makes it 44×44, but only where the pointer is
        // coarse, so densely packed desktop table rows don't start
        // stealing clicks from the row above (docs/PLAN.md §B8).
        "pointer-coarse:after:-inset-3.5",
        className,
      )}
      indeterminate={indeterminate}
      {...props}
      disabled={props.disabled || ocupado}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        {/* Intermedio (algunas filas elegidas) se dibuja con guion, como en shadcn. */}
        {indeterminate ? <MinusIcon data-slot="checkbox-guion" /> : <CheckIcon data-slot="checkbox-check" />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
