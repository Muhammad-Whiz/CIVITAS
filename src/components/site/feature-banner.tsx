"use client";

/**
 * HomepageFeatureBanner — KMU Admission Campaign
 *
 * Premium, cinematic medical university admission campaign section.
 * Positioned between the homepage hero and the academic content.
 *
 * Features:
 *   - Authentic KMU branding (logo, institutional red)
 *   - Red ribbon: "KMU OFFICIAL ADMISSION ANNOUNCEMENT"
 *   - Dynamic countdown timer (Pakistan Standard Time, UTC+5)
 *   - Auto-expiry: when deadline passes, shows "Admissions Closed" status
 *   - Two CTAs: "CREATE YOUR KMU ACCOUNT" + "HOW TO APPLY — DEMO"
 *   - Premium medical admission campaign image
 *   - Framer Motion cinematic entrance animations
 *   - Fully responsive (desktop, tablet, mobile)
 *   - Respects prefers-reduced-motion
 *
 * Deadline: December 15, 2026 23:59:59 PKT (UTC+5)
 */

import { useEffect, useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ExternalLink, Clock, CalendarDays, Sparkles } from "lucide-react";
import Image from "next/image";

// ═══════════════════════════════════════════════════════════════
//  CONFIG — deadline in Pakistan Standard Time (PKT = UTC+5)
//  December 15, 2026 23:59:59 PKT = December 15, 2026 18:59:59 UTC
// ═══════════════════════════════════════════════════════════════
const DEADLINE_UTC = new Date("2026-12-15T18:59:59Z").getTime(); // 23:59:59 PKT

// KMU institutional colors
const KMU_RED = "#991122";
const KMU_RED_DARK = "#6B0A15";
const KMU_RED_LIGHT = "#C0392B";

function useCountdown(targetMs: number) {
  const [now, setNow] = useState(() => Date.now());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const diff = targetMs - now;
  const expired = diff <= 0;

  const timeLeft = useMemo(() => {
    if (expired) return null;
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
    };
  }, [diff, expired]);

  return { timeLeft, expired, mounted };
}

