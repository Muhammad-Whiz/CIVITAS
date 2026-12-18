"use client";

/**
 * PineHills Signature Treeline
 * ---------------------------------------------------------------------------
 * Layered pine-tree silhouettes inspired by classic North-country campus
 * heroes (St. Lawrence style): three depth planes of stylized pines with a
 * slow parallax drift. Drawn as deterministic SVG paths (seeded PRNG, so
 * server and client markup always match).
 *
 * Modes:
 *  - "rise": trees stand on the bottom edge of the container (canopy grows
 *    upward). Used at the foot of the hero, overlaying the media canvas.
 *  - "hang": canopy hangs down from the top edge of the container (trees
 *    flip vertically). Used under a dark section to bite into the light
 *    section that follows it.
 */

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

/* Deterministic PRNG — identical output on server and client. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type LayerConfig = {
  seed: number;
  /** approximate tree count across the width */
  count: number;
  /** shortest tree height (px, viewBox units) */
  minH: number;
  /** tallest tree height */
  maxH: number;
  /** half-width of the widest tree */
  maxW: number;
  /** fill color */
  color: string;
  opacity: number;
  /** drift amplitude (px) and period (s) */
  drift: number;
  duration: number;
};

const VIEW_W = 1440;
const VIEW_H = 220;

/** Build one depth layer as a single path of stacked-triangle pines. */
function buildLayer(cfg: LayerConfig, flipped: boolean): string {
  const rnd = mulberry32(cfg.seed);
  const parts: string[] = [];
  const baseY = flipped ? 0 : VIEW_H; // ground line
  const dir = flipped ? 1 : -1; // trees grow downward when flipped

  // Overshoot beyond both edges so drift never reveals a gap.
  const startX = -90;
  const endX = VIEW_W + 90;
  let x = startX;

  while (x < endX) {
    const t = rnd();
    const h = cfg.minH + (cfg.maxH - cfg.minH) * t * t; // bias toward shorter
    const w = cfg.maxW * (0.55 + 0.45 * rnd());
    const tip = baseY + dir * h;
    const mid1 = baseY + dir * h * 0.55;
    const mid2 = baseY + dir * h * 0.28;
    const shoulder1 = baseY + dir * h * 0.62;
    const shoulder2 = baseY + dir * h * 0.34;

    // Three stacked triangles per tree (canopy tiers), same fill so they merge.
    parts.push(
      `M${(x - w).toFixed(1)},${baseY.toFixed(1)} L${x.toFixed(1)},${tip.toFixed(1)} L${(x + w).toFixed(1)},${baseY.toFixed(1)} Z`
    );
    parts.push(
      `M${(x - w * 0.72).toFixed(1)},${shoulder1.toFixed(1)} L${x.toFixed(1)},${tip.toFixed(1)} L${(x + w * 0.72).toFixed(1)},${shoulder1.toFixed(1)} Z`
    );
    parts.push(
      `M${(x - w * 0.45).toFixed(1)},${shoulder2.toFixed(1)} L${x.toFixed(1)},${(tip + dir * h * 0.1).toFixed(1)} L${(x + w * 0.45).toFixed(1)},${shoulder2.toFixed(1)} Z`
    );

    // Occasional slim trunk tick for texture near the ground line.
    if (rnd() > 0.55 && !flipped) {
      const tw = Math.max(2.2, w * 0.1);
      parts.push(
        `M${(x - tw).toFixed(1)},${(baseY - 1).toFixed(1)} L${(x - tw).toFixed(1)},${(baseY - h * 0.18).toFixed(1)} L${(x + tw).toFixed(1)},${(baseY - h * 0.18).toFixed(1)} L${(x + tw).toFixed(1)},${(baseY - 1).toFixed(1)} Z`
      );
    }

    x += cfg.count > 0 ? (endX - startX) / cfg.count + (rnd() - 0.5) * 14 : 60;
  }

  return parts.join(" ");
}

