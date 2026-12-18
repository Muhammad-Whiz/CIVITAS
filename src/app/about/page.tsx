"use client";

import { motion, useMotionValue, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Building2, Compass, Eye, HeartHandshake, Target } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { CtaBand } from "@/components/site/cta-band";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { TiltCard } from "@/components/site/tilt-card";
import { BOARD, LEADERS, MISSION, VISION } from "@/lib/content";

const EASE = [0.22, 1, 0.36, 1] as const;
const TRANSITION = { duration: 0.5, ease: EASE } as const;

const VALUES = [
  {
    icon: HeartHandshake,
    title: "Compassion First",
    body: "Every lesson is anchored in empathy. We train professionals who treat people, not just conditions.",
  },
  {
    icon: Target,
    title: "Clinical Excellence",
    body: "Rigorous skill standards, honest assessment, and real hospital exposure from the earliest semesters.",
  },
  {
    icon: Compass,
    title: "Integrity & Ethics",
    body: "Professional ethics and discipline are taught, modeled, and expected. In class and on the ward.",
  },
  {
    icon: Building2,
    title: "Community Impact",
    body: "From Abbottabad to all of KPK, our graduates carry healthcare where it is needed most.",
  },
];

const TIMELINE = [
  {
    year: "1980s",
    title: "Four decades in education",
    body: "Mr. Mushtaq Ahmed Ghani begins a career in education that will span more than forty years, building the philosophy, discipline and community trust that Pine Hills is founded upon.",
  },
  {
    year: "2021",
    title: "Pine Hills INAHS is established",
    body: "Pine Hills Institute of Nursing & Allied Health Sciences opens in Abbottabad with a vision to bridge the gap between theory and compassionate clinical practice.",
  },
  {
    year: "Affiliation",
    title: "Khyber Medical University",
    body: "The institute becomes affiliated with KMU Peshawar. Degrees, examinations and academic standards anchored in the public-sector medical university of Khyber Pakhtunkhwa.",
  },
  {
    year: "Growth",
    title: "Two faculties, eight programmes",
    body: "Nursing and Allied Health Sciences grow into full faculties, from the flagship BS Nursing to Radiology, Anesthesia and Surgical technology, with clinical training at Ayub Medical Complex, DHQ and IDC.",
  },
  {
    year: "Today",
    title: "A tradition of ceremony & service",
    body: "The capping ceremony and Nightingale Pledge now mark the beginning of every cohort's journey, before families, faculty and clinical partners.",
  },
];

/* =============================================================
   BACKGROUND LAYER 1 — CONSTELLATION NETWORK (Mission & Vision)
   Golden nodes connected by hairline edges on dark pine canvas.
   Scroll-coupled vertical drift; reduced-motion freezes it.
   ============================================================= */
const CONST_NODES: ReadonlyArray<readonly [number, number]> = [
  [60, 80], [160, 180], [240, 110], [330, 220], [420, 130], [510, 250],
  [600, 100], [690, 200], [780, 130], [880, 230], [970, 110], [1080, 200], [1160, 120],
  [110, 380], [220, 460], [330, 380], [430, 500], [540, 410], [640, 520],
  [740, 380], [850, 470], [950, 380], [1060, 470], [1160, 410],
  [60, 620], [180, 700], [290, 620], [410, 720], [520, 640], [640, 720],
  [760, 620], [870, 700], [980, 640], [1090, 720], [1180, 660],
];
const CONST_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12],
  [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23],
  [24, 25], [25, 26], [26, 27], [27, 28], [28, 29], [29, 30], [30, 31], [31, 32], [32, 33],
  [1, 13], [3, 14], [5, 15], [7, 17], [9, 19], [11, 21],
  [14, 24], [16, 25], [18, 27], [20, 29], [22, 31], [23, 32],
  [4, 16], [6, 18], [8, 20], [10, 22], [12, 23],
];

function ConstellationBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-28, 28]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useTransform(mx, [-0.5, 0.5], [-12, 12]);
  const py = useTransform(my, [-0.5, 0.5], [-8, 8]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      onMouseMove={(e) => {
        if (reduce) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - rect.left) / rect.width - 0.5);
        my.set((e.clientY - rect.top) / rect.height - 0.5);
      }}
    >
      <motion.div style={{ y: reduce ? 0 : y, x: reduce ? 0 : px, opacity: 0.15 }} className="absolute inset-0">
        <motion.div style={{ y: reduce ? 0 : py }} className="absolute inset-0">
          <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
            <g stroke="#f59e0b" strokeWidth="1" fill="none">
              {CONST_EDGES.map(([a, b], i) => (
                <line key={i} x1={CONST_NODES[a][0]} y1={CONST_NODES[a][1]} x2={CONST_NODES[b][0]} y2={CONST_NODES[b][1]} />
              ))}
            </g>
            <g fill="#f5b301">
              {CONST_NODES.map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="2.5" />
              ))}
            </g>
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* =============================================================
   BACKGROUND LAYER 2 — FLOWING ORGANIC WAVES (Values)
   Four horizontal sine ribbons in amber/gold on light canvas.
   ============================================================= */
function WavesBackground() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        style={{ opacity: 0.15 }}
      >
        <motion.path
          d="M0 120 C 150 60, 300 180, 450 120 S 750 60, 900 120 S 1200 180, 1200 120"
          fill="none"
          stroke="#d97706"
          strokeWidth="1.5"
          animate={reduce ? undefined : { x: [0, -40, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M0 280 C 150 220, 300 340, 450 280 S 750 220, 900 280 S 1200 340, 1200 280"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="1.25"
          animate={reduce ? undefined : { x: [0, 30, 0] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
        />
        <motion.path
          d="M0 480 C 150 420, 300 540, 450 480 S 750 420, 900 480 S 1200 540, 1200 480"
          fill="none"
          stroke="#ca8a04"
          strokeWidth="1.5"
          animate={reduce ? undefined : { x: [0, -36, 0] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
        />
        <motion.path
          d="M0 660 C 150 600, 300 720, 450 660 S 750 600, 900 660 S 1200 720, 1200 660"
          fill="none"
          stroke="#d97706"
          strokeWidth="1.25"
          animate={reduce ? undefined : { x: [0, 28, 0] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut", delay: 1.8 }}
        />
      </motion.svg>
    </div>
  );
}

/* =============================================================
   BACKGROUND LAYER 3 — DNA HELIX (History Timeline)
   Two intertwining sine ribbons in emerald/gold — symbol of growth.
   ============================================================= */
function DnaBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-2, 2]);
  const y = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  // Strand intersection x-coordinates (where y1 == y2 == 400)
  const intersections = [0, 300, 600, 900, 1200];

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: reduce ? 0 : y, rotate: reduce ? 0 : rotate, opacity: 0.15 }} className="absolute inset-0">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          {/* Emerald strand */}
          <path
            d="M0 400 C 100 200, 200 600, 300 400 S 500 200, 600 400 S 800 600, 900 400 S 1100 200, 1200 400"
            fill="none"
            stroke="#10b981"
            strokeWidth="1.5"
          />
          {/* Gold strand (offset, intertwines) */}
          <path
            d="M0 400 C 100 600, 200 200, 300 400 S 500 600, 600 400 S 800 200, 900 400 S 1100 600, 1200 400"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1.5"
          />
          {/* Cross-rungs where the strands meet */}
          <g stroke="#f59e0b" strokeWidth="0.75" opacity="0.6">
            {Array.from({ length: 11 }).map((_, i) => {
              const t = i / 10;
              const x = t * 1200;
              const phase = (t * 4 * Math.PI) % (2 * Math.PI);
              const y1 = 400 + Math.sin(phase) * 200;
              const y2 = 400 - Math.sin(phase) * 200;
              return <line key={`rung-${i}`} x1={x} y1={y1} x2={x} y2={y2} />;
            })}
          </g>
          {/* Prosperity lines — horizontal dashed rays connecting intersection nodes */}
          <g stroke="#f59e0b" strokeWidth="0.7" opacity="0.55" strokeDasharray="3 4">
            {intersections.map((x, i) =>
              i < intersections.length - 1 ? (
                <line
                  key={`prosperity-${i}`}
                  x1={x + 20}
                  y1={400}
                  x2={intersections[i + 1] - 20}
                  y2={400}
                />
              ) : null
            )}
          </g>
          {/* Golden prosperity nodes at strand intersections */}
          <g fill="#f59e0b">
            {intersections.map((x, i) => (
              <g key={`node-${i}`}>
                <circle cx={x} cy={400} r="15" fill="none" stroke="#f59e0b" strokeWidth="0.8" opacity="0.45" />
                <circle cx={x} cy={400} r="6.5" />
              </g>
            ))}
          </g>
          {/* Small midpoint prosperity dots at rung center crossings (skip the ones coinciding with intersection nodes) */}
          <g fill="#f59e0b" opacity="0.7">
            {Array.from({ length: 11 }).map((_, i) => {
              if (i === 0 || i === 5 || i === 10) return null;
              const t = i / 10;
              const x = t * 1200;
              return <circle key={`mid-${i}`} cx={x} cy={400} r="2.5" />;
            })}
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

/* =============================================================
   BACKGROUND LAYER 4 — PARTICLE MESH (Leadership)
   Scattered golden nodes with connecting hairlines — denser top.
   ============================================================= */
const MESH_NODES: ReadonlyArray<readonly [number, number]> = [
  [70, 60], [180, 120], [290, 70], [400, 130], [510, 80], [620, 140], [730, 90], [840, 150], [950, 100], [1060, 160], [1160, 90],
  [110, 240], [220, 300], [330, 250], [440, 310], [550, 260], [660, 320], [770, 270], [880, 330], [990, 280], [1100, 340],
  [60, 440], [180, 500], [290, 460], [400, 510], [510, 470], [620, 520], [730, 480], [840, 530], [950, 490], [1060, 540],
  [120, 660], [240, 720], [360, 680], [480, 730], [600, 690], [720, 740], [840, 700], [960, 750], [1080, 710],
];
const MESH_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10],
  [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20],
  [21, 22], [22, 23], [23, 24], [24, 25], [25, 26], [26, 27], [27, 28], [28, 29], [29, 30],
  [31, 32], [32, 33], [33, 34], [34, 35], [35, 36], [36, 37], [37, 38],
  [0, 11], [2, 12], [4, 14], [6, 16], [8, 18], [10, 20],
  [11, 21], [13, 22], [15, 24], [17, 26], [19, 28],
  [21, 31], [23, 32], [25, 34], [27, 36], [29, 38],
  [1, 11], [3, 13], [5, 15], [7, 17], [9, 19],
  [12, 21], [14, 23], [16, 25], [18, 27], [20, 29],
  [22, 31], [24, 33], [26, 35], [28, 37],
];

function MeshBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-20, 20]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: reduce ? 0 : y, opacity: 0.15 }} className="absolute inset-0">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <g stroke="#f59e0b" strokeWidth="0.75" fill="none">
            {MESH_EDGES.map(([a, b], i) => (
              <line key={i} x1={MESH_NODES[a][0]} y1={MESH_NODES[a][1]} x2={MESH_NODES[b][0]} y2={MESH_NODES[b][1]} />
            ))}
          </g>
          <g fill="#f5b301">
            {MESH_NODES.map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={i % 4 === 0 ? 3 : 2} />
            ))}
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

