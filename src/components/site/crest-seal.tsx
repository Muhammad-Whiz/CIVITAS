"use client";

/**
 * CrestSeal — the official-seal signature moment.
 *
 * A crest medallion inside a slowly rotating circular text ring, like a
 * university seal pressed into the page. One crest per page, exactly as
 * the institutional identity demands:
 *
 *   royal  → maroon + gold laurel (the flagship prestige crest)
 *   noir   → ivory-on-black editorial crest
 *   ivory  → white outline crest on black
 *
 * The ring text rotates at 60s/turn (paused under reduced motion), the
 * crest itself stays upright and legible. Drop it into any section:
 *
 *   <CrestSeal crest="royal" text="PINE HILLS INAHS · ABBOTTABAD" />
 */

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export type CrestVariant = "royal" | "noir" | "ivory";

const CREST_SRC: Record<CrestVariant, string> = {
  royal: "/real-assets/crest/crest-royal.webp",
  noir: "/real-assets/crest/crest-noir.webp",
  ivory: "/real-assets/crest/crest-ivory.webp",
};

/* Ring styling per crest — noir/ivory crests carry their own black square
   background, so they sit inside a soft dark disc rather than naked. */
const RING_STYLE: Record<CrestVariant, { disc: string; tile: string; glow: string }> = {
  royal: {
    disc: "transparent",
    tile: "transparent",
    glow: "0 18px 60px -18px rgba(242,183,5,0.35)",
  },
  noir: {
    disc: "rgba(8,10,9,0.92)",
    tile: "rounded-full",
    glow: "0 18px 60px -18px rgba(0,0,0,0.6)",
  },
  ivory: {
    disc: "rgba(8,10,9,0.92)",
    tile: "rounded-full",
    glow: "0 18px 60px -18px rgba(0,0,0,0.6)",
  },
};

export function CrestSeal({
  crest,
  text = "PINE HILLS INAHS · ABBOTTABAD · ",
  size = 170,
  className,
}: {
  crest: CrestVariant;
  text?: string;
  /** Outer diameter in px. */
  size?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ring = RING_STYLE[crest];

  // Repeat the ring text enough times to fill the circle without gaps.
  const ringText = (() => {
    const unit = text.endsWith(" ") ? text : `${text} `;
    let out = unit;
    while (out.length < 64) out += unit;
    return out.slice(0, 84);
  })();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative select-none ${className ?? ""}`}
      style={{ width: size, height: size }}
    >
      {/* Soft under-glow */}
      <div
        className="absolute inset-[-14%] rounded-full"
        style={{ boxShadow: ring.glow, opacity: 0.55 }}
      />

      {/* Rotating text ring */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={reduce ? undefined : { duration: 60, ease: "linear", repeat: Infinity }}
      >
        <defs>
          <path
            id={`crest-ring-${crest}`}
            d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0"
            fill="none"
          />
        </defs>
        <circle
          cx="100"
          cy="100"
          r="88"
          fill="none"
          stroke="rgba(242,183,5,0.35)"
          strokeWidth="1"
          strokeDasharray="2.5 5"
        />
        <text
          fontSize="10.5"
          letterSpacing="3.2"
          fill="rgba(242,183,5,0.85)"
          style={{ fontFamily: "var(--font-mono, monospace)", textTransform: "uppercase" }}
        >
          <textPath href={`#crest-ring-${crest}`}>{ringText}</textPath>
        </text>
      </motion.svg>

      {/* Crest disc */}
      <div
        className={`absolute inset-0 grid place-items-center overflow-hidden ${ring.tile}`}
        style={{ background: ring.disc }}
      >
        <div className="relative h-[72%] w-[72%]">
          <Image
            src={CREST_SRC[crest]}
            alt=""
            fill
            sizes={`${size}px`}
            className="object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
          />
        </div>
      </div>
    </div>
  );
}
