"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Eye, FileCheck2, Globe, Mail, MapPin, Phone, Target } from "lucide-react";
import { useRef } from "react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { COLLEGE, QEC_CONTENT, QEC_STAFF } from "@/lib/content";

const EASE = [0.22, 1, 0.36, 1] as const;
const TRANSITION = { duration: 0.5, ease: EASE } as const;

/* =============================================================
   BACKGROUND 1 — CONCENTRIC QUALITY RINGS (About + Vision/Mission)
   6 gold concentric circle outlines + radial spokes + center
   node. Represents layered quality systems.
   ============================================================= */
function RingsBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.94, 1, 1.05]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        style={{ y: reduce ? 0 : y, scale: reduce ? 1 : scale }}
        className="absolute -right-[8%] top-1/2 h-[140%] w-[58%] -translate-y-1/2 opacity-[0.15] dark:opacity-[0.08]"
      >
        <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full">
          <g fill="none" stroke="#f5b301" strokeWidth="1.4">
            <circle cx="400" cy="400" r="60" />
            <circle cx="400" cy="400" r="120" />
            <circle cx="400" cy="400" r="180" />
            <circle cx="400" cy="400" r="240" />
            <circle cx="400" cy="400" r="300" />
            <circle cx="400" cy="400" r="360" />
          </g>
          {/* Radial spokes — quality radiating outward */}
          <g stroke="#f5b301" strokeWidth="0.8" opacity="0.6">
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={400 + Math.cos(a) * 70}
                  y1={400 + Math.sin(a) * 70}
                  x2={400 + Math.cos(a) * 350}
                  y2={400 + Math.sin(a) * 350}
                />
              );
            })}
          </g>
          {/* Center gold node */}
          <circle cx="400" cy="400" r="6" fill="#f5b301" />
          <circle cx="400" cy="400" r="14" fill="none" stroke="#f5b301" strokeWidth="0.8" opacity="0.5" />
        </svg>
      </motion.div>
    </div>
  );
}

/* =============================================================
   BACKGROUND 2 — ACADEMIC LAUREL (QEC Staff)
   Tiled laurel-wreath motif in gold. Each tile is a paired
   branch with leaves tied at the base.
   ============================================================= */
function LaurelBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-20, 20]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: reduce ? 0 : y }} className="absolute inset-0 opacity-[0.14] dark:opacity-[0.08]">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <defs>
            <pattern id="qec-laurel" width="240" height="240" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="#f5b301" strokeWidth="1.1" strokeLinecap="round">
                {/* Left branch */}
                <path d="M120,200 C 96,168 80,130 86,90" />
                <ellipse cx="100" cy="178" rx="12" ry="5" transform="rotate(-50 100 178)" />
                <ellipse cx="90" cy="148" rx="12" ry="5" transform="rotate(-62 90 148)" />
                <ellipse cx="86" cy="118" rx="12" ry="5" transform="rotate(-78 86 118)" />
                {/* Right branch mirrored */}
                <path d="M120,200 C 144,168 160,130 154,90" />
                <ellipse cx="140" cy="178" rx="12" ry="5" transform="rotate(50 140 178)" />
                <ellipse cx="150" cy="148" rx="12" ry="5" transform="rotate(62 150 148)" />
                <ellipse cx="154" cy="118" rx="12" ry="5" transform="rotate(78 154 118)" />
                {/* Ribbon tie at base */}
                <path d="M114,200 C 110,205 110,214 120,218 C 130,214 130,205 126,200 Z" fill="#f5b301" stroke="none" opacity="0.7" />
              </g>
            </pattern>
          </defs>
          <rect width="1200" height="800" fill="url(#qec-laurel)" />
        </svg>
      </motion.div>
    </div>
  );
}

/* =============================================================
   BACKGROUND 3 — NETWORK TOPOLOGY (Contact)
   Connected gold nodes representing the quality-assurance
   network. Sits on the dark canvas `#061B13`.
   ============================================================= */
