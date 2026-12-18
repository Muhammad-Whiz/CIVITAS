"use client";

/**
 * Pine Hills CMS 2026 — animated count-up counter for KPI values.
 * Uses framer-motion's useMotionValue + animate + useInView.
 * Respects prefers-reduced-motion (renders the final value instantly).
 */
import { useEffect, useRef } from "react";
import { animate, useInView, useMotionValue, motion } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  /** Duration in seconds (default 1.2). */
  duration?: number;
  /** Format: raw number, pkr, percent. */
  format?: "raw" | "pkr" | "percent" | "compact";
  className?: string;
}

const pkrFormatter = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-PK");

function compactFormatter(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return numberFormatter.format(n);
}

function formatValue(n: number, fmt: AnimatedCounterProps["format"]): string {
  switch (fmt) {
    case "pkr":
      return pkrFormatter.format(Math.round(n));
    case "percent":
      return `${Math.round(n)}%`;
    case "compact":
      return compactFormatter(n);
    case "raw":
    default:
      return numberFormatter.format(Math.round(n));
  }
}

export function AnimatedCounter({
  value,
  duration = 1.2,
  format = "raw",
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const mv = useMotionValue(0);

  useEffect(() => {
    if (!inView || !ref.current) return;
    // Respect reduced motion: if the user prefers reduced motion, snap to value.
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      mv.set(value);
      if (ref.current) ref.current.textContent = formatValue(value, format);
      return;
    }
    const controls = animate(mv, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (ref.current) ref.current.textContent = formatValue(latest, format);
      },
    });
    return () => controls.stop();
  }, [inView, value, duration, format, mv]);

  return (
    <motion.span
      ref={ref}
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: inView ? 1 : 0 }}
      transition={{ duration: 0.4 }}
    >
      {formatValue(0, format)}
    </motion.span>
  );
}
