import { useSyncExternalStore } from "react";

/** The grid queries behind `md:grid-cols-2 lg:grid-cols-4`. */
const QUERIES = ["(min-width: 48rem)", "(min-width: 64rem)"] as const;

function subscribe(onChange: () => void) {
  const media = QUERIES.map((query) => window.matchMedia(query));
  for (const item of media) item.addEventListener("change", onChange);
  return () => {
    for (const item of media) item.removeEventListener("change", onChange);
  };
}

function getSnapshot() {
  const [medium, wide] = QUERIES.map((query) => window.matchMedia(query).matches);
  if (wide) return 4;
  if (medium) return 2;
  return 1;
}

/** How many cards fit in one row at the current viewport width. */
export function useGridColumns() {
  // The prerendered shell is the desktop row; hydration narrows it below `lg`.
  return useSyncExternalStore(subscribe, getSnapshot, () => 4);
}