const NETWORK_NODES: ReadonlyArray<readonly [number, number]> = [
  [120, 120], [320, 80], [540, 160], [760, 100], [980, 180], [1140, 120],
  [200, 320], [420, 280], [620, 360], [840, 300], [1060, 340],
  [100, 520], [320, 480], [520, 560], [740, 500], [960, 540], [1140, 480],
  [180, 720], [420, 680], [640, 740], [860, 690], [1080, 720],
];
const NETWORK_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5],
  [6, 7], [7, 8], [8, 9], [9, 10],
  [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
  [17, 18], [18, 19], [19, 20], [20, 21],
  [0, 6], [2, 7], [4, 9], [5, 10],
  [6, 11], [8, 12], [10, 15],
  [11, 17], [13, 18], [15, 19], [16, 21],
  [1, 7], [3, 8], [7, 13], [9, 14],
];

function NetworkBackground() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: reduce ? 0 : y, opacity: 0.15 }} className="absolute inset-0">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <g stroke="#f5b301" strokeWidth="0.9" opacity="0.7">
            {NETWORK_EDGES.map(([a, b], i) => (
              <line
                key={`e-${i}`}
                x1={NETWORK_NODES[a][0]}
                y1={NETWORK_NODES[a][1]}
                x2={NETWORK_NODES[b][0]}
                y2={NETWORK_NODES[b][1]}
              />
            ))}
          </g>
          <g fill="#f5b301">
            {NETWORK_NODES.map(([x, ny], i) => (
              <circle key={`n-${i}`} cx={x} cy={ny} r="4" />
            ))}
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

