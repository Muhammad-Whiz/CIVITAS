"use client";

/**
 * Halloween Theme — Pine Hills INAHS
 *
 * Spooky overlay active for EXACTLY 12 hours from deploy, then auto-deactivates.
 * No code change needed to revert — the component checks the current time
 * client-side and renders nothing outside the window.
 *
 * Visual elements:
 *  - Floating pumpkins (🎃) drifting across the screen
 *  - Bats (🦇) flying in random patterns
 *  - Spider webs in all four corners
 *  - Fog/mist rolling at the bottom
 *  - Orange (#FF6B00) + purple (#9B00FF) replacing gold accents site-wide
 *  - Glowing orange text shadows on headings
 *  - Subtle purple tint on the dark background
 *  - "Happy Halloween" banner at the top
 *
 * Window: Oct 29 2026 09:30 UTC → Oct 29 2026 21:30 UTC (12 hours).
 * To change the window, edit START_TIME below. The component handles the rest.
 */

import { useEffect, useState } from "react";

// ═══════════════════════════════════════════════════════════════
//  CONFIG — edit START_TIME to change when Halloween activates.
//  Duration is always 12 hours from START_TIME.
//  Current window: Nov 1 2026 04:00 UTC → Nov 1 2026 16:00 UTC (12 hours)
// ═══════════════════════════════════════════════════════════════
const START_TIME = new Date("2026-11-01T04:00:00Z").getTime();
const DURATION_MS = 12 * 60 * 60 * 1000; // 12 hours
const END_TIME = START_TIME + DURATION_MS;

// Check if we're currently in the Halloween window
function isHalloweenActive(): boolean {
  const now = Date.now();
  return now >= START_TIME && now < END_TIME;
}

// Calculate time remaining (for the countdown display)
function getTimeRemaining(): { hours: number; minutes: number } | null {
  const now = Date.now();
  if (now >= END_TIME) return null;
  const remaining = END_TIME - now;
  const hours = Math.floor(remaining / (60 * 60 * 1000));
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
  return { hours, minutes };
}

