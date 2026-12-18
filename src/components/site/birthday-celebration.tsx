"use client";

/**
 * BirthdayCelebration — Pine Hills INAHS
 *
 * A spectacular 12-hour birthday celebration for Dr. Harmain Ghani.
 * Transforms the entire website with:
 *   - Birthday announcement strip override
 *   - Floating golden confetti + balloons
 *   - Fireworks animation (canvas)
 *   - Candle glow effects
 *   - Birthday greeting card with photo
 *   - Footer celebration message
 *   - Gold/champagne/burgundy color overlays
 *   - Opt-in birthday sound (OFF by default)
 *
 * Auto-expires after exactly 12 hours. Original website restored automatically.
 * No original components are modified — this is a reversible overlay layer.
 *
 * Window: configured below. Server-side checked via Date.now() on render.
 */

import { useEffect, useState, useRef } from "react";

// ═══════════════════════════════════════════════════════════════
//  CONFIG — 12-hour celebration window
//  Edit START_TIME to change when the celebration activates.
// ═══════════════════════════════════════════════════════════════
const START_TIME = new Date("2026-11-11T07:00:00Z").getTime();
const DURATION_MS = 12 * 60 * 60 * 1000;
const END_TIME = START_TIME + DURATION_MS;

function isCelebrationActive(): boolean {
  const now = Date.now();
  return now >= START_TIME && now < END_TIME;
}