export type TreelineProps = {
  mode?: "rise" | "hang";
  /** [back, mid, front] fills — back should be lightest for atmospheric depth */
  colors?: [string, string, string];
  className?: string;
  /** hide the drift animation (also auto-disabled for reduced-motion users) */
  static?: boolean;
  ariaLabel?: string;
};

/**
 * Default PineHills palette — SUNSET EDITION, matched to the signature hero
 * film: sunset haze (far), bronze (mid), deep bark silhouette (near).
 */
export function Treeline({
  mode = "rise",
  colors = ["#e8d9b4", "#c08a3e", "#241a0c"],
  className,
  static: isStatic = false,
  ariaLabel,
}: TreelineProps) {
  const reduce = useReducedMotion();
  const flipped = mode === "hang";

  const layers = useMemo(() => {
    const cfgs: LayerConfig[] = [
      // BACK — tall, sparse, atmospheric
      { seed: 1201, count: 15, minH: 90, maxH: 200, maxW: 46, color: colors[0], opacity: 0.5, drift: 22, duration: 52 },
      // MID — denser, mid-size
      { seed: 4703, count: 21, minH: 60, maxH: 150, maxW: 38, color: colors[1], opacity: 0.72, drift: 14, duration: 40 },
      // FRONT — small, crisp, darkest
      { seed: 8409, count: 26, minH: 38, maxH: 104, maxW: 30, color: colors[2], opacity: 1, drift: 8, duration: 30 },
    ];
    return cfgs.map((c) => ({ cfg: c, d: buildLayer(c, flipped) }));
  }, [colors, flipped]);

  const animate = !reduce && !isStatic;

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? "img" : undefined}
      focusable="false"
    >
      {layers.map(({ cfg, d }, i) =>
        animate ? (
          <motion.g
            key={i}
            fill={cfg.color}
            opacity={cfg.opacity}
            animate={{ x: [0, -cfg.drift, 0] }}
            transition={{ duration: cfg.duration, repeat: Infinity, ease: "easeInOut" }}
          >
            <path d={d} />
          </motion.g>
        ) : (
          <g key={i} fill={cfg.color} opacity={cfg.opacity}>
            <path d={d} />
          </g>
        )
      )}
    </svg>
  );
}

/**
 * Convenience wrapper: a forest-canopy divider that hangs from a dark
 * section into the light one below. Place as the first child of the
 * light section (absolute top).
 */
