import * as React from "react";

const MOBILE_BREAKPOINT = 768;
const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

// Tomado de sfh-testman: useSyncExternalStore sobre la media query. Sin
// matchMedia (jsdom en pruebas) se asume escritorio, que es el diseño base.
const hayMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

function subscribe(onStoreChange: () => void) {
  if (!hayMatchMedia()) return () => {};
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", onStoreChange);
  return () => mql.removeEventListener("change", onStoreChange);
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => (hayMatchMedia() ? window.matchMedia(MOBILE_QUERY).matches : false),
    () => false,
  );
}
