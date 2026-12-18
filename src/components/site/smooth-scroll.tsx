"use client";

/**
 * SmoothScroll — Locomotive-grade inertial scrolling (Lenis).
 *
 * The "15-sites" scroll feel: every wheel/touch gesture glides with
 * weighted inertia instead of stepping. Wired once in the root layout.
 *
 * Engineering notes:
 *  - Respects prefers-reduced-motion (falls back to native scrolling).
 *  - Anchor links (`<a href="#id">`) are intercepted so they glide.
 *  - Disabled on coarse pointers with small screens? No — kept on touch,
 *    Lenis syncs to native scroll there via `syncTouch` for iOS rubber-band.
 *  - RAF loop is self-contained and cleaned up on unmount.
 */

import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let destroyed = false;
    let raf = 0;
    type LenisInstance = {
      raf: (t: number) => void;
      destroy: () => void;
      scrollTo: (t: number, o?: Record<string, unknown>) => void;
      velocity: number;
      _phCleanup?: () => void;
    };
    let lenis: LenisInstance | null = null;

    (async () => {
      const { default: Lenis } = await import("lenis");
      if (destroyed) return;

      const instance = new Lenis({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // expo-out — the Locomotive curve
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
        syncTouch: true,
      });
      lenis = instance as unknown as LenisInstance;

      const loop = (time: number) => {
        instance.raf(time);
        // Broadcast velocity for scroll-reactive motion (kinetic ticker etc.)
        const v = (instance as unknown as { velocity: number }).velocity;
        if (typeof v === "number" && Math.abs(v) > 0.6) {
          window.dispatchEvent(new CustomEvent("ph-scroll-velocity", { detail: v }));
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      // Glide for in-page anchors
      const onClick = (e: MouseEvent) => {
        const anchor = (e.target as HTMLElement | null)?.closest?.("a[href^='#']");
        if (!anchor) return;
        const id = anchor.getAttribute("href")!.slice(1);
        if (!id) return;
        const el = document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        instance.scrollTo(el, { offset: -80, duration: 1.4 });
      };
      document.addEventListener("click", onClick);
      lenis._phCleanup = () => document.removeEventListener("click", onClick);
    })();

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      lenis?._phCleanup?.();
      lenis?.destroy();
    };
  }, []);

  return null;
}
