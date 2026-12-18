"use client";

/**
 * SectionCanvas — the one-line signature background for ANY section.
 *
 * Composes the AuroraCanvas silk shader with a breathing light halo and an
 * optional film-grain wash, so every section of the site can carry its own
 * distinct, living backdrop — the way the Latest News section does.
 *
 *   <SectionCanvas variant="jade" halo="#7fd8b4" />
 *
 * Per-colorway halo defaults are tuned to each silk; pass `halo` to override.
 * Everything is pointer-events-none and aria-hidden — pure atmosphere that
 * never intercepts clicks or screen readers.
 */

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { AuroraCanvas, type AuroraVariant } from "./aurora-canvas";

const DEFAULT_HALO: Record<AuroraVariant, string> = {
  ink: "rgba(242,183,5,0.10)",
  gold: "rgba(255,244,200,0.22)",
  dusk: "rgba(239,155,102,0.14)",
  jade: "rgba(127,216,180,0.12)",
  rose: "rgba(239,180,139,0.13)",
  lagoon: "rgba(63,209,196,0.12)",
  orchid: "rgba(186,167,221,0.13)",
  bordeaux: "rgba(214,173,88,0.12)",
  cream: "rgba(242,183,5,0.10)",
  steel: "rgba(159,216,232,0.10)",
};

const DEFAULT_GRAIN: Record<AuroraVariant, boolean> = {
  ink: true,
  gold: false,
  dusk: true,
  jade: true,
  rose: true,
  lagoon: true,
  orchid: true,
  bordeaux: true,
  cream: true,
  steel: true,
};

export function SectionCanvas({
  variant,
  halo,
  speed = 0.75,
  grain,
  parallax = true,
  className,
}: {
  /** Silk colorway — every section picks a different one. */
  variant: AuroraVariant;
  /** Halo color override (rgba string). Defaults to the variant's tuned glow. */
  halo?: string;
  speed?: number;
  /** Film grain overlay. Defaults to on for most colorways. */
  grain?: boolean;
  /** Cursor-parallax on the halo (off under reduced motion). */
  parallax?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  // Gentle cursor-follow drift for the halo — the News section signature.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const sx = useSpring(mouseX, { stiffness: 45, damping: 20 });
  const sy = useSpring(mouseY, { stiffness: 45, damping: 20 });
  const haloX = useTransform(sx, [-0.5, 0.5], [-46, 46]);
  const haloY = useTransform(sy, [-0.5, 0.5], [-34, 34]);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce || !parallax) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const haloColor = halo ?? DEFAULT_HALO[variant];
  const withGrain = grain ?? DEFAULT_GRAIN[variant];

  return (
    <div
      ref={ref}
      aria-hidden
      onMouseMove={onMove}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
    >
      <AuroraCanvas variant={variant} speed={speed} />

      {/* Breathing halo — drifts with the cursor */}
      <motion.div
        className="absolute"
        style={{
          x: parallax && !reduce ? haloX : 0,
          y: parallax && !reduce ? haloY : 0,
          left: "18%",
          top: "26%",
          width: 540,
          height: 540,
          background: `radial-gradient(circle, ${haloColor} 0%, transparent 68%)`,
          filter: "blur(54px)",
        }}
        animate={reduce ? undefined : { opacity: [0.45, 0.8, 0.45] }}
        transition={reduce ? undefined : { duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Secondary counter-halo for depth */}
      <motion.div
        className="absolute"
        style={{
          right: "8%",
          bottom: "4%",
          width: 420,
          height: 420,
          background: `radial-gradient(circle, ${haloColor} 0%, transparent 70%)`,
          filter: "blur(64px)",
          opacity: 0.5,
        }}
        animate={reduce ? undefined : { opacity: [0.28, 0.55, 0.28] }}
        transition={reduce ? undefined : { duration: 10.5, repeat: Infinity, ease: "easeInOut", delay: 1.6 }}
      />

      {withGrain && <div className="ph-grain-soft absolute inset-0" />}
    </div>
  );
}
