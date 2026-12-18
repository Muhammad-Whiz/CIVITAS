"use client";

/**
 * KineticTicker — the Studio Freight signature.
 *
 * Giant outlined/filled alternating program names rolling on an infinite
 * ribbon. Two counter-directional rows, scroll-velocity reactive: the
 * faster you scroll, the faster the type flows (skew under acceleration).
 *
 * Engineering:
 *  - transform-only animation (GPU-composited, zero layout thrash)
 *  - duplicated track x2 for a seamless -50% loop
 *  - Lenis velocity is piped in via a custom event when available
 *  - pauses + static under prefers-reduced-motion
 */

import { useEffect, useRef } from "react";

const ROW_TOP = ["BS Nursing", "Post RN BSN", "Radiology", "Anesthesia", "Surgical Tech."];
const ROW_BOTTOM = ["KMU Affiliated", "PNC Recognized", "HEC Listed", "Est. 2021", "Abbottabad"];

function Row({
  items,
  reverse = false,
  outline = false,
  baseDuration,
}: {
  items: string[];
  reverse?: boolean;
  outline?: boolean;
  baseDuration: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const skewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let x = 0;
    let raf = 0;
    let last = performance.now();
    let vel = 0; // external velocity (from Lenis), px/frame
    const dir = reverse ? 1 : -1;
    const half = () => track.scrollWidth / 2;

    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const speed = (baseDuration === 46 ? 0.55 : 0.4) * (dt / 16.7); // px/frame baseline
      const boost = 1 + Math.min(Math.abs(vel) / 40, 2.2); // scroll accelerates the ribbon
      x += dir * speed * boost;
      const hw = half();
      if (hw > 0) {
        if (x <= -hw) x += hw;
        if (x >= 0 && dir === 1) x -= hw;
      }
      track.style.transform = `translate3d(${x}px,0,0)`;
      if (skewRef.current) {
        const target = Math.max(-6, Math.min(6, vel * 0.24));
        const cur = parseFloat(skewRef.current.dataset.skew ?? "0");
        const next = cur + (target - cur) * 0.08;
        skewRef.current.dataset.skew = String(next);
        skewRef.current.style.transform = `skewX(${next}deg)`;
      }
      vel *= 0.9;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onScrollBoost = (e: Event) => {
      const v = (e as CustomEvent<number>).detail;
      if (typeof v === "number") vel = v;
    };
    window.addEventListener("ph-scroll-velocity", onScrollBoost);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("ph-scroll-velocity", onScrollBoost);
    };
  }, [baseDuration, reverse]);

  return (
    <div ref={skewRef} className="will-change-transform">
      <div ref={trackRef} className="flex w-max items-center will-change-transform">
        {[...items, ...items, ...items].map((label, i) => (
          <span key={i} className="flex items-center">
            <span
              className={
                "whitespace-nowrap px-6 text-[clamp(40px,7vw,104px)] font-bold uppercase leading-none tracking-tight sm:px-10 " +
                (outline
                  ? "text-transparent [-webkit-text-stroke:1.5px_rgba(242,183,5,0.55)]"
                  : "text-[#F5F1E7]/90")
              }
            >
              {label}
            </span>
            <span
              aria-hidden
              className={
                "inline-block h-[0.5em] w-[0.5em] shrink-0 rounded-full " +
                (outline ? "bg-gold/40" : "bg-gold")
              }
            />
          </span>
        ))}
      </div>
    </div>
  );
}

export function KineticTicker() {
  return (
    <section aria-label="Programs ticker" className="relative overflow-hidden bg-[#101820] py-14 sm:py-20">
      {/* gold floor glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40"
        style={{ background: "radial-gradient(60% 100% at 50% 100%, rgba(242,183,5,0.14), transparent 70%)" }}
      />
      <div className="space-y-3 sm:space-y-5">
        <Row items={ROW_TOP} outline={false} baseDuration={46} />
        <Row items={ROW_BOTTOM} outline reverse baseDuration={58} />
      </div>
    </section>
  );
}
