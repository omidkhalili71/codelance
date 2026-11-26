import { useEffect, useState, useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

/**
 * Reveals `total` characters one at a time, and stops revealing when the
 * visitor prefers reduced motion: the finished text is shown instead.
 */
export function useTypedCharCount(total: number, msPerChar = 24) {
  const reducedMotion = useSyncExternalStore(subscribe, getSnapshot, () => false);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;

    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setTyped(count);
      if (count >= total) {
        window.clearInterval(timer);
      }
    }, msPerChar);

    return () => window.clearInterval(timer);
  }, [msPerChar, reducedMotion, total]);

  return reducedMotion ? total : typed;
}
