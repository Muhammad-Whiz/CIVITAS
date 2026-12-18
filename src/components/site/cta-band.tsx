"use client";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, Phone } from "lucide-react";
import Link from "next/link";
import { AuroraCanvas } from "@/components/site/canvas/aurora-canvas";
import { Reveal } from "./reveal";

/** Gucci-tier metallic gold liquid CTA band - the closing argument of every page */
export function CtaBand({
  title = "Apply Now for Fall 2026 Admissions",
  body = "Limited seats available. Secure your future in Nursing and Allied Health Sciences at Pine Hills.",
  primary = { label: "Apply Online", href: "/apply" },
  secondary = { label: "Talk to Admissions", href: "tel:0992390409" },
}: {
  title?: string;
  body?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  const reduce = useReducedMotion();

  // Mouse-follow parallax physics
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.4 });

  // Wave art drifts subtly with the cursor
  const waveX = useTransform(sx, [-0.5, 0.5], [-18, 18]);
  const waveY = useTransform(sy, [-0.5, 0.5], [-10, 10]);
  // Particles counter-drift for layered depth
  const particleX = useTransform(sx, [-0.5, 0.5], [14, -14]);
  const particleY = useTransform(sy, [-0.5, 0.5], [12, -12]);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  // Glowing gold ambient particle nodes
  const particles = [
    { left: "7%", top: "28%", size: 6, delay: 0, dur: 5.2 },
    { left: "17%", top: "68%", size: 4, delay: 0.6, dur: 6.1 },
    { left: "30%", top: "20%", size: 5, delay: 1.1, dur: 5.7 },
    { left: "68%", top: "72%", size: 7, delay: 0.3, dur: 6.5 },
    { left: "82%", top: "26%", size: 4, delay: 0.9, dur: 5.4 },
    { left: "92%", top: "56%", size: 5, delay: 1.4, dur: 6.2 },
  ];

  return (
    <section className="container-editorial py-20 lg:py-28">
      <Reveal>
        <div
          onMouseMove={onMouseMove}
          className="grain relative overflow-hidden rounded-[28px] bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 px-6 py-16 text-center shadow-[inset_0_0_60px_rgba(6,27,19,0.3)] sm:px-12 lg:py-24"
        >
          {/* Silk-light shader — molten gold aurora flowing under the waves */}
          <AuroraCanvas variant="gold" speed={0.7} className="opacity-80" />

          {/* Dynamic animated vector line art - flowing luxury sine waves in dark obsidian */}
          <motion.svg
            aria-hidden
            viewBox="0 0 1200 400"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full text-slate-950"
            style={{ opacity: 0.1, x: reduce ? 0 : waveX, y: reduce ? 0 : waveY }}
          >
            <motion.path
              d="M0 200 C 150 120, 300 280, 450 200 S 750 120, 900 200 S 1200 280, 1200 200"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              animate={reduce ? undefined : { opacity: [0.55, 1, 0.55], y: [0, -6, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.path
              d="M0 240 C 150 180, 300 300, 450 240 S 750 180, 900 240 S 1200 300, 1200 240"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              animate={reduce ? undefined : { opacity: [0.4, 0.85, 0.4], y: [0, 6, 0] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
            />
            <motion.path
              d="M0 160 C 150 100, 300 220, 450 160 S 750 100, 900 160 S 1200 220, 1200 160"
              fill="none"
              stroke="currentColor"
              strokeWidth={1}
              animate={reduce ? undefined : { opacity: [0.3, 0.65, 0.3], y: [0, -4, 0] }}
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
            />
          </motion.svg>

          {/* Glowing gold ambient particle nodes - pulse + drift */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ x: reduce ? 0 : particleX, y: reduce ? 0 : particleY }}
          >
            {particles.map((p, i) => (
              <motion.span
                key={i}
                className="absolute rounded-full bg-yellow-100 shadow-[0_0_16px_rgba(254,243,199,0.95)]"
                style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
                animate={
                  reduce
                    ? undefined
                    : { opacity: [0.3, 0.95, 0.3], scale: [1, 1.4, 1], y: [0, -12, 0] }
                }
                transition={{
                  duration: p.dur,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}
          </motion.div>

          {/* Obsidian-emerald edge vignette for extra depth */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_0_120px_rgba(6,27,19,0.28)]"
          />

          {/* Staggered content: tag -> headline -> subtext -> CTAs */}
          <div className="relative z-10">
            <Reveal delay={0.05}>
              <span className="inline-flex items-center rounded-full border border-slate-950/20 bg-slate-950/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-slate-950">
                Fall 2026 • Admissions Open
              </span>
            </Reveal>

            <Reveal delay={0.18}>
              <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-950 lg:text-5xl">
                {title}
              </h2>
            </Reveal>

            <Reveal delay={0.3}>
              <p className="mx-auto mt-4 max-w-xl text-base font-medium text-slate-950/70 lg:text-lg">
                {body}
              </p>
            </Reveal>

            <Reveal delay={0.42}>
              <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Link
                  href={primary.href}
                  className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-slate-950 px-6 py-3.5 font-bold text-white shadow-2xl transition-all hover:bg-slate-900 hover:shadow-[0_0_30px_rgba(242,183,5,0.45)]"
                >
                  {primary.label}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </Link>
                <a
                  href={secondary.href}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-950/30 bg-slate-950/10 px-6 py-3.5 font-semibold text-slate-950 backdrop-blur-md transition-all hover:border-slate-950/50 hover:bg-slate-950/20"
                >
                  <Phone className="h-4 w-4" />
                  {secondary.label}
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