/* =============================================================
   BACKGROUND LAYER 5 — GEOMETRIC GRID (Board of Governors)
   Thin intersecting orthogonal lines forming a subtle lattice.
   ============================================================= */
function GridBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: reduce ? 0 : y, opacity: 0.14 }} className="absolute inset-0">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern id="gov-grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#0b1f17" strokeWidth="0.75" />
            </pattern>
            <pattern id="gov-diag" width="160" height="160" patternUnits="userSpaceOnUse">
              <path d="M 0 0 L 160 160 M 160 0 L 0 160" fill="none" stroke="#f59e0b" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="1200" height="800" fill="url(#gov-grid)" />
          <rect width="1200" height="800" fill="url(#gov-diag)" />
        </svg>
      </motion.div>
    </div>
  );
}

/* ============================================================= */

function LeadershipCard({ leader, index }: { leader: (typeof LEADERS)[number]; index: number }) {
  return (
    <Reveal delay={index * 0.08} className="h-full">
      <TiltCard intensity={6}>
        <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-amber-500/20 bg-background transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-amber-500/40 hover:shadow-[0_24px_60px_rgba(245,158,11,0.18)]">
          {/* Portrait - replaced with initials avatar (no real photo) */}
          <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-900 via-pine to-slate-950">
            {/* Decorative constellation overlay */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.30]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 30% 35%, rgba(245, 158, 11, 0.45) 0%, transparent 35%), radial-gradient(circle at 70% 70%, rgba(217, 119, 6, 0.30) 0%, transparent 40%)",
              }}
            />
            {/* Initials avatar */}
            <div className="absolute inset-0 grid place-items-center">
              <div className="relative">
                <div
                  aria-hidden
                  className="absolute -inset-6 rounded-full opacity-50"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(245, 158, 11, 0.35) 0%, transparent 70%)",
                    filter: "blur(16px)",
                  }}
                />
                <div className="relative grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 text-[28px] font-bold text-slate-950 shadow-[0_0_40px_rgba(245,158,11,0.45)] ring-4 ring-white/10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110">
                  {leader.initials}
                </div>
              </div>
            </div>
            {/* Premium obsidian gradient overlay (spec-defined) */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
              <div>
                <p className="font-mono-label text-[9.5px] text-gold">{leader.role}</p>
                <h3 className="display-tight mt-1 text-[20px] text-white">{leader.name}</h3>
                <p className="mt-0.5 text-[12px] text-white/60">{leader.experience}</p>
              </div>
              <span className="display-tight grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold text-[15px] text-ink shadow-lg shadow-amber-500/30">
                {leader.initials}
              </span>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-7">
            <p className="text-[14.5px] italic leading-relaxed text-muted-foreground">&ldquo;{leader.message}&rdquo;</p>
            <p className="mt-5 border-t border-border pt-4 text-[13px] font-semibold text-foreground">
              {leader.name}
              <span className="ml-2 font-normal text-muted-foreground">· {leader.role}</span>
            </p>
          </div>
        </article>
      </TiltCard>
    </Reveal>
  );
}