export function HomepageFeatureBanner() {
  const reduce = useReducedMotion();
  const { timeLeft, expired, mounted } = useCountdown(DEADLINE_UTC);

  return (
    <section className="relative overflow-hidden bg-[#0A0F1C] py-16 lg:py-24">
      {/* ═══ Subtle red + gold radial glow ═══ */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at 20% 40%, rgba(153,17,34,0.15) 0%, transparent 50%), radial-gradient(ellipse at 80% 60%, rgba(212,175,55,0.08) 0%, transparent 50%)",
        }}
      />

      {/* ═══ Subtle grid pattern ═══ */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="container-editorial relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* ═══ LEFT: Content ═══ */}
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            {/* ═══ Red Ribbon: KMU OFFICIAL ADMISSION ANNOUNCEMENT ═══ */}
            <div className="mb-6 flex items-center gap-3">
              <div
                className="relative inline-flex items-center gap-2 rounded-md px-4 py-2 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${KMU_RED} 0%, ${KMU_RED_DARK} 100%)`,
                  boxShadow: `0 4px 20px rgba(153,17,34,0.4), inset 0 1px 0 rgba(255,255,255,0.15)`,
                }}
              >
                {/* Ribbon left tail */}
                <div
                  aria-hidden
                  className="absolute -left-2 top-0 h-full w-2"
                  style={{
                    background: `linear-gradient(135deg, ${KMU_RED_DARK} 0%, #4A070D 100%)`,
                    clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 50% 50%)",
                  }}
                />
                <Sparkles className="h-3.5 w-3.5 text-white/80" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                  KMU Official Admission Announcement
                </span>
              </div>
            </div>

            {/* ═══ KMU Logo (on white background for visibility) ═══ */}
            <div className="mb-6">
              <div className="inline-flex items-center rounded-xl bg-white px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                <Image
                  src="/real-assets/kmu-logo.png"
                  alt="Khyber Medical University — Official Logo"
                  width={160}
                  height={94}
                  className="h-auto w-[130px] object-contain lg:w-[150px]"
                  priority
                />
              </div>
            </div>

            {/* ═══ Small label ═══ */}
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-amber-400/80">
              KMU Admissions 2026–27
            </span>

            {/* ═══ Main heading ═══ */}
            <h2 className="mt-3 font-serif text-3xl font-bold leading-[1.1] text-white lg:text-[42px]">
              Your Medical Career Starts Here.
            </h2>

            {/* ═══ Supporting heading ═══ */}
            <h3 className="mt-3 text-[16px] font-medium text-white/60 lg:text-[18px]">
              MBBS / BDS Admissions — Khyber Medical University
            </h3>

            {/* ═══ Description ═══ */}
            <p className="mt-5 max-w-lg text-[14.5px] leading-relaxed text-white/55">
              Explore admission opportunities in public-sector medical and dental colleges of Khyber Pakhtunkhwa. Visit the official KMU admission portal to create your account and complete your application.
            </p>

            {/* ═══ Countdown / Status ═══ */}
            {mounted ? (
              expired ? (
                /* Expired status */
                <div className="mt-7">
                  <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
                    <CalendarDays className="h-5 w-5 text-white/40" />
                    <span className="text-[14px] font-medium text-white/50">
                      Admissions Closed — The December 15 deadline has passed.
                    </span>
                  </div>
                </div>
              ) : timeLeft ? (
                /* Active countdown */
                <div className="mt-7">
                  <div className="mb-2.5 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400/80">
                      Deadline: December 15, 2026 (PKT)
                    </span>
                  </div>
                  <div className="flex gap-2.5 sm:gap-3">
                    {[
                      { label: "Days", value: timeLeft.days },
                      { label: "Hours", value: timeLeft.hours },
                      { label: "Minutes", value: timeLeft.minutes },
                      { label: "Seconds", value: timeLeft.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="flex flex-col items-center rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent px-3 py-3 backdrop-blur-sm transition-colors hover:border-amber-500/20 sm:px-4"
                      >
                        <span className="font-serif text-2xl font-bold tabular-nums text-white sm:text-3xl">
                          {String(unit.value).padStart(2, "0")}
                        </span>
                        <span className="mt-1 font-mono text-[8px] uppercase tracking-wider text-white/35 sm:text-[9px]">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[12px] font-medium text-white/45">
                    Limited seats. Apply before December 15, 2026.
                  </p>
                </div>
              ) : null
            ) : null}

            {/* ═══ CTA Buttons ═══ */}
            {!expired && (
              <div className="mt-8 flex flex-wrap items-center gap-4">
                {/* Primary: CREATE YOUR KMU ACCOUNT */}
                <a
                  href="https://cas.kmu.edu.pk/register.php"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[14px] font-bold text-white shadow-[0_10px_30px_rgba(153,17,34,0.4)] transition-all duration-300 hover:shadow-[0_15px_45px_rgba(153,17,34,0.6)] hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${KMU_RED} 0%, ${KMU_RED_DARK} 100%)`,
                  }}
                >
                  CREATE YOUR KMU ACCOUNT
                  <ExternalLink className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                {/* Secondary: HOW TO APPLY — DEMO */}
                <a
                  href="https://cas.kmu.edu.pk/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-6 py-3.5 text-[14px] font-medium text-white/80 backdrop-blur-sm transition-all duration-300 hover:border-amber-500/40 hover:bg-white/[0.06] hover:text-white"
                >
                  HOW TO APPLY — DEMO
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
              </div>
            )}

            {/* Official notice */}
            <p className="mt-5 text-[11px] italic text-white/30">
              Official information shared by Pine Hills INAHS. Pine Hills itself does not admit MBBS/BDS students.
            </p>
          </motion.div>

          {/* ═══ RIGHT: Medical admission image ═══ */}
          <motion.div
            initial={reduce ? undefined : { opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={reduce ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className="relative"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5)] lg:aspect-[5/4]">
              <Image
                src="/real-assets/kmu-admission-campaign.png"
                alt="Medical students in white coats on a modern medical university campus"
                fill
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover"
                priority
              />
              {/* Cinematic gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C]/50 via-transparent to-transparent" />
              {/* Red accent glow at bottom-left */}
              <div
                aria-hidden
                className="absolute bottom-0 left-0 h-32 w-32 rounded-full opacity-20 blur-3xl"
                style={{ background: KMU_RED }}
              />
            </div>

            {/* Floating badge: KMU logo on image (white background for visibility) */}
            <div className="absolute right-4 top-4 rounded-lg bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md">
              <Image
                src="/real-assets/kmu-logo.png"
                alt="KMU"
                width={80}
                height={47}
                className="h-auto w-[65px] object-contain"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
