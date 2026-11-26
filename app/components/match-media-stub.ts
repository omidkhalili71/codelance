import { vi } from "vitest";

/**
 * jsdom has no window.matchMedia, so tests install this stand-in and can flip
 * the reduced-motion state through the returned `changeTo` callback.
 */
export function stubMatchMedia(initialMatches = false) {
  const listeners = new Set<(event: { matches: boolean }) => void>();
  let matches = initialMatches;

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn((media: string) => ({
      media,
      get matches() {
        return matches;
      },
      onchange: null,
      addEventListener: (_type: string, cb: (event: { matches: boolean }) => void) =>
        listeners.add(cb),
      removeEventListener: (_type: string, cb: (event: { matches: boolean }) => void) =>
        listeners.delete(cb),
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    })),
  });

  return {
    changeTo(nextMatches: boolean) {
      matches = nextMatches;
      for (const listener of listeners) {
        listener({ matches: nextMatches });
      }
    },
  };
}
