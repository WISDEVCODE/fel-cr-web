import { clsx, type ClassValue } from "clsx";
import { isValidElement, type ReactElement } from "react";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Base UI's button-like primitives (Button, Menu.Item, …) assume they render
// a real <button> and warn when `render` swaps in something else — which is
// exactly the `render={<Link href=…>}` pattern this codebase uses for
// navigation-shaped controls, since Base UI has no `asChild`
// (docs/DECISIONS.md D-005). The warning is right: an <a> dressed as a
// button loses form submission and needs Space-key handling added back,
// which is what `nativeButton={false}` turns on. Wrappers derive the answer
// from `render` so no call site has to remember.
// `whenUnset` is what the wrapped primitive renders on its own, and it is
// required because the answer differs per primitive: Base UI's `Button`
// falls back to a real <button>, while `Menu.Item`, `Menu.CheckboxItem`,
// `Menu.RadioItem` and `Menu.SubmenuTrigger` all fall back to a <div>. This
// used to be hard-coded to `true`, which told Base UI that every
// render-less menu item was a native button and produced the warning it
// exists to prevent — on every dropdown in the app.
export function rendersNativeButton(
  render: ReactElement | ((props: never, state: never) => ReactElement) | undefined,
  whenUnset: boolean,
): boolean {
  if (!render) return whenUnset;
  // A render *function* can return anything, so assume the cautious answer.
  return isValidElement(render) ? render.type === "button" : false;
}
