"use client";

/**
 * Seasonal Themes & Special Days — public decorations (spec §9)
 *
 * Design rules:
 *  - NEVER alters PineHills core brand colors (green/gold stay intact).
 *  - Decorations are few, subtle and CSS-only (no libraries, no perf hit).
 *  - Fully disabled under prefers-reduced-motion.
 *  - Automatically deactivates outside its scheduled window (server-driven).
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ActiveTheme } from "@/lib/seasonal";

type Point = { left: number; top: number; size: number; delay: number; duration: number };

function seededPoints(count: number, seed: number): Point[] {
  // Deterministic pseudo-random positions → no hydration mismatch.
  const pts: Point[] = [];
  let x = seed;
  const rand = () => {
    x = (x * 9301 + 49297) % 233280;
    return x / 233280;
  };
  for (let i = 0; i < count; i++) {
    pts.push({
      left: rand() * 100,
      top: rand() * 100,
      size: 4 + rand() * 6,
      delay: rand() * 6,
      duration: 9 + rand() * 8,
    });
  }
  return pts;
}

function Snowfall() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  const flakes = seededPoints(22, 7712);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {flakes.map((f, i) => (
        <motion.span
          key={i}
          className="absolute block rounded-full bg-white/70"
          style={{ left: `${f.left}%`, width: f.size, height: f.size, boxShadow: "0 0 6px rgba(255,255,255,0.6)" }}
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: "110vh", opacity: [0, 0.9, 0.9, 0] }}
          transition={{ duration: f.duration + 6, delay: f.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

function Lanterns() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  const pts = seededPoints(6, 4411);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {pts.map((f, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{ left: `${f.left}%`, top: `${(f.top % 40) + 4}%`, fontSize: f.size + 14 }}
          animate={{ y: [0, 12, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 6 + f.delay, repeat: Infinity, ease: "easeInOut", delay: f.delay }}
        >
          🏮
        </motion.span>
      ))}
    </div>
  );
}

function FlagsAndStars({ starsOnly = false }: { starsOnly?: boolean }) {
  const reduce = useReducedMotion();
  const pts = seededPoints(starsOnly ? 10 : 8, 9187);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {pts.map((f, i) => (
        <motion.span
          key={i}
          className="absolute block text-[#0f5132]/60"
          style={{ left: `${f.left}%`, top: `${(f.top % 50) + 2}%`, fontSize: f.size + 8 }}
          animate={reduce ? undefined : { opacity: [0.35, 0.85, 0.35], scale: [1, 1.15, 1] }}
          transition={{ duration: 5 + f.delay, repeat: Infinity, delay: f.delay, ease: "easeInOut" }}
        >
          ★
        </motion.span>
      ))}
      {!starsOnly && (
        <>
          <span className="absolute left-3 top-3 text-2xl opacity-70">🇵🇰</span>
          <span className="absolute right-3 top-3 text-2xl opacity-70">🇵🇰</span>
        </>
      )}
    </div>
  );
}

function StringLights() {
  return (
    <div aria-hidden className="pointer-events-none fixed left-0 right-0 top-0 z-[60] flex h-1.5 justify-around overflow-hidden">
      {Array.from({ length: 40 }).map((_, i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full"
          style={{
            background: ["#f0a500", "#2e7d32", "#c62828", "#f5deb3"][i % 4],
            boxShadow: "0 0 5px currentColor",
            opacity: 0.75,
          }}
        />
      ))}
    </div>
  );
}

function CrescentMoon() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none fixed right-6 top-5 z-[60] text-3xl opacity-80">
      <motion.span animate={reduce ? undefined : { rotate: [0, 8, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}>
        🌙
      </motion.span>
    </div>
  );
}

const PALETTE_BANNER: Record<string, string> = {
  greenwhite: "from-[#0b1f17]/95 via-[#0d2b1d]/95 to-[#0b1f17]/95 border-[#0f5132]/40",
  festive: "from-[#1a0f2b]/95 via-[#141026]/95 to-[#1a0f2b]/95 border-[#f0a500]/30",
  commemorative: "from-[#111827]/95 via-[#111827]/95 to-[#111827]/95 border-white/15",
  default: "from-[#0b1f17]/95 via-[#0d2b1d]/95 to-[#0b1f17]/95 border-[#f0a500]/30",
};

function SeasonalBanner({ theme }: { theme: ActiveTheme }) {
  const [visible, setVisible] = useState(true);
  if (!visible || !theme.bannerText) return null;
  return (
    <motion.div
      initial={{ y: -48, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`pointer-events-auto fixed left-1/2 top-2 z-[65] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-full border bg-gradient-to-r px-4 py-1.5 shadow-lg backdrop-blur-md ${PALETTE_BANNER[theme.palette] ?? PALETTE_BANNER.default}`}
    >
      <span className="text-xs font-medium tracking-wide text-white/90 sm:text-[13px]">
        {theme.bannerText}
      </span>
      <button
        onClick={() => setVisible(false)}
        aria-label="Dismiss seasonal banner"
        className="grid h-5 w-5 place-items-center rounded-full bg-white/10 text-[10px] text-white/80 transition hover:bg-white/20"
      >
        ✕
      </button>
    </motion.div>
  );
}

export function SeasonalDecorations() {
  const [themes, setThemes] = useState<ActiveTheme[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/seasonal")
      .then((r) => (r.ok ? r.json() : { themes: [] }))
      .then((d) => { if (!cancelled) setThemes(Array.isArray(d.themes) ? d.themes : []); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const theme = themes[0];
  if (!theme) return null;

  const d = theme.decorations ?? {};

  return (
    <>
      <AnimatePresence>{theme.bannerText && <SeasonalBanner key={theme.id} theme={theme} />}</AnimatePresence>
      {d.snowfall && <Snowfall />}
      {d.lanterns && <Lanterns />}
      {(d.flags || d.stars) && <FlagsAndStars starsOnly={!d.flags && d.stars} />}
      {d.lights && <StringLights />}
      {d.moon && <CrescentMoon />}
    </>
  );
}