export function BirthdayCelebration() {
  const [active, setActive] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const fireworksRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setMounted(true);
    const check = () => setActive(isCelebrationActive());
    check();
    const interval = setInterval(check, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Show greeting card after 2 seconds
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setShowCard(true), 2000);
    return () => clearTimeout(timer);
  }, [active]);

  // Fireworks animation
  useEffect(() => {
    if (!active) return;
    const canvas = fireworksRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }[] = [];
    let animationId: number;
    let lastFirework = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#FFD700", "#FFA500", "#FF6B6B", "#FF1744", "#D4AF37", "#F5B301"];

    const launchFirework = () => {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height * 0.5;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const count = 30 + Math.floor(Math.random() * 20);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 2 + Math.random() * 3;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color,
          size: 2 + Math.random() * 2,
        });
        }
    };

    const animate = (timestamp: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (timestamp - lastFirework > 3000 + Math.random() * 2000) {
        launchFirework();
        lastFirework = timestamp;
      }

      particles = particles.filter((p) => p.life > 0);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.life -= 0.015;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      animationId = requestAnimationFrame(animate);
    };
    animate(0);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  // Sound toggle
  const toggleSound = () => {
    if (!soundOn) {
      try {
        const ctx = new AudioContext();
        audioContextRef.current = ctx;
        // Simple birthday melody
        const notes = [262, 262, 294, 262, 349, 330, 262, 262, 294, 262, 392, 349];
        const durations = [0.3, 0.3, 0.6, 0.6, 0.6, 1.0, 0.3, 0.3, 0.6, 0.6, 0.6, 1.0];
        let time = ctx.currentTime;
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = freq;
          osc.type = "sine";
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.15, time + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.01, time + durations[i]);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(time);
          osc.stop(time + durations[i]);
          time += durations[i];
        });
        setSoundOn(true);
      } catch {
        // Audio not supported
      }
    } else {
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      setSoundOn(false);
    }
  };

  if (!mounted || !active) return null;

  return (
    <>
      {/* ═══ Inject birthday CSS ═══ */}
      <style dangerouslySetInnerHTML={{ __html: BIRTHDAY_CSS }} />

      {/* ═══ Fireworks canvas (behind everything) ═══ */}
      <canvas
        ref={fireworksRef}
        className="fixed inset-0 z-[99990] pointer-events-none"
        aria-hidden="true"
      />

      {/* ═══ Floating golden confetti ═══ */}
      <div className="fixed inset-0 z-[99991] pointer-events-none overflow-hidden" aria-hidden="true">
        {CONFETTI_CONFIG.map((c, i) => (
          <span
            key={i}
            className="birthday-confetti"
            style={{
              left: `${c.left}%`,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.duration}s`,
              background: c.color,
              width: `${c.size}px`,
              height: `${c.size * 0.4}px`,
            }}
          />
        ))}
      </div>

      {/* ═══ Floating balloons ═══ */}
      <div className="fixed inset-0 z-[99992] pointer-events-none overflow-hidden" aria-hidden="true">
        {BALLOON_CONFIG.map((b, i) => (
          <span
            key={i}
            className="birthday-balloon"
            style={{
              left: `${b.left}%`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
              fontSize: `${b.size}px`,
            }}
          >
            🎈
          </span>
        ))}
      </div>

      {/* ═══ Sparkle particles ═══ */}
      <div className="fixed inset-0 z-[99993] pointer-events-none overflow-hidden" aria-hidden="true">
        {SPARKLE_CONFIG.map((s, i) => (
          <span
            key={i}
            className="birthday-sparkle"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          >
            ✦
          </span>
        ))}
      </div>

      {/* ═══ Announcement strip override ═══ */}
      <div className="birthday-announcement fixed left-0 right-0 top-0 z-[99994]">
        <div className="birthday-announcement-inner">
          <span className="birthday-announcement-emoji">🎉</span>
          <span className="birthday-announcement-text">
            TODAY WE CELEBRATE DR. HARMAIN GHANI — HAPPY BIRTHDAY!
          </span>
          <span className="birthday-announcement-emoji">🎂</span>
        </div>
      </div>

      {/* ═══ Sound control ═══ */}
      <button
        onClick={toggleSound}
        className="fixed bottom-6 right-6 z-[100000] grid h-12 w-12 place-items-center rounded-full border border-amber-500/30 bg-[#1A0A12]/90 text-amber-400 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-amber-400/60"
        aria-label={soundOn ? "Mute birthday music" : "Play birthday music"}
      >
        {soundOn ? "🔊" : "🔇"}
      </button>

      {/* ═══ Birthday greeting card ═══ */}
      {showCard && (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setShowCard(false)}
        >
          <div
            className="birthday-card relative mx-4 max-w-md overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#1A0A14] via-[#0A0F1C] to-[#1A0A14] shadow-[0_40px_100px_rgba(0,0,0,0.6),0_0_60px_rgba(212,175,55,0.15)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setShowCard(false)}
              className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
              aria-label="Close birthday card"
            >
              ✕
            </button>

            {/* Photo */}
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <img
                src="/real-assets/harmain-birthday.jpg"
                alt="Dr. Harmain Ghani — Birthday Celebration"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A0A14] via-transparent to-transparent" />
              {/* Candle glow overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-rose-500/5" />
            </div>

            {/* Greeting text */}
            <div className="p-6 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-amber-400/80">
                A Celebration From The Pine Hills Family
              </p>
              <h2 className="mt-3 font-serif text-3xl font-bold text-amber-300">
                HAPPY BIRTHDAY!
              </h2>
              <h3 className="mt-1 font-serif text-xl font-semibold text-white">
                DR. HARMAIN GHANI
              </h3>
              <p className="mt-4 text-[14px] leading-relaxed text-white/70">
                Celebrating an inspiring personality, a remarkable journey and the dedication that makes a difference.
              </p>
              <div className="my-4 h-px w-full bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
              <p className="text-[12px] italic text-white/50">
                With heartfelt wishes, respect and appreciation from the entire Pine Hills family.
              </p>
              {/* Decorative candles */}
              <div className="mt-4 flex justify-center gap-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex flex-col items-center">
                    <span className="birthday-candle-flame text-sm">🔥</span>
                    <div className="h-8 w-1 rounded-full bg-gradient-to-b from-amber-400 to-amber-700" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Footer celebration message ═══ */}
      <div className="birthday-footer fixed bottom-0 left-0 right-0 z-[99994] pointer-events-none">
        <div className="birthday-footer-inner">
          <span>🎂 A CELEBRATION FROM THE PINE HILLS FAMILY — Happy Birthday, Dr. Harmain Ghani! 🎉</span>
        </div>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ANIMATION CONFIGS
// ═══════════════════════════════════════════════════════════════

const CONFETTI_CONFIG = Array.from({ length: 30 }, (_, i) => ({
  left: Math.random() * 100,
  delay: Math.random() * 5,
  duration: 4 + Math.random() * 4,
  size: 6 + Math.random() * 6,
  color: ["#FFD700", "#FFA500", "#FF6B6B", "#D4AF37", "#F5B301", "#FF1744"][i % 6],
}));

const BALLOON_CONFIG = Array.from({ length: 8 }, () => ({
  left: 5 + Math.random() * 90,
  delay: Math.random() * 5,
  duration: 8 + Math.random() * 6,
  size: 24 + Math.random() * 16,
}));

const SPARKLE_CONFIG = Array.from({ length: 15 }, () => ({
  left: Math.random() * 100,
  top: Math.random() * 100,
  delay: Math.random() * 3,
  duration: 2 + Math.random() * 3,
}));

// ═══════════════════════════════════════════════════════════════
//  CSS — birthday celebration overlays
// ═══════════════════════════════════════════════════════════════

const BIRTHDAY_CSS = `
/* ═══ Announcement strip ═══ */
.birthday-announcement {
  background: linear-gradient(90deg, #1A0A14 0%, #2D1B1B 50%, #1A0A14 100%);
  border-bottom: 1px solid rgba(212,175,55,0.3);
  box-shadow: 0 2px 20px rgba(212,175,55,0.15);
  padding: 8px 16px;
  text-align: center;
  animation: birthday-glow 3s ease-in-out infinite alternate;
}

.birthday-announcement-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #FFD700;
  text-shadow: 0 0 10px rgba(255,215,0,0.4);
  letter-spacing: 0.5px;
}

.birthday-announcement-emoji {
  font-size: 18px;
  animation: birthday-bob 2s ease-in-out infinite;
}

.birthday-announcement-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@keyframes birthday-glow {
  from { box-shadow: 0 2px 15px rgba(212,175,55,0.1); }
  to { box-shadow: 0 2px 25px rgba(212,175,55,0.3); }
}

/* ═══ Confetti ═══ */
.birthday-confetti {
  position: absolute;
  top: -20px;
  opacity: 0;
  border-radius: 2px;
  animation-name: birthday-confetti-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes birthday-confetti-fall {
  0% { top: -20px; opacity: 0; transform: rotate(0deg); }
  10% { opacity: 0.8; }
  90% { opacity: 0.8; }
  100% { top: 110%; opacity: 0; transform: rotate(720deg); }
}

/* ═══ Balloons ═══ */
.birthday-balloon {
  position: absolute;
  bottom: -60px;
  opacity: 0;
  animation-name: birthday-balloon-rise;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  filter: drop-shadow(0 0 8px rgba(255,215,0,0.3));
}

@keyframes birthday-balloon-rise {
  0% { bottom: -60px; opacity: 0; transform: translateX(0); }
  10% { opacity: 0.6; }
  50% { transform: translateX(20px); }
  90% { opacity: 0.6; }
  100% { bottom: 110%; opacity: 0; transform: translateX(-20px); }
}

/* ═══ Sparkles ═══ */
.birthday-sparkle {
  position: absolute;
  font-size: 14px;
  color: #FFD700;
  opacity: 0;
  animation-name: birthday-sparkle-twinkle;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  text-shadow: 0 0 6px rgba(255,215,0,0.6);
}

@keyframes birthday-sparkle-twinkle {
  0%, 100% { opacity: 0; transform: scale(0.5); }
  50% { opacity: 0.8; transform: scale(1.2); }
}

/* ═══ Bob animation ═══ */
@keyframes birthday-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* ═══ Candle flame ═══ */
.birthday-candle-flame {
  animation: birthday-flicker 0.5s ease-in-out infinite alternate;
  filter: drop-shadow(0 0 6px rgba(255,165,0,0.6));
}

@keyframes birthday-flicker {
  from { opacity: 0.8; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1.05); }
}

/* ═══ Birthday card ═══ */
.birthday-card {
  animation: birthday-card-entrance 0.6s cubic-bezier(0.22,1,0.36,1);
}

@keyframes birthday-card-entrance {
  from { opacity: 0; transform: scale(0.9) translateY(20px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

/* ═══ Footer celebration ═══ */
.birthday-footer {
  pointer-events: none;
}

.birthday-footer-inner {
  background: linear-gradient(90deg, transparent, rgba(212,175,55,0.15), transparent);
  border-top: 1px solid rgba(212,175,55,0.2);
  padding: 6px 16px;
  text-align: center;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #FFD700;
  text-shadow: 0 0 8px rgba(255,215,0,0.3);
  letter-spacing: 0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ═══ Body padding for announcement strip ═══ */
body { padding-top: 40px; }

/* ═══ Reduced motion ═══ */
@media (prefers-reduced-motion: reduce) {
  .birthday-confetti,
  .birthday-balloon,
  .birthday-sparkle,
  .birthday-candle-flame,
  .birthday-announcement-emoji {
    animation: none !important;
  }
  .birthday-confetti { display: none; }
  .birthday-balloon { display: none; }
  canvas { display: none; }
}

/* ═══ Mobile responsive ═══ */
@media (max-width: 640px) {
  .birthday-announcement-inner {
    font-size: 11px;
    gap: 6px;
  }
  .birthday-announcement-emoji {
    font-size: 14px;
  }
  .birthday-footer-inner {
    font-size: 9px;
  }
  body { padding-top: 36px; }
}
`;
