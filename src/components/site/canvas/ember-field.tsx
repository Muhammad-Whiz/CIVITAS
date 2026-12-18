"use client";

/**
 * EmberField — the hero's living atmosphere (Lusion / Active Theory energy).
 *
 * Golden dusk motes drift upward through the sunset film — matched to the
 * hero video's palette so the embers read as sparks from the sun itself.
 *
 * Engineering (the "15-sites" standard):
 *  - Single 2D canvas, DPR-capped at 1.5 for battery, additive blending.
 *  - Pointer influence: embers lean away from the cursor with eased falloff.
 *  - Pauses via IntersectionObserver + document.visibilityState (0% cost
 *    when scrolled away or tab hidden).
 *  - Particle count scales with viewport area; hard-capped on mobile.
 *  - Fully disabled under prefers-reduced-motion (renders one static frame).
 */

import { useEffect, useRef } from "react";

type Ember = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  hue: number;
  wobble: number;
  wobbleSpeed: number;
};

export function EmberField({ density = 1, className }: { density?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let inView = !document.hidden;
    const pointer = { x: -9999, y: -9999, active: false };
    let embers: Ember[] = [];

    const spawn = (initial: boolean): Ember => {
      const maxLife = 380 + Math.random() * 320;
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 12 + Math.random() * 40,
        r: 0.6 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -(0.18 + Math.random() * 0.5),
        life: initial ? Math.random() * maxLife : 0,
        maxLife,
        hue: 36 + Math.random() * 16, // 36-52 — sun-gold through amber
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.008 + Math.random() * 0.02,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.min(
        Math.round((w * h) / 14000 * density),
        w < 640 ? 34 : 90
      );
      embers = Array.from({ length: target }, () => spawn(true));
    };

    const drawFrame = (staticFrame: boolean) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      for (const e of embers) {
        if (!staticFrame) {
          e.life += 1;
          e.wobble += e.wobbleSpeed;

          // pointer repulsion with eased falloff
          if (pointer.active) {
            const dx = e.x - pointer.x;
            const dy = e.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            const R = 130;
            if (d2 < R * R) {
              const d = Math.sqrt(d2) || 1;
              const f = ((R - d) / R) * 0.65;
              e.vx += (dx / d) * f * 0.14;
              e.vy += (dy / d) * f * 0.1;
            }
          }

          e.vx *= 0.985;
          e.vy = e.vy * 0.995 - 0.0012;
          e.x += e.vx + Math.sin(e.wobble) * 0.22;
          e.y += e.vy;

          if (e.life > e.maxLife || e.y < -20 || e.x < -30 || e.x > w + 30) {
            Object.assign(e, spawn(false));
            continue;
          }
        }

        const t = e.life / e.maxLife;
        const fade = Math.sin(Math.min(1, t) * Math.PI); // birth → glow → death
        const alpha = Math.max(0, fade * 0.85);
        if (alpha <= 0.01) continue;

        const r = e.r * (0.8 + fade * 0.7);
        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r * 6);
        glow.addColorStop(0, `hsla(${e.hue}, 95%, 68%, ${alpha * 0.9})`);
        glow.addColorStop(0.35, `hsla(${e.hue}, 90%, 55%, ${alpha * 0.28})`);
        glow.addColorStop(1, "hsla(38, 90%, 50%, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x, e.y, r * 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `hsla(${e.hue + 6}, 100%, 82%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = () => {
      if (!running) return;
      drawFrame(false);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || !inView || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    if (reduce) {
      drawFrame(true); // single painted frame, no loop
    } else {
      start();
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) drawFrame(true);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (reduce) return;
        if (inView) start();
        else stop();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const onVis = () => {
      if (reduce) return;
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener("visibilitychange", onVis);

    const onMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ev.clientX - rect.left;
      pointer.y = ev.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ""}`}
    />
  );
}