export default function QecPage() {
  return (
    <>
      <PageHero
        theme="steel"
        eyebrow="Quality Enhancement Cell"
        title="Quality is not an act. It is a system."
        accentWords={["system."]}
        description="Established in 2024 under the umbrella of the Quality Assurance Agency of Khyber Medical University, Peshawar and the Higher Education Commission."
        image="/real-assets/campus-event-1.jpg"
        breadcrumb={[{ label: "QEC", href: "/qec" }]}
      />

      {/* =========================================================
          SECTION 2 — ABOUT + VISION/MISSION (Concentric rings)
          ========================================================= */}
      <section className="relative overflow-hidden bg-background">
        <RingsBackground />
        <div className="container-editorial relative grid gap-12 py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-28">
          <div>
            <SectionHead eyebrow="About QEC" title="A quality culture, by design." accentWords={["design."]} />
            <Reveal delay={0.15}>
              <p className="mt-6 text-[15.5px] leading-relaxed text-muted-foreground">{QEC_CONTENT.about}</p>
            </Reveal>
          </div>
          <div className="space-y-5">
            <Reveal delay={0.1}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={TRANSITION}
                className="rounded-2xl border border-slate-200/80 bg-white/90 p-7 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.04)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_22px_50px_rgba(245,158,11,0.14)] dark:border-amber-500/20 dark:bg-slate-900/80"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-[0_0_18px_rgba(245,158,11,0.4)]">
                    <Eye className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <p className="font-mono-label text-[10px] text-muted-foreground">Vision</p>
                </div>
                <p className="mt-4 text-[14px] leading-relaxed text-foreground/85">{QEC_CONTENT.vision}</p>
              </motion.div>
            </Reveal>
            <Reveal delay={0.2}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={TRANSITION}
                className="rounded-2xl border border-slate-200/80 bg-white/90 p-7 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.04)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_22px_50px_rgba(245,158,11,0.14)] dark:border-amber-500/20 dark:bg-slate-900/80"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-[0_0_18px_rgba(245,158,11,0.4)]">
                    <Target className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <p className="font-mono-label text-[10px] text-muted-foreground">Mission</p>
                </div>
                <p className="mt-4 text-[14px] leading-relaxed text-foreground/85">{QEC_CONTENT.mission}</p>
              </motion.div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 2b — OBJECTIVES + FUNCTIONS (pine band, kept)
          ========================================================= */}
      <section className="bg-pine text-white dark:bg-pine-deep">
        <div className="container-editorial grid gap-16 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <SectionHead
              dark
              eyebrow="Objectives"
              title="What QEC exists to do."
              accentWords={["do."]}
            />
            <StaggerGroup className="mt-8 space-y-4">
              {QEC_CONTENT.objectives.map((obj, i) => (
                <StaggerItem key={i}>
                  <div className="flex gap-4 rounded-[18px] border border-white/10 bg-white/5 p-5">
                    <span className="font-mono-label text-[20px] text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-[13.5px] leading-relaxed text-white/80">{obj}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
          <div>
            <SectionHead
              dark
              eyebrow="Functions of QEC"
              title="How QEC operates."
              accentWords={["operates."]}
            />
            <StaggerGroup className="mt-8 space-y-4">
              {QEC_CONTENT.functions.map((fn, i) => (
                <StaggerItem key={i}>
                  <div className="flex gap-4 rounded-[18px] border border-white/10 bg-white/5 p-5">
                    <span className="font-mono-label text-[20px] text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-[13.5px] leading-relaxed text-white/80">{fn}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 3 — QEC STAFF + SURVEY (Academic laurel)
          ========================================================= */}
      <section className="relative overflow-hidden bg-background">
        <LaurelBackground />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead eyebrow="Team" title="QEC Staff." accentWords={["Staff."]} body="The people responsible for quality at Pine Hills." />
          <StaggerGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {QEC_STAFF.map((member) => (
              <StaggerItem key={member.name}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={TRANSITION}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white/90 p-5 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_18px_44px_rgba(245,158,11,0.14)] dark:border-amber-500/20 dark:bg-slate-900/80"
                >
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-amber-500/40 bg-gold/12 font-mono-label text-[14px] text-gold shadow-[0_0_0_4px_rgba(245,158,11,0.08)]">
                    {member.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-foreground">{member.name}</p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">{member.role}</p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Survey proformas */}
          <Reveal delay={0.15}>
            <motion.div
              whileHover={{ y: -2 }}
              transition={TRANSITION}
              className="mt-14 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur-md transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_18px_44px_rgba(245,158,11,0.12)] dark:border-amber-500/20 dark:bg-slate-900/80"
            >
              <div className="border-b border-border bg-background/60 px-7 py-5 dark:bg-void/40">
                <p className="display-tight text-xl text-foreground">Survey Proformas</p>
              </div>
              <div className="grid gap-x-8 gap-y-3 p-7 sm:grid-cols-2 lg:grid-cols-4">
                {QEC_CONTENT.surveyProformas.map((form) => (
                  <div key={form} className="flex items-center gap-2.5 text-[13.5px] text-foreground/80">
                    <FileCheck2 className="h-4 w-4 shrink-0 text-gold" />
                    {form}
                  </div>
                ))}
              </div>
            </motion.div>
          </Reveal>
        </div>
      </section>

      {/* =========================================================
          SECTION 4 — CONTACT (Network topology, dark canvas)
          ========================================================= */}
      <section className="relative overflow-hidden bg-[#061B13] text-white">
        <NetworkBackground />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            dark
            eyebrow="Contact QEC"
            title="Reach the quality cell."
            accentWords={["cell."]}
            body="For program reviews, audit reports, and quality concerns, the QEC office is your first point of contact."
          />
          <StaggerGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Phone, label: "Phone", value: COLLEGE.phone },
              { icon: Mail, label: "Email", value: COLLEGE.email },
              { icon: MapPin, label: "Address", value: "QEC, Pine Hills INAHS, Abbottabad" },
              { icon: Globe, label: "Website", value: "pinehills.edu.pk" },
            ].map((item) => (
              <StaggerItem key={item.label}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={TRANSITION}
                  className="rounded-2xl border border-amber-500/20 bg-slate-950/60 p-6 backdrop-blur-xl shadow-[0_2px_12px_rgba(0,0,0,0.25)] transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_18px_44px_rgba(245,158,11,0.18)]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-[0_0_18px_rgba(245,158,11,0.4)]">
                    <item.icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <p className="font-mono-label mt-4 text-[10px] text-amber-200/70">{item.label}</p>
                  <p className="mt-1.5 text-[13.5px] font-semibold text-white">{item.value}</p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}