/* ============================================================= */

export default function AboutPage() {
  return (
    <>
      <PageHero
        theme="cream"
        eyebrow="About Us · INAHS Abbottabad"
        title="Founded on a 40-year dream of care."
        accentWords={["dream"]}
        description="Pine Hills Institute of Nursing and Allied Health Sciences was established in 2021 to advance nursing and allied health education. A center of excellence where knowledge, skill, and compassion come together."
        image="/real-assets/campus-wide.jpg"
        breadcrumb={[{ label: "About", href: "/about" }]}
        cta={{ label: "Meet our programs", href: "/academics" }}
      />

      {/* ============================================================== */}
      {/* ROYAL SEAL STRIP — the ivory crest identity band (About only)  */}
      {/* Deep pine canvas, medallion serif statement, mono credentials  */}
      {/* ============================================================== */}
      <section className="relative overflow-hidden bg-pine-deep text-white" aria-label="Institutional identity">
        {/* ambient gold atmosphere */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 55% 70% at 18% 30%, rgba(242,183,5,0.10), transparent 62%)" }}
        />
        <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-editorial relative flex flex-col items-center gap-8 py-14 text-center lg:flex-row lg:gap-12 lg:py-16 lg:text-left">
          <Reveal>
            <div className="relative shrink-0">
              {/* slow rotating seal ring */}
              <span
                aria-hidden
                className="absolute -inset-3 rounded-full border border-dashed border-[#f2b705]/30"
                style={{ animation: "spin 40s linear infinite" }}
              />
              <Image
                src="/real-assets/crest/crest-ivory.webp"
                alt="Pine Hills INAHS ivory crest"
                width={128}
                height={123}
                sizes="128px"
                className="crest-medallion relative h-28 w-28 lg:h-32 lg:w-32"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="font-serif-italic text-[clamp(24px,3vw,34px)] leading-[1.15] text-[color:var(--ivory)]">
              A center of excellence where knowledge, skill, and{" "}
              <span className="text-gold-gradient">compassion</span> come together.
            </p>
          </Reveal>
          <Reveal delay={0.2} className="lg:ml-auto">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono-label text-[9px] text-white/45 lg:flex-col lg:items-end lg:gap-2">
              <span>Est. 2021</span>
              <span aria-hidden className="hidden h-px w-8 bg-[#f2b705]/40 lg:block" />
              <span>KMU Affiliated</span>
              <span aria-hidden className="hidden h-px w-8 bg-[#f2b705]/40 lg:block" />
              <span>Abbottabad · Pakistan</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 2 — MISSION & VISION (constellation network)           */}
      {/* ============================================================== */}
      <section className="relative overflow-hidden bg-pine text-white grain dark:bg-pine-deep">
        <ConstellationBackground />
        <div className="container-editorial relative grid gap-5 py-16 lg:grid-cols-2 lg:py-24">
          <Reveal>
            <div className="group h-full rounded-[22px] border border-amber-500/20 bg-white/[0.04] p-8 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-amber-500/40 hover:bg-white/[0.06] lg:p-10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-400/20 to-amber-600/10 border border-amber-500/30 text-gold drop-shadow-[0_0_12px_rgba(245,158,11,0.4)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110">
                <Target className="h-5.5 w-5.5" />
              </span>
              <h2 className="display-tight mt-6 text-2xl lg:text-3xl">Our Mission</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-white/65">{MISSION}</p>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="group h-full rounded-[22px] border border-amber-500/20 bg-white/[0.04] p-8 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-amber-500/40 hover:bg-white/[0.06] lg:p-10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-amber-400/20 to-amber-600/10 border border-amber-500/30 text-gold drop-shadow-[0_0_12px_rgba(245,158,11,0.4)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110">
                <Eye className="h-5.5 w-5.5" />
              </span>
              <h2 className="display-tight mt-6 text-2xl lg:text-3xl">Our Vision</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-white/65">{VISION}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 3 — VALUES (flowing organic waves)                     */}
      {/* ============================================================== */}
      <section className="relative overflow-hidden bg-background">
        <WavesBackground />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            align="center"
            eyebrow="What We Stand For"
            title="Values that shape every graduate."
            accentWords={["Values"]}
          />
          <StaggerGroup className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <StaggerItem key={v.title} className="h-full">
                <div className="group h-full rounded-2xl border border-slate-200/80 bg-white/90 p-6 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-amber-500/40 hover:shadow-[0_18px_50px_rgba(245,158,11,0.12)] dark:border-amber-500/20 dark:bg-slate-900/90">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-amber-400/20 to-amber-600/10 border border-amber-500/30 text-gold drop-shadow-[0_0_8px_rgba(245,158,11,0.3)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-6">
                    <v.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-[16px] font-bold text-foreground">{v.title}</h3>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">{v.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 4 — HISTORY TIMELINE (DNA helix)                        */}
      {/* ============================================================== */}
      <section id="history" className="scroll-mt-24 relative overflow-hidden bg-parchment dark:bg-card">
        <DnaBackground />
        <div className="container-editorial relative py-20 lg:py-24">
          <SectionHead
            eyebrow="Our History"
            title="A dream four decades in the making."
            accentWords={["making."]}
            body="Pine Hills stands on a lifetime of educational leadership, and a focused mission to bring world-class healthcare education to Abbottabad."
          />
          <div className="relative mt-14">
            {/* timeline rail */}
            <div aria-hidden className="absolute left-[19px] top-2 bottom-2 w-px bg-border md:left-1/2" />
            <ol className="space-y-8">
              {TIMELINE.map((item, i) => (
                <motion.li
                  key={item.year}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, delay: 0.08 * i, ease: EASE }}
                  className={`relative grid gap-3 pl-14 md:grid-cols-2 md:gap-12 md:pl-0 ${i % 2 === 1 ? "md:text-left" : ""}`}
                >
                  {/* Gold pulse dot */}
                  <span
                    aria-hidden
                    className="absolute left-[11px] top-2 grid h-[17px] w-[17px] place-items-center rounded-full border-[3px] border-gold bg-background md:left-1/2 md:-translate-x-1/2"
                  >
                    <span className="block h-1.5 w-1.5 rounded-full bg-gold animate-pulse-ring" />
                  </span>
                  <div className={`group rounded-2xl border border-slate-200/80 bg-white/90 p-4 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-[0_18px_50px_rgba(245,158,11,0.18)] dark:border-amber-500/20 dark:bg-slate-900/80 ${i % 2 === 1 ? "md:order-2 md:ml-14" : "md:mr-14 md:text-right"}`}>
                    <span className="font-mono-label inline-flex rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-[9.5px] text-amber-600 dark:text-amber-400">
                      {item.year}
                    </span>
                    <h3 className="mt-3 text-[18px] font-bold text-foreground">{item.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{item.body}</p>
                  </div>
                  <div className="hidden md:block" />
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 5 — LEADERSHIP (particle mesh)                          */}
      {/* ============================================================== */}
      <section id="leadership" className="scroll-mt-24 relative overflow-hidden bg-parchment dark:bg-card">
        <MeshBackground />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            eyebrow="Leadership"
            title="Messages from our visionaries."
            accentWords={["visionaries."]}
            body="The minds leading our journey, with over four decades of combined devotion to education."
          />
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {LEADERS.map((leader, i) => (
              <LeadershipCard key={leader.name} leader={leader} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SECTION 6 — BOARD OF GOVERNORS (geometric grid)                */}
      {/* ============================================================== */}
      <section id="governance" className="scroll-mt-24 relative overflow-hidden bg-background">
        <GridBackground />
        <div className="container-editorial relative py-20 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <div>
              <SectionHead
                eyebrow="Governance"
                title="Board of Governors."
                accentWords={["Governors."]}
                body="Distinguished educators, healthcare leaders, and regulators who keep Pine Hills accountable to the highest standards."
              />
              <Reveal delay={0.2}>
                <div className="mt-8 overflow-hidden rounded-2xl border border-amber-500/20 shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
                  <Image
                    src="/real-assets/nursing-college.jpg"
                    alt="Pine Hills lecture hall"
                    width={800}
                    height={533}
                    className="h-56 w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                  />
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <ol className="overflow-hidden rounded-[22px] border border-amber-500/20 bg-white/80 backdrop-blur-md dark:bg-card/80">
                {BOARD.map((member, i) => (
                  <motion.li
                    key={member.name}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.05, ease: EASE }}
                    className="group flex items-center gap-5 border-b border-border px-6 py-5 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] last:border-b-0 hover:bg-amber-50/50 dark:hover:bg-amber-500/5"
                  >
                    <span className="font-mono-label w-8 shrink-0 text-[10px] text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <div className="flex-1">
                      <p className="text-[15px] font-semibold text-foreground">{member.name}</p>
                      <p className="mt-0.5 text-[12.5px] text-muted-foreground">{member.designation}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-transparent transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-gold" />
                  </motion.li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
