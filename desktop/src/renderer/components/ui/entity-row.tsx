import { Link } from "react-router";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

// The mobile list vocabulary. Every list screen in this app renders a desktop
// table and, under `md`, a stack of rows — cases, plans, runs, the execution
// board, a plan's cases, the dashboard panels, the audit log. Those stacks had
// each been written separately, and it showed: the same field arrived as
// `text-sm font-medium` on one screen and `text-sm` on the next, the id was
// sometimes above the title and sometimes beside it, and only some of them
// reacted to a tap at all.
//
// This is not a card component with twelve props. It's the four typographic
// decisions those rows share, named once, so a screen composes its own layout
// and still lands in the same design language:
//
//   EntityRow      the surface — a hairline card that responds to a press
//   EntityEyebrow  the identifier above the title (TC-0001, RUN-0004)
//   EntityTitle    the one line the list is actually scanned by
//   EntityMeta     everything supporting it, separated by dots not commas
//
// Deliberately not "MobileEntityCard": these are used inside `md:hidden`
// blocks, but nothing about them is phone-only, and the plan detail screen
// uses the same row at every width.

// `rounded-xl` and a ring rather than a border, matching `Card` — a phone
// screen is a column of these, and a 1px border at full contrast turns that
// column into a ladder. `bg-card` lifts the row off the page bed, which is
// what makes a list read as a list of *things*.
const SURFACE =
  "flex gap-3 rounded-xl bg-card p-3 text-left ring-1 ring-foreground/10 transition-colors";

// The press state. `active:` and not `hover:` first, because the primary
// pointer here is a thumb and a hover style it can't produce is a state that
// never happens. Colour only — a transform would move the row under the
// finger that is on it.
const PRESSABLE =
  "outline-none hover:bg-accent/50 active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50";

export function EntityRow({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="entity-row" className={cn(SURFACE, className)} {...props} />;
}

/** The whole row as one tap target, which is what a list of links should be. */
export function EntityLink({
  href,
  className,
  ...props
}: Omit<ComponentProps<typeof Link>, "to"> & { href: string }) {
  return (
    <Link
      data-slot="entity-row"
      to={href}
      className={cn(SURFACE, PRESSABLE, className)}
      {...props}
    />
  );
}

/**
 * A row whose *body* is the link but which also carries its own controls — a
 * checkbox on the left, an overflow trigger on the right. Nesting those inside
 * an `<a>` is invalid and swallows their taps, so they sit as siblings.
 */
export function EntityRowWithActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="entity-row"
      className={cn(SURFACE, "items-start has-[a:active]:bg-accent", className)}
      {...props}
    />
  );
}

/** The identifier. Mono, because these are read character by character. */
export function EntityEyebrow({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("font-mono text-[0.6875rem] tracking-wide text-muted-foreground", className)}
      {...props}
    />
  );
}

/**
 * The strongest thing in the row. A notch above `text-sm`, because at 14px in
 * a stack of 14px metadata a title is just another line of text — and the
 * whole brief for these lists is that the title wins.
 */
export function EntityTitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("text-[0.9375rem] leading-snug font-semibold text-balance", className)}
      {...props}
    />
  );
}

/**
 * Supporting facts on one line. Children are separated by a dot the component
 * draws itself, so a caller never has to decide between "·", "," and " — ".
 */
export function EntityMeta({
  className,
  children,
  ...props
}: ComponentProps<"div"> & { children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground",
        // The separator is drawn between siblings rather than typed between
        // them, so a conditionally-absent fact can't leave a dangling dot.
        "[&>*+*]:before:mr-1.5 [&>*+*]:before:text-muted-foreground/60 [&>*+*]:before:content-['·']",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
