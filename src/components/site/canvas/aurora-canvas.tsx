"use client";

/**
 * AuroraCanvas — flowing silk-light shader (the Stripe / Linear signature).
 *
 * A raw-WebGL fragment shader (no three.js — 0 bytes of extra deps) that
 * renders slow, liquid aurora ribbons in ten curated Pine Hills colorways.
 * Every section of the site can now carry its own signature silk:
 *
 *   ink      → deep pine-black silk with gold + ember ribbons (dark sections)
 *   gold     → luminous golden silk with pine undertows (CTA surfaces)
 *   dusk     → plum-to-ember sunset silk, violet undertow (evening features)
 *   jade     → deep emerald silk with mint glints (academics / growth)
 *   rose     → rosewood-to-terracotta dawn silk (campus life warmth)
 *   lagoon   → abyssal teal silk with aqua glints (clinical / contact)
 *   orchid   → midnight violet silk with lavender light (portal / leadership)
 *   bordeaux → near-black wine silk with champagne ribbons (admissions)
 *   cream    → luminous parchment silk, daylight colorway (light sections)
 *   steel    → cool slate silk with ice-cyan glints (governance / careers)
 *
 * Engineering:
 *  - WebGL1 for universal support; hard fallback to a CSS gradient clone
 *    when WebGL is unavailable (graceful, never broken).
 *  - Time-driven domain-warped fbm noise — 3 octaves, computed per pixel.
 *  - DPR capped at 1.25; resolution scaled 0.75× then upscaled by the GPU
 *    (imperceptible for soft gradients, ~44% fewer fragments).
 *  - Pauses when offscreen (IntersectionObserver) or tab hidden.
 *  - Static first frame under prefers-reduced-motion — beauty without cost.
 */

import { useEffect, useRef, useState } from "react";

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_variant; // 0..9 colorway id (see component doc)
uniform float u_dark;   // 1.0 = night (dark theme), 0.0 = daylight

// --- hash / noise -------------------------------------------------------
// Value noise + fbm — trivially continuous, silk-smooth, zero edge artifacts.
float hash(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f); // smoothstep interp
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y); // 0..1
}

