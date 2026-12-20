
import * as React from "react";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { XIcon } from "lucide-react";

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "modal-overlay fixed inset-0 z-50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

// `responsive` is this app's addition to the four shadcn sides: a bottom
// sheet on a phone, a side panel from `sm` up.
//
// A right-hand drawer on a 375 px screen is a full-screen takeover that
// happens to slide in sideways — it reads as a broken page, not a panel.
// iOS answers this with a sheet that rises from the bottom edge and stops
// short of the top, so the thing you came from stays visible behind it and
// the context is never lost (Apple HIG, sheets). That's what this is.
type SheetSide = "top" | "right" | "bottom" | "left" | "responsive";

const SIDE_CLASSES: Record<SheetSide, string> = {
  top: "inset-x-0 top-0 h-auto border-b data-ending-style:-translate-y-10 data-starting-style:-translate-y-10",
  bottom:
    "inset-x-0 bottom-0 h-auto border-t data-ending-style:translate-y-10 data-starting-style:translate-y-10",
  left: "inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm data-ending-style:-translate-x-10 data-starting-style:-translate-x-10",
  right:
    "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm data-ending-style:translate-x-10 data-starting-style:translate-x-10",
  responsive: cn(
    // Phone: a bottom sheet. `85dvh` deliberately leaves the top of the page
    // showing — that gap is what tells you the sheet is a layer over the
    // screen you were on, not a navigation to somewhere else. `dvh` and not
    // `vh` so the mobile URL bar collapsing doesn't clip the footer.
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl border-t",
    "data-ending-style:translate-y-10 data-starting-style:translate-y-10",
    // Tablet and up: the side panel, and the vertical animation swaps for a
    // horizontal one so the motion still comes from the edge it belongs to.
    "sm:inset-y-0 sm:right-0 sm:left-auto sm:h-full sm:max-h-none sm:w-3/4 sm:max-w-lg",
    "sm:rounded-t-none sm:border-t-0 sm:border-l",
    "sm:data-ending-style:translate-x-10 sm:data-ending-style:translate-y-0",
    "sm:data-starting-style:translate-x-10 sm:data-starting-style:translate-y-0",
  ),
};

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: SheetSide;
  showCloseButton?: boolean;
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0",
          SIDE_CLASSES[side],
          className,
        )}
        {...props}
      >
        {/* The grabber. On iOS this bar is the signal that a sheet can be
            dragged away, so it only appears where the sheet actually behaves
            that way — never on the desktop side panel. It's a real close
            button, not decoration: an affordance that does nothing is worse
            than no affordance (HIG, swipe clarity). */}
        {side === "responsive" && (
          <SheetPrimitive.Close
            data-slot="sheet-grabber"
            aria-label="Cerrar filtros"
            className="group/grabber absolute inset-x-0 top-0 z-10 flex h-6 cursor-grab items-center justify-center outline-none sm:hidden"
          >
            <span
              aria-hidden
              className="h-1 w-9 rounded-full bg-muted-foreground/40 transition-colors group-hover/grabber:bg-muted-foreground/70 group-focus-visible/grabber:bg-ring"
            />
          </SheetPrimitive.Close>
        )}
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={<Button variant="ghost" className="absolute top-3 right-3" size="icon-sm" />}
          >
            <XIcon />
            <span className="sr-only">Cerrar</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        // The bottom inset keeps the footer clear of the home indicator when
        // the sheet is docked to the bottom edge; `max()` means it's a plain
        // p-4 everywhere that inset is zero.
        "mt-auto flex flex-col gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
        className,
      )}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-heading text-lg font-semibold tracking-tight text-foreground", className)}
      {...props}
    />
  );
}

function SheetDescription({ className, ...props }: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
