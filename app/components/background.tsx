"use client";

import { useEffect, useRef } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export function Background() {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spotlight = spotlightRef.current;
    if (!spotlight || window.matchMedia(REDUCED_MOTION).matches) {
      return;
    }

    let frame = 0;
    let x = 0;
    let y = 0;

    // Writing the custom properties straight onto the node keeps the pointer
    // out of React state, so moving the mouse never re-renders the page.
    const paint = () => {
      frame = 0;
      spotlight.style.setProperty("--x", `${x}px`);
      spotlight.style.setProperty("--y", `${y}px`);
    };
    const onPointerMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      spotlight.style.opacity = "1";
      if (!frame) {
        frame = requestAnimationFrame(paint);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div className="grid-lines absolute inset-0" />
      <div className="grid-spotlight absolute inset-0" ref={spotlightRef} />
    </div>
  );
}
