"use client";

/**
 * GrainOverlay — the Linear-style film grain.
 *
 * A fixed, pointer-events-none SVG turbulence layer that gives every
 * surface a printed, analog texture. GPU-cheap (single composited layer),
 * hidden under prefers-reduced-motion and on very small screens.
 */

import { useEffect, useState } from "react";

export function GrainOverlay() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(!reduce);
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden className="ph-grain-overlay pointer-events-none fixed inset-0 z-[9998]" />
  );
}
