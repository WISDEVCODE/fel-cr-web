
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn("group/tabs flex gap-2 data-horizontal:flex-col", className)}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  // Horizontal lists wrap when space runs out. Each tab has its own height,
  // so adding a row never creates a scroll container or clips the focus ring.
  "group/tabs-list inline-flex w-fit max-w-full shrink-0 items-center justify-center rounded-xl p-1 text-muted-foreground [--tabs-h:--spacing(10)] group-data-horizontal/tabs:min-h-(--tabs-h) group-data-horizontal/tabs:flex-wrap group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "gap-1 bg-muted/60 ring-1 ring-border",
        line: "gap-1 bg-transparent",
      },
      // `touch` is the phone segmented control: full width, equal columns,
      // 44 px tall. The tab bars on Roles & Permissions and Catalogs were
      // four 28 px targets floating in a third of the available width.
      //
      // Mobile-first with an `md` reset built in rather than a
      // `pointer-coarse` rule like Button's, because a full-bleed segmented
      // control is a *layout* choice for a narrow screen, not an ergonomic
      // one: the same four tabs at 1200 px should stay the size of their
      // labels. Baking the reset in is what keeps every call site from
      // having to remember it.
      size: {
        default: "",
        touch:
          "w-full gap-0.5 p-1 [--tabs-h:--spacing(11)] md:w-fit md:gap-0 md:p-[3px] md:[--tabs-h:--spacing(8)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function TabsList({
  className,
  variant = "default",
  size = "default",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      className={cn(tabsListVariants({ variant, size }), className)}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(var(--tabs-h)-6px)] shrink-0 flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "px-3 data-active:border-brand/25 data-active:bg-brand/10 data-active:text-brand dark:data-active:border-brand/30 dark:data-active:bg-brand/10 dark:data-active:text-brand",
        // In the touch size the selected tab has to win from arm's length, so
        // it takes a weight step as well as the surface — and the label gets
        // real padding, because a four-tab bar at 320 px is where labels start
        // colliding with their own slot edges.
        "group-data-[size=touch]/tabs-list:px-2 group-data-[size=touch]/tabs-list:data-active:font-semibold",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
