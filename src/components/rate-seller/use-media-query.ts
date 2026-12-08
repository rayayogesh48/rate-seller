import { useSyncExternalStore } from "react";

/** Matches Tailwind's `sm` breakpoint: below 640px the dialog becomes a bottom sheet. */
export const SHEET_QUERY = "(max-width: 639px)";

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const noop = () => () => {};

/** True only on the client, so portals and media queries never mismatch the server render. */
export function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}