float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++){
    v += a * vnoise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v; // ~0..1
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = uv * vec2(u_res.x / u_res.y, 1.0);

  float t = u_time * 0.06;

  // domain warp — the silk fold (noise remapped to -1..1 for flow)
  vec2 q = vec2(
    fbm(p * 1.6 + vec2(0.0, t)) * 2.0 - 1.0,
    fbm(p * 1.6 + vec2(5.2, -t)) * 2.0 - 1.0
  );
  vec2 r = vec2(
    fbm(p * 2.2 + 3.0 * q + vec2(1.7, 9.2 + t * 1.4)) * 2.0 - 1.0,
    fbm(p * 2.2 + 3.0 * q + vec2(8.3, 2.8 - t)) * 2.0 - 1.0
  );
  float f = fbm(p * 1.8 + 3.5 * r);           // 0..1
  float f2 = fbm(p * 1.2 + 2.0 * q - vec2(t * 0.7));

  // ribbon bands
  float band1 = smoothstep(0.30, 0.85, f);
  float band2 = smoothstep(0.35, 0.95, f2);

  vec3 col;
  if (u_variant < 0.5) {
    // ── INK: deep pine-black silk, gold + ember ribbons ──
    vec3 base  = vec3(0.055, 0.075, 0.065);   // #0e1310 pine-black
    vec3 deep  = vec3(0.024, 0.050, 0.038);   // darker pine
    vec3 pine  = vec3(0.063, 0.165, 0.137);   // #102A23 signature pine
    vec3 gold  = vec3(0.949, 0.718, 0.020);   // #F2B705 signature gold
    vec3 amber = vec3(0.839, 0.678, 0.345);   // #D6AD58 champagne

    col = mix(base, deep, band1);
    col = mix(col, pine * (0.75 + 0.5 * band2), band2 * 0.85);
    col += gold * pow(max(f - 0.42, 0.0), 2.4) * 0.85;
    col += amber * pow(max(r.y - 0.25, 0.0), 3.0) * 0.4;
    col += gold * pow(band1, 5.0) * 0.22;
  } else if (u_variant < 1.5) {
    // ── GOLD: molten luminous gold silk with toasted folds + pine undertow ──
    vec3 sun   = vec3(0.949, 0.718, 0.020);   // #F2B705
    vec3 warm  = vec3(0.988, 0.868, 0.540);   // bright honey light
    vec3 deep  = vec3(0.839, 0.620, 0.180);   // #D69E2E toasted fold
    vec3 pine  = vec3(0.063, 0.165, 0.137);   // #102A23

    col = mix(warm, sun, band1);
    col = mix(col, deep, smoothstep(0.52, 0.95, f2) * 0.5);
    col = mix(col, pine * 0.9, smoothstep(0.70, 0.98, fbm(p * 1.4 - vec2(t))) * 0.20);
    col += vec3(1.0, 0.97, 0.75) * pow(max(f - 0.5, 0.0), 2.2) * 0.75;
  } else if (u_variant < 2.5) {
    // ── DUSK: plum-to-ember sunset silk, violet undertow ──
    vec3 plum  = vec3(0.078, 0.043, 0.094);   // deep plum-black
    vec3 wine  = vec3(0.173, 0.070, 0.157);   // raised violet wine
    vec3 ember = vec3(0.702, 0.322, 0.118);   // burnt sunset orange
    vec3 peach = vec3(0.937, 0.608, 0.400);   // peach horizon light
    vec3 gold  = vec3(0.949, 0.718, 0.020);   // final sun sliver

    col = mix(plum, wine, band1);
    col = mix(col, ember * (0.6 + 0.6 * band2), band2 * 0.8);
    col += peach * pow(max(f - 0.44, 0.0), 2.2) * 0.7;
    col += gold * pow(max(r.x - 0.35, 0.0), 3.2) * 0.55;
    col += vec3(0.55, 0.30, 0.55) * pow(band1, 6.0) * 0.35; // violet halo
  } else if (u_variant < 3.5) {
    // ── JADE: deep emerald silk, mint glints + gold spark ──
    vec3 abyss = vec3(0.027, 0.070, 0.055);   // near-black jade
    vec3 jade  = vec3(0.055, 0.227, 0.165);   // #0e3a2a emerald
    vec3 mint  = vec3(0.498, 0.847, 0.706);   // #7fd8b4 mint light
    vec3 gold  = vec3(0.949, 0.718, 0.020);   // heritage spark

    col = mix(abyss, jade * (0.8 + 0.5 * band1), band1);
    col = mix(col, jade * 1.6, band2 * 0.7);
    col += mint * pow(max(f - 0.48, 0.0), 2.6) * 0.5;
    col += mint * pow(band2, 7.0) * 0.45;
    col += gold * pow(max(r.y - 0.5, 0.0), 4.0) * 0.28;
  } else if (u_variant < 4.5) {
    // ── ROSE: rosewood-to-terracotta dawn silk ──
    vec3 rosewood = vec3(0.110, 0.051, 0.051); // deep rosewood
    vec3 terra    = vec3(0.478, 0.196, 0.149); // #7a3226 terracotta
    vec3 dawn     = vec3(0.937, 0.702, 0.545); // peach dawn light
    vec3 blush    = vec3(0.851, 0.545, 0.494); // rose blush

    col = mix(rosewood, terra * (0.75 + 0.6 * band1), band1);
    col = mix(col, terra * 1.5, band2 * 0.65);
    col += dawn * pow(max(f - 0.45, 0.0), 2.4) * 0.62;
    col += blush * pow(max(r.x - 0.3, 0.0), 3.0) * 0.4;
  } else if (u_variant < 5.5) {
    // ── LAGOON: abyssal teal silk, aqua glints ──
    vec3 abyss = vec3(0.016, 0.078, 0.094);   // #041418 abyssal teal
    vec3 teal  = vec3(0.039, 0.227, 0.259);   // #0a3a42 deep lagoon
    vec3 aqua  = vec3(0.247, 0.820, 0.769);   // #3fd1c4 aqua glint
    vec3 foam  = vec3(0.878, 0.969, 0.941);   // sea foam sparkle

    col = mix(abyss, teal * (0.85 + 0.5 * band1), band1);
    col = mix(col, teal * 1.7, band2 * 0.7);
    col += aqua * pow(max(f - 0.46, 0.0), 2.5) * 0.55;
    col += foam * pow(band2, 9.0) * 0.4;
    col += aqua * pow(max(r.y - 0.4, 0.0), 3.4) * 0.3;
  } else if (u_variant < 6.5) {
    // ── ORCHID: midnight violet silk, lavender light ──
    vec3 night  = vec3(0.051, 0.027, 0.086);  // #0d0716 midnight
    vec3 violet = vec3(0.165, 0.086, 0.314);  // #2a1650 royal purple
    vec3 lav    = vec3(0.729, 0.655, 0.867);  // lavender light
    vec3 champa = vec3(0.839, 0.678, 0.345);  // champagne edge

    col = mix(night, violet * (0.8 + 0.55 * band1), band1);
    col = mix(col, violet * 1.8, band2 * 0.65);
    col += lav * pow(max(f - 0.47, 0.0), 2.5) * 0.5;
    col += lav * pow(band1, 8.0) * 0.4;
    col += champa * pow(max(r.x - 0.45, 0.0), 4.0) * 0.25;
  } else if (u_variant < 7.5) {
    // ── BORDEAUX: near-black wine silk, champagne ribbons ──
    vec3 dark  = vec3(0.086, 0.016, 0.027);   // #160407 near-black wine
    vec3 wine  = vec3(0.290, 0.055, 0.094);   // #4a0e18 maroon
    vec3 champ = vec3(0.839, 0.678, 0.345);   // #D6AD58 champagne
    vec3 gold  = vec3(0.949, 0.718, 0.020);   // #F2B705 signature

    col = mix(dark, wine * (0.7 + 0.7 * band1), band1);
    col = mix(col, wine * 1.7, band2 * 0.6);
    col += champ * pow(max(f - 0.45, 0.0), 2.4) * 0.6;
    col += gold * pow(max(r.y - 0.35, 0.0), 3.4) * 0.35;
    col += champ * pow(band2, 7.0) * 0.3;
  } else if (u_variant < 8.5) {
    // ── CREAM: parchment silk — daylight parchment / night forest colorways.
    // Night keeps the identical silk motion but shifts the palette to the
    // deep forest charcoal the section background already declares, so the
    // hero stays readable when the site is in dark mode.
    vec3 parch  = vec3(0.961, 0.945, 0.906);  // #F5F1E7 warm ivory
    vec3 honey  = vec3(0.910, 0.863, 0.753);  // honey fold
    vec3 toasty = vec3(0.847, 0.784, 0.639);  // deeper toast
    vec3 gold   = vec3(0.949, 0.718, 0.020);  // light gold wash
    vec3 pinesh = vec3(0.741, 0.769, 0.729);  // faint pine shadow

    // night — deep forest charcoal, sage folds, champagne glints
    vec3 nbase  = vec3(0.055, 0.094, 0.075);  // #0e1813 near the dark bg token
    vec3 nfold  = vec3(0.106, 0.157, 0.125);  // #1b2820 sage fold
    vec3 ndeep  = vec3(0.157, 0.220, 0.176);  // #28382d raised fold
    vec3 ngold  = vec3(0.949, 0.718, 0.020);  // champagne thread

    if (u_dark > 0.5) {
      col = mix(nbase, nfold, band1 * 0.9);
      col = mix(col, ndeep, smoothstep(0.55, 0.95, f2) * 0.35);
      col = mix(col, nbase, smoothstep(0.72, 0.98, fbm(p * 1.5 + vec2(t * 0.6))) * 0.22);
      col += ngold * pow(max(f - 0.55, 0.0), 3.0) * 0.20;
    } else {
      col = mix(parch, honey, band1 * 0.9);
      col = mix(col, toasty, smoothstep(0.55, 0.95, f2) * 0.35);
      col = mix(col, pinesh, smoothstep(0.72, 0.98, fbm(p * 1.5 + vec2(t * 0.6))) * 0.22);
      col += gold * pow(max(f - 0.55, 0.0), 3.0) * 0.30;
    }
  } else {
    // ── STEEL: cool slate silk, ice-cyan glints ──
    vec3 slate = vec3(0.043, 0.070, 0.086);   // #0b1216 cool slate
    vec3 steel = vec3(0.086, 0.188, 0.227);   // #16303a steel blue
    vec3 ice   = vec3(0.624, 0.847, 0.910);   // ice-cyan glint
    vec3 warm  = vec3(0.839, 0.678, 0.345);   // one champagne thread

    col = mix(slate, steel * (0.85 + 0.5 * band1), band1);
    col = mix(col, steel * 1.8, band2 * 0.65);
    col += ice * pow(max(f - 0.48, 0.0), 2.6) * 0.45;
    col += ice * pow(band2, 8.0) * 0.35;
    col += warm * pow(max(r.x - 0.5, 0.0), 4.5) * 0.18;
  }

  // vignette — gentle on gold/cream (keeps luminosity), stronger on dark silks
  float vig = smoothstep(1.25, 0.35, length(uv - 0.5) * 1.4);
  if (u_variant > 7.5 && u_variant < 8.5) {
    col *= 0.94 + 0.06 * vig;
  } else if (u_variant < 1.5) {
    col *= 0.90 + 0.10 * vig;
  } else {
    col *= 0.72 + 0.28 * vig;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export type AuroraVariant =
  | "ink"
  | "gold"
  | "dusk"
  | "jade"
  | "rose"
  | "lagoon"
  | "orchid"
  | "bordeaux"
  | "cream"
  | "steel";

/** Shader colorway id per variant name — must match the FRAG if-chain order. */
const VARIANT_ID: Record<AuroraVariant, number> = {
  ink: 0,
  gold: 1,
  dusk: 2,
  jade: 3,
  rose: 4,
  lagoon: 5,
  orchid: 6,
  bordeaux: 7,
  cream: 8,
  steel: 9,
};

/* CSS fallback clones — same palette, slower breath. One per colorway.
   creamNight is the dark-theme parchment clone (not an AuroraVariant). */
const FALLBACK_BG: Record<AuroraVariant, string> & { creamNight: string } = {
  ink: "radial-gradient(110% 80% at 30% 25%, #1a2b22 0%, #102a23 40%, #0e1310 78%, #0a0e0c 100%)",
  gold: "radial-gradient(120% 90% at 20% 20%, #f2b705 0%, #d69e2e 38%, #8a6a14 74%, #5c4a1e 100%)",
  dusk: "radial-gradient(120% 90% at 70% 20%, #b3541e 0%, #6e2a3a 34%, #2c1240 66%, #140a1e 100%)",
  jade: "radial-gradient(115% 85% at 25% 25%, #12543e 0%, #0e3a2a 40%, #0a221a 72%, #07120e 100%)",
  rose: "radial-gradient(115% 85% at 30% 20%, #c97a5a 0%, #7a3226 42%, #3a1712 74%, #1c0d0d 100%)",
  lagoon: "radial-gradient(115% 85% at 25% 25%, #0a5a60 0%, #0a3a42 44%, #072026 74%, #041418 100%)",
  orchid: "radial-gradient(115% 85% at 70% 25%, #41266e 0%, #2a1650 40%, #170a2e 72%, #0d0716 100%)",
  bordeaux: "radial-gradient(115% 85% at 30% 25%, #6e1830 0%, #4a0e18 42%, #24060d 74%, #160407 100%)",
  cream: "radial-gradient(115% 85% at 25% 20%, #fdf9ee 0%, #f5f1e7 44%, #e4dcc6 76%, #d8cfb5 100%)",
  creamNight: "radial-gradient(115% 85% at 25% 20%, #1b2820 0%, #0e1813 44%, #0c1410 76%, #0a100d 100%)",
  steel: "radial-gradient(115% 85% at 30% 25%, #1e4454 0%, #16303a 44%, #0e1c24 74%, #0b1216 100%)",
};

export function AuroraCanvas({
  variant = "ink",
  className,
  speed = 1,
}: {
  variant?: AuroraVariant;
  className?: string;
  speed?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ── FIXED INTERNAL RENDER RESOLUTION ══════════════════════
       The silk is a soft gradient — a 960×540 buffer stretched to any
       viewport is visually identical to a native-resolution render.
       Sizing ONCE here (before context creation) and never mutating
       canvas.width/height afterwards avoids the post-creation-resize
       compositor bug seen in some Chrome builds (2×2 drawing buffer
       rendered as uninitialized static). Zero resize handling needed. */
    const IW = 960;
    const IH = 540;
    canvas.width = IW;
    canvas.height = IH;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false });
    if (!gl) {
      setWebglOk(false);
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setWebglOk(false);
      return;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setWebglOk(false);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    // NOTE: must match the shader's declared name exactly ("u_variant") —
    // a mismatched name returns null and uniform1f(null, …) silently no-ops,
    // which locked every gold canvas to the ink colorway.
    const uVar = gl.getUniformLocation(prog, "u_variant");
    const uDark = gl.getUniformLocation(prog, "u_dark");

    /* Theme mirror — read at every draw (uniforms are re-asserted per frame,
       so the silk follows theme flips without re-instantiating WebGL). The
       MutationObserver forces an immediate redraw on flip so paused surfaces
       (reduced-motion, off-screen) still switch instantly. */
    const prefersDark = () => document.documentElement.classList.contains("dark");

    let raf = 0;
    let running = false;
    let inView = true;
    let frames = 0;
    let lastSeen = -1;
    const t0 = performance.now();

    /* ALL uniforms are re-asserted on every draw — uniform state can be
       reset by context loss/restore, so per-frame assertion makes the
       surface self-healing instead of one-shot fragile. */
    const draw = () => {
      gl.uniform2f(uRes, IW, IH);
      gl.uniform1f(uTime, (performance.now() - t0) / 1000 * speed);
      gl.uniform1f(uVar, VARIANT_ID[variant]);
      gl.uniform1f(uDark, prefersDark() ? 1 : 0);
      gl.viewport(0, 0, IW, IH);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frames++;
    };
    const loop = () => {
      if (!running) return;
      draw();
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

    draw();
    if (!reduce) start();

    /* Watchdog — if the RAF stall ever leaves the silk dark while it should
       be visible (context loss/restore, frame scheduling races, StrictMode
       double-mount), kick the loop back to life. Self-healing by design. */
    const watchdog = setInterval(() => {
      if (reduce || document.hidden || !inView) return;
      if (frames === lastSeen) {
        draw();
        start();
      }
      lastSeen = frames;
    }, 1500);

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

    /* Redraw on theme flip — next-themes toggles the `dark` class on <html>. */
    const themeObserver = new MutationObserver(() => draw());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      stop();
      clearInterval(watchdog);
      io.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [variant, speed]);

  if (!webglOk) {
    // CSS fallback — same palette, slower breath. The cream colorway renders
    // a daylight parchment (light) and a forest-charcoal silk (dark) so the
    // fallback follows the theme exactly like the WebGL path.
    const isCream = variant === "cream";
    return (
      <div aria-hidden className={`pointer-events-none absolute inset-0 ${className ?? ""}`}>
        {isCream ? (
          <>
            <div className="absolute inset-0 dark:hidden" style={{ background: FALLBACK_BG.cream }} />
            <div className="absolute inset-0 hidden dark:block" style={{ background: FALLBACK_BG.creamNight }} />
          </>
        ) : (
          <div className="absolute inset-0" style={{ background: FALLBACK_BG[variant] }} />
        )}
      </div>
    );
  }

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ""}`} />;
}
