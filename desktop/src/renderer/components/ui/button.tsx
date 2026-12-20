import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { isValidElement } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn, rendersNativeButton } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        // The four action semantics (docs/DECISIONS.md D-029). Two axes, and
        // both matter: the *hue* says what kind of change the button makes,
        // the *weight* says how important it is on this screen.
        //
        //   create  green   makes a record
        //   edit    blue    changes one
        //   destructive red removes one
        //   view    violet  reads, never writes
        //
        // Nothing here is filled — per the owner, a solid block of colour reads
        // as foreign against this palette. So weight is carried by the border
        // *colour*, not by a background:
        //
        //   bare name  → coloured border + coloured label   (primary)
        //   `-subtle`  → neutral border  + coloured label   (secondary)
        //
        // The subtle tier used to have no border at all, and in a toolbar
        // that read as a row of text links floating next to one real button
        // (the owner, 2026-08-07, on the run header: "estos botones deberian de
        // tener borde"). A neutral border makes it look like a button while
        // the coloured one still outranks it.
        //
        // The reason it *was* borderless still stands for icon-only secondary
        // buttons — a list row of those looks like three unrelated boxes — so
        // the two in members-table opt back out with `border-transparent`
        // rather than the whole tier paying for them.
        //
        // Both keep a transparent fill at rest, which is what holds the
        // label at ~8.5:1 on the plain surface; they only tint on hover. A
        // 15% resting tint (what `destructive` used to do) drops the label
        // under 4.5:1, and that is why it was failing AA.
        create:
          "border-create text-create hover:bg-create/10 focus-visible:border-create focus-visible:ring-create/40",
        "create-subtle":
          "border-border text-create hover:bg-create/10 focus-visible:border-create focus-visible:ring-create/40 dark:border-input",
        edit: "border-edit text-edit hover:bg-edit/10 focus-visible:border-edit focus-visible:ring-edit/40",
        "edit-subtle":
          "border-border text-edit hover:bg-edit/10 focus-visible:border-edit focus-visible:ring-edit/40 dark:border-input",
        destructive:
          "border-destructive text-destructive hover:bg-destructive/10 focus-visible:border-destructive focus-visible:ring-destructive/40",
        "destructive-subtle":
          "border-border text-destructive hover:bg-destructive/10 focus-visible:border-destructive focus-visible:ring-destructive/40 dark:border-input",
        view: "border-view text-view hover:bg-view/10 focus-visible:border-view focus-visible:ring-view/40",
        "view-subtle":
          "border-border text-view hover:bg-view/10 focus-visible:border-view focus-visible:ring-view/40 dark:border-input",
        link: "text-primary underline-offset-4 hover:underline",
      },
      // `pointer-coarse:` raises every size to the 44 px §B8 asks for on a
      // touch device, and leaves the dense desktop sizes alone. Doing it
      // here rather than per call site is the whole point: `sm` is used 46
      // times and `icon` 9 times, and the alternative is remembering a
      // height override on all 55 of them.
      //
      // `xs` and `icon-xs` are exempt: they exist for controls that sit
      // *inside* a line of text (the case editor's per-step actions), where
      // a 44 px box would break the line it belongs to. Their screens have
      // to solve reach some other way.
      size: {
        default:
          "h-8 gap-1.5 px-2.5 pointer-coarse:h-11 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] pointer-coarse:h-11 pointer-coarse:px-3 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 pointer-coarse:h-11 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8 pointer-coarse:size-11",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] pointer-coarse:size-11 in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9 pointer-coarse:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

// Un enlace con aspecto de botón sigue siendo un enlace. Base UI le pone
// role="button" a cualquier elemento que reciba en `render`, y un lector de
// pantalla anunciaría "botón" para algo que navega. Cuando `render` no es un
// <button> real, se renderiza con useRender: mismas clases, semántica propia.
function Button({
  className,
  variant = "default",
  size = "default",
  render,
  nativeButton,
  disabled,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const bloqueado = Boolean(disabled);
  const clases = cn(buttonVariants({ variant, size, className }), bloqueado && 'pointer-events-none opacity-50');
  const esNativo = nativeButton ?? rendersNativeButton(render, true);

  if (render && !esNativo && isValidElement(render)) {
    return (
      <ButtonAsElement
        render={render}
        className={clases}
        {...(props as React.ComponentProps<"a">)}
        aria-disabled={bloqueado || undefined}
        tabIndex={bloqueado ? -1 : props.tabIndex}
        onClick={(e) => {
          if (bloqueado) { e.preventDefault(); e.stopPropagation(); return }
          (props as React.ComponentProps<'a'>).onClick?.(e);
        }}
      />
    );
  }

  return (
    <ButtonPrimitive
      data-slot="button"
      className={clases}
      render={render}
      nativeButton={esNativo}
      {...props}
      disabled={bloqueado}
    />
  );
}

function ButtonAsElement({
  render,
  ...props
}: React.ComponentProps<"a"> & { render: React.ReactElement }) {
  return useRender({
    render,
    props: mergeProps<"a">({ "data-slot": "button" } as React.ComponentProps<"a">, props),
  });
}

export { Button, buttonVariants };
