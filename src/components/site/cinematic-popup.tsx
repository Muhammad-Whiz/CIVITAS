"use client";

/**
 * CinematicAdmissionPopup — "The Royal Decree" (signature popup v2)
 *
 * Not a modal — a delivered artifact. A wax-sealed royal letter glides in
 * from the bottom-right corner with true 3D perspective (rotateX + rise),
 * the maroon-gold crest seals it with a stamp-down animation, and a gold
 * light-sweep crosses the paper. On mobile it becomes a full-width decree
 * sheet with a cinematic backdrop.
 *
 * Timing (admin-configurable via /api/settings):
 *   - Shows 3s after mount (popup_delay_seconds)
 *   - Auto-closes after 5s (popup_duration_seconds)
 *   - Thin gold progress line at the card's base counts down
 *   - sessionStorage dismissal — never nags twice in one session
 *
 * Preserved from v1 (functional parity):
 *   - KMU MBBS/BDS poster centerpiece + both official links
 *   - Esc to close, focus management, reduced-motion, timer cleanup
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { AuroraCanvas } from "@/components/site/canvas/aurora-canvas";

// ═══════════════════════════════════════════════════════════════
//  TIMING CONFIG — defaults, overridden by admin settings from API
// ═══════════════════════════════════════════════════════════════
let SHOW_DELAY_MS = 3000;
let DISPLAY_DURATION_MS = 5000;
// POPUP_ENABLED reserved for future server kill-switch parity
void 0;

const SESSION_KEY = "ph_kmu_popup_shown";

// KMU institutional red — kept from v1 for link continuity
const KMU_RED = "#991122";
const KMU_RED_DARK = "#6B0A15";

export function CinematicAdmissionPopup() {
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(100);
  const reduce = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const wasShown = useCallback((): boolean => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }, []);

  const markShown = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* sessionStorage unavailable */
    }
  }, []);

  const closePopup = useCallback(() => {
    setShow(false);
    if (showTimerRef.current) clearTimeout(showTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
  }, []);

  const openPopup = useCallback(() => {
    if (wasShown()) return;
    markShown();
    setShow(true);

    const startTime = Date.now();
    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setProgress(Math.max(0, 100 - (elapsed / DISPLAY_DURATION_MS) * 100));
    }, 50);

    closeTimerRef.current = setTimeout(() => closePopup(), DISPLAY_DURATION_MS);
  }, [wasShown, markShown, closePopup]);

  // Mount: fetch admin settings, schedule show
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (cancelled) return;
        const s = data?.settings || {};
        if (s.popup_enabled === "false") return;
        if (s.popup_delay_seconds) SHOW_DELAY_MS = parseInt(s.popup_delay_seconds) * 1000;
        if (s.popup_duration_seconds) DISPLAY_DURATION_MS = parseInt(s.popup_duration_seconds) * 1000;
      } catch {
        /* defaults */
      }

      if (cancelled || wasShown()) return;
      showTimerRef.current = setTimeout(() => openPopup(), SHOW_DELAY_MS);
    })();

    return () => {
      cancelled = true;
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [wasShown, openPopup]);

  // Esc + focus. Scroll is NOT locked on desktop (the decree is non-blocking);
  // locked only while the mobile sheet covers the viewport.
  useEffect(() => {
    if (!show) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };
    document.addEventListener("keydown", handleKey);
    const lockScroll = window.matchMedia("(max-width: 639px)").matches;
    if (lockScroll) document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [show, closePopup]);

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* ═══ Click-catcher — cinematic only on mobile; desktop lets the
              page breathe while the decree rests in the corner ═══ */}
          <motion.button
            type="button"
            aria-label="Close announcement"
            tabIndex={-1}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={closePopup}
            className="fixed inset-0 z-[99998] cursor-default bg-black/55 backdrop-blur-sm sm:bg-transparent sm:backdrop-blur-none"
          />

          {/* ═══ THE DECREE — 3D letter, bottom-right (bottom sheet on phones) ═══ */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="kmu-popup-title"
            className="ph-popup-scene fixed inset-x-4 bottom-4 z-[100000] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[26rem] lg:w-[27.5rem]"
            initial={reduce ? { opacity: 0, y: 24 } : { opacity: 0, y: 90, rotateX: -16, scale: 0.92 }}
            animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={reduce ? { opacity: 0, y: 16 } : { opacity: 0, y: 70, rotateX: -10, scale: 0.95 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="ph-popup-letter relative overflow-hidden rounded-2xl border border-[#f2b705]/25 bg-[#0d0a06] shadow-[0_48px_120px_rgba(0,0,0,0.65),0_12px_40px_rgba(0,0,0,0.5),0_0_80px_rgba(153,17,34,0.10)]"
            >
              {/* living bordeaux silk — the decree paper breathes like velvet */}
              <AuroraCanvas variant="bordeaux" speed={0.5} className="opacity-[0.34]" />
              {/* linen paper tooth — faint woven texture over the silk */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-[1] opacity-[0.35] mix-blend-overlay"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, transparent 1px, transparent 3px)",
                }}
              />

              {/* gold light sweep across the paper */}
              {!reduce && <div className="ph-popup-shine pointer-events-none absolute inset-0 z-30" aria-hidden />}

              {/* ═══ Header — mono decree label + close ═══ */}
              <div className="relative z-[2] flex items-center justify-between gap-3 border-b border-white/[0.06] bg-gradient-to-r from-[#160c0e] via-[#1a0d0f] to-[#160c0e] px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f2b705] opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#f2b705]" />
                  </span>
                  <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#f2b705]/90">
                    Official Admission Decree
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  onClick={closePopup}
                  aria-label="Close announcement"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition-all duration-200 hover:border-[#f2b705]/40 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b705]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* ═══ Poster — the decree's centerpiece, tilted set into the page ═══ */}
              <div className="relative px-4 pt-4 sm:px-5" style={{ transform: "translateZ(24px)" }}>
                <div className="relative overflow-hidden rounded-xl border border-white/10 shadow-[0_18px_50px_rgba(0,0,0,0.55)]">
                  <img
                    src="/real-assets/kmu-admission-poster.png"
                    alt="KMU Admissions 2026–27 — Official admission announcement poster for Khyber Medical University MBBS/BDS admissions"
                    className="block w-full"
                    style={{ aspectRatio: "1536 / 1024" }}
                    loading="eager"
                  />
                  {/* poster sheen */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    aria-hidden
                    style={{
                      background:
                        "linear-gradient(160deg, rgba(255,255,255,0.10) 0%, transparent 30%, transparent 70%, rgba(242,183,5,0.08) 100%)",
                    }}
                  />
                </div>

                {/* ═══ THE ROYAL SEAL — maroon-gold crest stamps the corner ═══ */}
                <div
                  className="absolute -bottom-7 -right-2 z-20 sm:-right-3"
                  style={{ transform: "translateZ(48px)" }}
                  aria-hidden
                >
                  <div className={reduce ? "" : "ph-seal-land"} style={{ animationDelay: "0.55s" }}>
                    <div className="relative grid size-20 place-items-center rounded-full bg-[#160c0e]/90 p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_24px_rgba(242,183,5,0.18)] ring-1 ring-[#f2b705]/40 backdrop-blur-md sm:size-24">
                      <img
                        src="/real-assets/crest/crest-royal.webp"
                        alt=""
                        className="size-full object-contain"
                        loading="eager"
                      />
                      {/* rotating dashed seal ring */}
                      {!reduce && (
                        <span
                          className="absolute inset-0 rounded-full border border-dashed border-[#f2b705]/45"
                          style={{ animation: "spin 26s linear infinite" }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ═══ Title + actions ═══ */}
              <span id="kmu-popup-title" className="sr-only">
                KMU Admissions 2026–27 — Your Medical Career Starts Here
              </span>
              <div className="relative z-[2] px-4 pb-4 pt-6 sm:px-5 sm:pb-5 sm:pt-7">
                {/* Letterhead — serif decree line above the title */}
                <p className="font-editorial text-[13px] italic tracking-wide text-[#D6AD58]/85">
                  From the Office of Admissions
                </p>
                <p className="mt-1.5 text-[15px] font-bold leading-snug text-white sm:text-base">
                  KMU MBBS &amp; BDS Admissions <span className="text-[#f2b705]">2026–27</span>
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-white/55">
                  Create your KMU account now — the official portal for medical admissions.
                </p>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  {/* Primary — CREATE YOUR KMU ACCOUNT */}
                  <a
                    href="https://cas.kmu.edu.pk/register.php"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-3 text-[12.5px] font-bold tracking-wide text-white shadow-[0_8px_24px_rgba(153,17,34,0.4)] transition-all duration-300 hover:brightness-110"
                    style={{
                      background: `linear-gradient(135deg, ${KMU_RED} 0%, ${KMU_RED_DARK} 100%)`,
                    }}
                  >
                    <span className="relative z-10">CREATE YOUR KMU ACCOUNT</span>
                    <ExternalLink className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    {/* inner hover glow */}
                    <span
                      aria-hidden
                      className="absolute inset-0 translate-y-full bg-gradient-to-t from-[#f2b705]/25 to-transparent transition-transform duration-500 group-hover:translate-y-0"
                    />
                  </a>

                  {/* Secondary — HOW TO APPLY */}
                  <a
                    href="https://cas.kmu.edu.pk/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-[12.5px] font-medium text-white/85 transition-all duration-300 hover:border-[#f2b705]/40 hover:bg-white/[0.08] hover:text-white"
                  >
                    HOW TO APPLY
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                </div>
              </div>

              {/* ═══ Countdown — gold line drains as the decree waits ═══ */}
              <div className="relative h-[3px] w-full overflow-hidden bg-white/[0.04]">
                <motion.div
                  className="absolute left-0 top-0 h-full"
                  style={{
                    width: `${progress}%`,
                    background: "linear-gradient(90deg, #f2b705, #d6ad58)",
                    boxShadow: "0 0 12px rgba(242,183,5,0.5)",
                  }}
                />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