export function HalloweenTheme() {
  const [active, setActive] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<{ hours: number; minutes: number } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const check = () => {
      setActive(isHalloweenActive());
      setTimeRemaining(getTimeRemaining());
    };
    check();
    // Re-check every minute so the countdown stays fresh and it deactivates
    // at exactly the right moment.
    const interval = setInterval(check, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Don't render anything until mounted (avoids SSR/CSR mismatch) and only
  // if we're inside the Halloween window.
  if (!mounted || !active) return null;

  const remaining = timeRemaining;

  return (
    <>
      {/* ── Inject Halloween CSS overrides ── */}
      <style
        dangerouslySetInnerHTML={{
          __html: HALLOWEEN_CSS,
        }}
      />

      {/* ── Top banner ── */}
      <div className="halloween-banner">
        <div className="halloween-banner-inner">
          <span className="halloween-banner-emoji">🎃</span>
          <span className="halloween-banner-text">
            Happy Halloween from Pine Hills INAHS!
          </span>
          <span className="halloween-banner-emoji">👻</span>
          {remaining && (
            <span className="halloween-banner-countdown">
              · Spooky theme ends in {remaining.hours}h {remaining.minutes}m
            </span>
          )}
        </div>
      </div>

      {/* ── Floating pumpkins ── */}
      <div className="halloween-pumpkins" aria-hidden="true">
        {PUMPKIN_CONFIG.map((p, i) => (
          <span
            key={i}
            className="halloween-pumpkin"
            style={{
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              fontSize: `${p.size}px`,
            }}
          >
            🎃
          </span>
        ))}
      </div>

      {/* ── Flying bats ── */}
      <div className="halloween-bats" aria-hidden="true">
        {BAT_CONFIG.map((b, i) => (
          <span
            key={i}
            className="halloween-bat"
            style={{
              top: `${b.top}%`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
              fontSize: `${b.size}px`,
            }}
          >
            🦇
          </span>
        ))}
      </div>

      {/* ── Ghost floating ── */}
      <div className="halloween-ghosts" aria-hidden="true">
        <span className="halloween-ghost" style={{ left: "15%", animationDelay: "0s", animationDuration: "8s" }}>👻</span>
        <span className="halloween-ghost" style={{ left: "75%", animationDelay: "3s", animationDuration: "10s" }}>👻</span>
        <span className="halloween-ghost" style={{ left: "45%", animationDelay: "6s", animationDuration: "12s" }}>👻</span>
      </div>

      {/* ── Spider webs in corners ── */}
      <div className="halloween-web halloween-web-tl" aria-hidden="true">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
          <g stroke="rgba(200,200,255,0.3)" strokeWidth="1" fill="none">
            <line x1="0" y1="0" x2="120" y2="120" />
            <line x1="0" y1="0" x2="120" y2="60" />
            <line x1="0" y1="0" x2="60" y2="120" />
            <line x1="0" y1="0" x2="120" y2="0" />
            <line x1="0" y1="0" x2="0" y2="120" />
            <path d="M 0 0 Q 30 20 40 40" />
            <path d="M 0 0 Q 20 30 40 40" />
            <path d="M 0 0 Q 15 45 40 40" />
            <path d="M 0 0 Q 45 15 40 40" />
          </g>
        </svg>
      </div>
      <div className="halloween-web halloween-web-tr" aria-hidden="true">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" style={{ transform: "scaleX(-1)" }}>
          <g stroke="rgba(200,200,255,0.3)" strokeWidth="1" fill="none">
            <line x1="0" y1="0" x2="120" y2="120" />
            <line x1="0" y1="0" x2="120" y2="60" />
            <line x1="0" y1="0" x2="60" y2="120" />
            <path d="M 0 0 Q 30 20 40 40" />
            <path d="M 0 0 Q 20 30 40 40" />
            <path d="M 0 0 Q 45 15 40 40" />
          </g>
        </svg>
      </div>

      {/* ── Fog at the bottom ── */}
      <div className="halloween-fog" aria-hidden="true" />
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ANIMATION CONFIG — pumpkins, bats, ghosts
// ═══════════════════════════════════════════════════════════════

const PUMPKIN_CONFIG = [
  { left: 5, delay: 0, duration: 15, size: 28 },
  { left: 20, delay: 2, duration: 18, size: 22 },
  { left: 35, delay: 4, duration: 12, size: 32 },
  { left: 50, delay: 1, duration: 20, size: 24 },
  { left: 65, delay: 3, duration: 14, size: 30 },
  { left: 80, delay: 5, duration: 16, size: 26 },
  { left: 92, delay: 2, duration: 19, size: 20 },
];

const BAT_CONFIG = [
  { top: 15, delay: 0, duration: 8, size: 18 },
  { top: 25, delay: 2, duration: 10, size: 14 },
  { top: 40, delay: 1, duration: 7, size: 16 },
  { top: 55, delay: 3, duration: 9, size: 20 },
  { top: 70, delay: 0.5, duration: 11, size: 12 },
  { top: 85, delay: 4, duration: 8, size: 15 },
];

// ═══════════════════════════════════════════════════════════════
//  CSS — color overrides + animations
// ═══════════════════════════════════════════════════════════════

const HALLOWEEN_CSS = `
/* ═══════════════════════════════════════════════════════════════
   HALLOWEEN COLOR OVERRIDES — orange + purple replace gold/pine
   ═══════════════════════════════════════════════════════════════ */

:root {
  --gold: #FF6B00 !important;
  --gold-light: #FF8533 !important;
  --gold-dark: #CC5500 !important;
  --pine: #2D1B3D !important;
  --pine-deep: #1A0F26 !important;
  --accent: #9B00FF !important;
  --halloween-orange: #FF6B00;
  --halloween-purple: #9B00FF;
  --halloween-dark: #0D0512;
}

/* Subtle purple tint on the background */
body {
  background-color: #0D0512 !important;
}

[data-theme="light"] body,
body:not(.dark) {
  background-color: #1A0F1F !important;
}

/* Glowing orange headings */
h1, h2, h3, .cms-display, .font-display {
  text-shadow: 0 0 20px rgba(255, 107, 0, 0.3), 0 0 40px rgba(155, 0, 255, 0.15) !important;
}

/* Gold→Orange override for any element using the gold CSS variable */
.text-gold, [class*="text-gold"], [class*="text-amber"] {
  color: #FF6B00 !important;
}

.bg-gold, [class*="bg-gold"], [class*="bg-amber"] {
  background-color: #FF6B00 !important;
}

.border-gold, [class*="border-gold"], [class*="border-amber"] {
  border-color: #FF6B00 !important;
}

/* Gradient overrides — orange to purple instead of gold gradients */
.bg-gradient-to-r.from-gold,
.bg-gradient-to-r.from-amber-500 {
  background-image: linear-gradient(to right, #FF6B00, #9B00FF) !important;
}

.bg-gradient-to-br.from-gold,
.bg-gradient-to-br.from-amber-500 {
  background-image: linear-gradient(to bottom right, #FF6B00, #9B00FF) !important;
}

/* ═══════════════════════════════════════════════════════════════
   TOP BANNER
   ═══════════════════════════════════════════════════════════════ */
.halloween-banner {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 99998;
  background: linear-gradient(90deg, #1A0F26 0%, #2D1B3D 50%, #1A0F26 100%);
  border-bottom: 2px solid #FF6B00;
  box-shadow: 0 4px 20px rgba(255, 107, 0, 0.4), 0 0 30px rgba(155, 0, 255, 0.2);
  padding: 6px 16px;
  font-family: var(--font-creepster), 'Creepster', cursive, system-ui, sans-serif;
  animation: halloween-banner-glow 3s ease-in-out infinite alternate;
}

.halloween-banner-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 18px;
  color: #FF6B00;
  text-shadow: 0 0 10px rgba(255, 107, 0, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.halloween-banner-emoji {
  font-size: 22px;
  animation: halloween-bob 2s ease-in-out infinite;
}

.halloween-banner-text {
  font-weight: 400;
  letter-spacing: 1px;
}

.halloween-banner-countdown {
  font-size: 13px;
  color: #9B00FF;
  text-shadow: 0 0 8px rgba(155, 0, 255, 0.5);
  font-family: ui-monospace, monospace;
}

@keyframes halloween-banner-glow {
  from {
    box-shadow: 0 4px 20px rgba(255, 107, 0, 0.3), 0 0 20px rgba(155, 0, 255, 0.15);
  }
  to {
    box-shadow: 0 4px 30px rgba(255, 107, 0, 0.6), 0 0 40px rgba(155, 0, 255, 0.3);
  }
}

/* ═══════════════════════════════════════════════════════════════
   FLOATING PUMPKINS — drift upward from bottom
   ═══════════════════════════════════════════════════════════════ */
.halloween-pumpkins {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 99997;
  overflow: hidden;
}

.halloween-pumpkin {
  position: absolute;
  bottom: -50px;
  opacity: 0;
  animation-name: halloween-float-up;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  filter: drop-shadow(0 0 8px rgba(255, 107, 0, 0.6));
}

@keyframes halloween-float-up {
  0% {
    bottom: -50px;
    opacity: 0;
    transform: translateX(0) rotate(0deg);
  }
  10% {
    opacity: 0.7;
  }
  50% {
    transform: translateX(30px) rotate(180deg);
  }
  90% {
    opacity: 0.7;
  }
  100% {
    bottom: 110%;
    opacity: 0;
    transform: translateX(-30px) rotate(360deg);
  }
}

/* ═══════════════════════════════════════════════════════════════
   FLYING BATS — swoop across the screen
   ═══════════════════════════════════════════════════════════════ */
.halloween-bats {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 99996;
  overflow: hidden;
}

.halloween-bat {
  position: absolute;
  left: -30px;
  opacity: 0;
  animation-name: halloween-bat-fly;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  filter: drop-shadow(0 0 4px rgba(155, 0, 255, 0.4));
}

@keyframes halloween-bat-fly {
  0% {
    left: -30px;
    opacity: 0;
    transform: translateY(0) scaleX(1);
  }
  10% {
    opacity: 0.6;
  }
  25% {
    transform: translateY(-20px) scaleX(-1);
  }
  50% {
    transform: translateY(15px) scaleX(1);
  }
  75% {
    transform: translateY(-10px) scaleX(-1);
  }
  90% {
    opacity: 0.6;
  }
  100% {
    left: 105%;
    opacity: 0;
    transform: translateY(0) scaleX(1);
  }
}

/* ═══════════════════════════════════════════════════════════════
   FLOATING GHOSTS — drift gently side to side
   ═══════════════════════════════════════════════════════════════ */
.halloween-ghosts {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 99995;
  overflow: hidden;
}

.halloween-ghost {
  position: absolute;
  top: 30%;
  font-size: 28px;
  opacity: 0;
  animation-name: halloween-ghost-drift;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  filter: drop-shadow(0 0 12px rgba(255, 255, 255, 0.5));
}

@keyframes halloween-ghost-drift {
  0% {
    opacity: 0;
    transform: translateY(0) translateX(0);
  }
  20% {
    opacity: 0.4;
  }
  50% {
    transform: translateY(-30px) translateX(40px);
  }
  80% {
    opacity: 0.4;
  }
  100% {
    opacity: 0;
    transform: translateY(20px) translateX(80px);
  }
}

/* ═══════════════════════════════════════════════════════════════
   SPIDER WEBS — corners
   ═══════════════════════════════════════════════════════════════ */
.halloween-web {
  position: fixed;
  z-index: 99994;
  pointer-events: none;
  opacity: 0.5;
}

.halloween-web-tl {
  top: 40px;
  left: 0;
}

.halloween-web-tr {
  top: 40px;
  right: 0;
}

/* ═══════════════════════════════════════════════════════════════
   FOG — rolling at the bottom
   ═══════════════════════════════════════════════════════════════ */
.halloween-fog {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 120px;
  z-index: 99993;
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(155, 0, 255, 0.15) 0%,
    rgba(255, 107, 0, 0.08) 30%,
    rgba(13, 5, 18, 0) 100%
  );
  animation: halloween-fog-drift 20s ease-in-out infinite alternate;
}

@keyframes halloween-fog-drift {
  from {
    transform: translateX(-20px);
    opacity: 0.6;
  }
  to {
    transform: translateX(20px);
    opacity: 0.9;
  }
}

/* ═══════════════════════════════════════════════════════════════
   BOB ANIMATION — for banner emojis
   ═══════════════════════════════════════════════════════════════ */
@keyframes halloween-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* ═══════════════════════════════════════════════════════════════
   RESPONSIVE — hide decorations on small screens to save battery
   ═══════════════════════════════════════════════════════════════ */
@media (max-width: 640px) {
  .halloween-pumpkins .halloween-pumpkin:nth-child(n+4) { display: none; }
  .halloween-bats .halloween-bat:nth-child(n+4) { display: none; }
  .halloween-ghosts .halloween-ghost:nth-child(n+2) { display: none; }
  .halloween-banner-inner {
    font-size: 14px;
  }
  .halloween-banner-countdown {
    display: none;
  }
}

/* Respect reduced-motion preference */
@media (prefers-reduced-motion: reduce) {
  .halloween-pumpkin,
  .halloween-bat,
  .halloween-ghost,
  .halloween-fog,
  .halloween-banner-emoji {
    animation: none !important;
  }
  .halloween-pumpkin { display: none; }
  .halloween-bat { display: none; }
  .halloween-ghost { display: none; }
}

/* ═══════════════════════════════════════════════════════════════
   BUTTONS — orange glow on hover
   ═══════════════════════════════════════════════════════════════ */
button:hover, a:hover {
  transition: all 0.3s ease !important;
}

/* Link hover — spooky purple glow */
a:hover {
  text-shadow: 0 0 8px rgba(155, 0, 255, 0.6) !important;
}
`;