export function ForestCanopyDivider({
  className = "h-28 sm:h-36 lg:h-44",
  canopyColor = "#241a0c",
  mistColor = "#e8d9b4",
  sageColor = "#c08a3e",
}: {
  className?: string;
  canopyColor?: string;
  mistColor?: string;
  sageColor?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 top-0 overflow-hidden ${className}`} aria-hidden>
      <Treeline mode="hang" colors={[mistColor, sageColor, canopyColor]} className="h-full w-full" />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   HERO PINES — the signature hero frame
   Tall pine silhouettes rising from the bottom LEFT and RIGHT edges,
   with a low canopy whispering across the centre. Three depth planes:
   far sage fog → mid sage → deep forest foreground. Rendered at the
   full hero height (1440×700 viewBox) with xMidYMax anchoring so the
   trunks always root to the bottom edge on any screen.
   ══════════════════════════════════════════════════════════════════ */

/** One stylized pine: stacked tier polygons rooted at (x, 700). */
function pinePath(cx: number, halfW: number, tipY: number, tiers = 3): string {
  const base = 700;
  const h = base - tipY;
  const p: string[] = [];
  // main triangle
  p.push(`M${(cx - halfW).toFixed(0)},${base} L${cx.toFixed(0)},${tipY.toFixed(0)} L${(cx + halfW).toFixed(0)},${base} Z`);
  // stacked tiers for the classic layered-pine silhouette
  if (tiers >= 2) {
    p.push(
      `M${(cx - halfW * 0.74).toFixed(0)},${(base - h * 0.34).toFixed(0)} L${cx.toFixed(0)},${tipY.toFixed(0)} L${(cx + halfW * 0.74).toFixed(0)},${(base - h * 0.34).toFixed(0)} Z`
    );
  }
  if (tiers >= 3) {
    p.push(
      `M${(cx - halfW * 0.46).toFixed(0)},${(base - h * 0.62).toFixed(0)} L${cx.toFixed(0)},${(tipY + h * 0.06).toFixed(0)} L${(cx + halfW * 0.46).toFixed(0)},${(base - h * 0.62).toFixed(0)} Z`
    );
  }
  return p.join(" ");
}

/** Layer 1 — far foliage, sage fog. */
const PINES_FAR =
  [
    // left edge
    pinePath(60, 130, 180),
    pinePath(190, 95, 300),
    pinePath(300, 80, 340),
    // right edge
    pinePath(1380, 130, 170),
    pinePath(1250, 95, 290),
    pinePath(1140, 80, 330),
    // centre whisper
    pinePath(620, 70, 430),
    pinePath(760, 85, 400),
    pinePath(900, 70, 440),
  ].join(" ");

/** Layer 2 — mid canopy, sage at readable strength. */
const PINES_MID =
  [
    pinePath(150, 105, 270),
    pinePath(280, 70, 380),
    pinePath(-30, 90, 300),
    pinePath(1290, 105, 260),
    pinePath(1160, 70, 390),
    pinePath(1470, 90, 300),
    pinePath(520, 55, 480),
    pinePath(860, 60, 470),
  ].join(" ");

/** Layer 3 — foreground pines, deep forest, the crisp frame. */
const PINES_FRONT =
  [
    pinePath(75, 95, 310),
    pinePath(205, 120, 210),
    pinePath(-20, 80, 350),
    pinePath(1365, 115, 230),
    pinePath(1275, 95, 320),
    pinePath(1460, 80, 340),
    pinePath(560, 42, 520),
    pinePath(940, 48, 505),
    pinePath(730, 36, 545),
  ].join(" ");

export function HeroPines({
  className = "absolute inset-x-0 bottom-0 h-full",
  farColor = "#c08a3e",
  midColor = "#5d3c12",
  frontColor = "#0d0802",
  farOpacity = 0.3,
  midOpacity = 0.45,
  frontOpacity = 0.92,
  static: isStatic = false,
}: {
  className?: string;
  farColor?: string;
  midColor?: string;
  frontColor?: string;
  /** Per-plane translucency — over the sunset film the pines read as
      silhouettes the warm light shows through, exactly like the pines
      standing against the sky inside the video itself. */
  farOpacity?: number;
  midOpacity?: number;
  frontOpacity?: number;
  static?: boolean;
}) {
  const reduce = useReducedMotion();
  const animate = !reduce && !isStatic;

  const layers = [
    { d: PINES_FAR, fill: farColor, opacity: farOpacity, drift: 10, duration: 46 },
    { d: PINES_MID, fill: midColor, opacity: midOpacity, drift: 6, duration: 38 },
    { d: PINES_FRONT, fill: frontColor, opacity: frontOpacity, drift: 3, duration: 30 },
  ];

  return (
    <svg
      viewBox="0 0 1440 700"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden
      focusable="false"
    >
      {layers.map((l, i) =>
        animate ? (
          <motion.g
            key={i}
            fill={l.fill}
            opacity={l.opacity}
            animate={{ x: [0, -l.drift, 0] }}
            transition={{ duration: l.duration, repeat: Infinity, ease: "easeInOut" }}
          >
            <path d={l.d} />
          </motion.g>
        ) : (
          <g key={i} fill={l.fill} opacity={l.opacity}>
            <path d={l.d} />
          </g>
        )
      )}
    </svg>
  );
}
