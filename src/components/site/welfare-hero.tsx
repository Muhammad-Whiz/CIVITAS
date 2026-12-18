"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, HeartHandshake, Sparkles } from "lucide-react";
import { WELFARE_LINKS, WELFARE_CATEGORIES } from "@/lib/welfare-links";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Signature-page scoped keyframes (wl- prefix to avoid collisions).
   Aurora blobs drift slowly inside the pine band; all animation is
   disabled under prefers-reduced-motion. */
const HERO_CSS = `
@keyframes wl-aurora-a {
  0%, 100% { transform: translate(-10%, -6%) scale(1); opacity: 0.5; }
  50% { transform: translate(6%, 4%) scale(1.15); opacity: 0.75; }
}
@keyframes wl-aurora-b {
  0%, 100% { transform: translate(8%, 6%) scale(1.1); opacity: 0.4; }
  50% { transform: translate(-4%, -4%) scale(0.95); opacity: 0.65; }
}
@keyframes wl-sheen {
  0% { transform: translateX(-120%) skewX(-12deg); }
  100% { transform: translateX(220%) skewX(-12deg); }
}
@media (prefers-reduced-motion: reduce) {
  .wl-aurora, .wl-sheen { animation: none !important; }
}
`;

/**
 * Welfare Hub hero — a deep pine-green aurora band. Deliberately unlike any
 * other page hero on the site: dark, cinematic, serif-led, with a drifting
 * aurora + film grain. Respects prefers-reduced-motion (CSS + framer).
 */
export function WelfareHero() {
  const reduce = useReducedMotion();

  const rise = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 26 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  return (
    <section
      aria-labelledby="welfare-title"
      className="grain relative overflow-hidden bg-pine text-white"
    >
      <style>{HERO_CSS}</style>

      {/* Layered pine gradient base */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(160deg,#0e241b_0%,#0b1f17_45%,#071510_100%)]"
      />

      {/* Aurora — two slow gold/green glows drifting over the band */}
      <div
        aria-hidden="true"
        className="wl-aurora absolute -top-1/3 left-[8%] h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(240,165,0,0.16),transparent)] [animation:wl-aurora-a_16s_ease-in-out_infinite]"
        style={reduce ? { animation: "none" } : undefined}
      />
      <div
        aria-hidden="true"
        className="wl-aurora absolute -bottom-1/3 right-[4%] h-[75vh] w-[65vw] rounded-full bg-[radial-gradient(closest-side,rgba(46,120,84,0.28),transparent)] [animation:wl-aurora-b_20s_ease-in-out_infinite]"
        style={reduce ? { animation: "none" } : undefined}
      />

      {/* One quiet gold sheen sweep on load */}
      {!reduce && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="wl-sheen absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(240,165,0,0.07),transparent)] [animation:wl-sheen_2.6s_ease-out_0.9s_1_forwards]" />
        </div>
      )}

      {/* Content */}
      <div className="container-editorial relative flex flex-col items-center pb-16 pt-20 text-center sm:pb-20 sm:pt-24 lg:pb-28 lg:pt-32">
        <motion.p {...rise(0.05)} className="flex items-center gap-3 font-mono-label text-[10px] text-gold sm:text-[11px]">
          <span className="inline-block h-px w-8 bg-gold/70" aria-hidden />
          Pine Hills INAHS
          <span className="inline-block h-px w-8 bg-gold/70" aria-hidden />
        </motion.p>

        <motion.h1
          id="welfare-title"
          {...rise(0.15)}
          className="mt-6 max-w-4xl text-balance text-[clamp(42px,7.5vw,86px)] font-medium leading-[1.04] tracking-[-0.02em] [font-family:var(--font-playfair),Georgia,serif]"
        >
          Student <span className="text-gold-gradient">Welfare</span> Hub
        </motion.h1>

        <motion.p
          {...rise(0.3)}
          className="mt-6 max-w-2xl text-balance text-[16.5px] leading-relaxed text-white/70 sm:text-lg"
        >
          Curated resources our students actually use — selected by PineHills.
        </motion.p>

        <motion.p {...rise(0.4)} className="mt-4 max-w-xl text-[13px] leading-relaxed text-white/45">
          From anatomy textbooks to humanitarian volunteering, every link below is free to
          access and chosen for how useful it is in real nursing &amp; allied-health study.
        </motion.p>

        {/* Quiet stat strip */}
        <motion.dl
          {...rise(0.5)}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4"
        >
          {[
            { label: "Hand-picked resources", value: `${WELFARE_LINKS.length}` },
            { label: "Curated categories", value: `${WELFARE_CATEGORIES.length}` },
            { label: "Cost to students", value: "Free" },
          ].map((s) => (
            <div key={s.label} className="flex items-baseline gap-2.5">
              <dt className="order-2 font-mono-label text-[9px] text-white/45">{s.label}</dt>
              <dd className="order-1 font-display text-2xl font-bold text-gold sm:text-3xl">
                {s.value}
              </dd>
            </div>
          ))}
        </motion.dl>

        <motion.a
          {...rise(0.65)}
          href="#welfare-directory"
          aria-label="Scroll to the resource directory"
          className="group mt-12 inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-5 font-mono-label text-[10px] text-white/60 transition-all duration-500 hover:border-gold/50 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-pine"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          Browse the directory
          <ArrowDown className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-y-0.5" aria-hidden />
        </motion.a>
      </div>

      {/* Gold hairline close */}
      <div aria-hidden className="relative h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="relative -mt-px flex justify-center">
        <HeartHandshake className="pointer-events-none absolute -top-3 h-6 w-6 rounded-full bg-pine px-0.5 text-gold" aria-hidden />
      </div>
    </section>
  );
}
