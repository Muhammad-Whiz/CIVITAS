"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  FileText,
  PenLine,
  Send,
  Trophy,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/site/cta-band";
import { CrestSeal } from "@/components/site/crest-seal";
import { SectionCanvas } from "@/components/site/canvas/section-canvas";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { TiltCard } from "@/components/site/tilt-card";
import { ADMISSION_SCHEDULE, APPLY_STEPS, DEPARTMENTS, PROGRAMS, REQUIRED_DOCS } from "@/lib/content";

const STEP_ICONS = [FileText, PenLine, Send, ClipboardList, Trophy];

const CRITERIA_NOTES = [
  {
    program: "BS Nursing (4 Years)",
    rows: [
      ["Eligibility", "F.Sc (Pre-Medical) with at least 50% marks"],
      ["Age limit", "17 – 35 years"],
    ],
  },
  {
    program: "Post RN BSN (2 Years)",
    rows: [
      ["Eligibility", "Diploma in General Nursing"],
      ["Experience", "One year after midwifery / specialization"],
      ["Registration", "Valid PNC registration"],
    ],
  },
  {
    program: "CNA Diploma",
    rows: [
      ["Eligibility", "Matric with Science"],
      ["Age limit", "15 – 30 years"],
    ],
  },
  {
    program: "LHV Diploma",
    rows: [
      ["Eligibility", "Matric with Science (Biology preferred)"],
      ["Open to", "Female candidates only"],
    ],
  },
  {
    program: "BS Radiology · Surgical · Anesthesia (4 Years)",
    rows: [
      ["Eligibility", "F.Sc (Pre-Medical) with minimum 50% marks"],
      ["Age limit", "17 – 35 years"],
    ],
  },
  {
    program: "B-Pharmacy (2 Years Diploma)",
    rows: [
      ["Eligibility", "F.Sc (Pre-Medical) with minimum 50% marks"],
      ["Age limit", "17 – 35 years"],
    ],
  },
];

/* ---------- Process flow SVG background ---------- */

function ProcessFlowBg({ opacity = 0.06 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold"
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="adm-flow" width="280" height="180" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {/* Numbered step circles */}
            <circle cx="40" cy="40" r="22" />
            <circle cx="160" cy="40" r="22" />
            <circle cx="240" cy="100" r="22" />
            <circle cx="120" cy="140" r="22" />
            {/* Arrows between steps */}
            <line x1="62" y1="40" x2="138" y2="40" strokeWidth="1.5" />
            <path d="M135 40 L132 36 M135 40 L132 44" />
            <path d="M175 50 C 200 70, 220 80, 240 80" strokeWidth="1.5" />
            <path d="M238 82 L235 78 M238 82 L235 86" />
            <path d="M225 110 C 200 120, 160 130, 145 135" strokeWidth="1.5" />
            <path d="M147 132 L150 130 M147 132 L150 134" />
            <path d="M100 130 C 80 100, 60 70, 50 60" strokeWidth="1.5" />
            <path d="M52 62 L48 58 M52 62 L48 65" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#adm-flow)" />
    </svg>
  );
}

function ArrowStepBg({ opacity = 0.05 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold"
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="adm-arrows" width="160" height="120" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="20" y1="60" x2="120" y2="60" strokeWidth="1.6" />
            <path d="M120 60 L110 54 M120 60 L110 66" strokeWidth="1.8" />
            <line x1="20" y1="20" x2="60" y2="20" strokeWidth="1.2" />
            <path d="M60 20 L54 17 M60 20 L54 23" />
            <line x1="20" y1="100" x2="80" y2="100" strokeWidth="1.2" />
            <path d="M80 100 L74 97 M80 100 L74 103" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#adm-arrows)" />
    </svg>
  );
}

export default function AdmissionsPage() {
  return (
    <>
      <PageHero
        theme="bordeaux"
        eyebrow="Admissions · Fall 2026"
        title="Your white coat starts with one form."
        accentWords={["one", "form."]}
        description="We've made admission at INAHS Abbottabad simple, transparent, and merit-based. Five steps between you and your healthcare career."
        image="/real-assets/campus-1.webp"
        breadcrumb={[{ label: "Admissions", href: "/admissions" }]}
        cta={{ label: "Start online application", href: "/apply" }}
      />

      {/* 5 steps - Uber editorial numbered rows with process flow SVG */}
      <section className="relative overflow-hidden bg-background">
        <ProcessFlowBg opacity={0.06} />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            eyebrow="How to Apply"
            title="Five steps. Zero confusion."
            accentWords={["Zero", "confusion."]}
            body="At INAHS Abbottabad, the admission process is simple and transparent so students can easily apply to their desired programs."
          />
          <div className="mt-14 divide-y divide-border border-y border-border">
            {APPLY_STEPS.map((step, i) => {
              const Icon = STEP_ICONS[i];
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-8% 0px" }}
                  transition={{ duration: 0.7, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="group grid gap-3 py-7 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:grid-cols-[90px_1fr_auto] sm:items-center sm:gap-8 lg:py-8"
                >
                  {/* Glass card with gold numbered badge */}
                  <span className="display-hero inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-background/70 text-[20px] text-gold backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-gold group-hover:bg-gold group-hover:text-ink sm:h-14 sm:w-14 sm:text-[26px]">
                    {step.step}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-3 text-[18px] font-bold text-foreground lg:text-[21px]">
                      <Icon className="h-5 w-5 text-gold" />
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">{step.body}</p>
                  </div>
                  <ArrowUpRight className="hidden h-6 w-6 text-transparent transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold sm:block" />
                </motion.div>
              );
            })}
          </div>

          {/* Required docs strip - glass with gold accents */}
          <Reveal delay={0.1}>
            <div className="mt-10 flex flex-col gap-5 rounded-[22px] border border-gold/30 bg-background/70 p-7 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold lg:flex-row lg:items-center lg:justify-between dark:bg-card/70">
              <div>
                <p className="font-mono-label text-[10px] text-gold">Required documents</p>
                <p className="mt-2 text-[17px] font-bold text-foreground">Attested copies. Bring them all on day one.</p>
              </div>
              <ul className="flex flex-wrap gap-2.5">
                {REQUIRED_DOCS.map((doc) => (
                  <li
                    key={doc}
                    className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-[12.5px] font-medium text-foreground backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_8px_24px_rgba(240,165,0,0.18)]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                    {doc}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Criteria - glass table with gold borders */}
      <section id="criteria" className="relative scroll-mt-28 overflow-hidden bg-parchment dark:bg-card">
        <ArrowStepBg opacity={0.05} />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            eyebrow="Admission Criteria"
            title="Strictly merit. Always transparent."
            accentWords={["merit."]}
            body="Admissions at INAHS are based on merit in line with the standards of nursing and allied health education."
          />
          <StaggerGroup className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CRITERIA_NOTES.map((c) => (
              <StaggerItem key={c.program} className="h-full">
                <TiltCard intensity={5}>
                  <div className="h-full rounded-[22px] border border-gold/30 bg-background/70 p-6 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)] dark:bg-card/70">
                    <h3 className="text-[16px] font-bold text-foreground">{c.program}</h3>
                    <dl className="mt-5 space-y-4">
                      {c.rows.map(([k, v]) => (
                        <div key={k} className="border-l-2 border-gold pl-4">
                          <dt className="font-mono-label text-[9px] text-muted-foreground">{k}</dt>
                          <dd className="mt-1 text-[13.5px] font-medium leading-snug text-foreground">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Merit seal band — the admissions signature moment: bordeaux silk
          with champagne ribbons and the ivory outline crest. */}
      <section className="relative overflow-hidden bg-[#160407] text-white">
        <SectionCanvas variant="bordeaux" speed={0.6} />
        <div className="container-editorial relative z-10 grid items-center gap-12 py-20 lg:grid-cols-[1fr_auto] lg:gap-16 lg:py-24">
          <div className="text-center lg:text-left">
            <Reveal>
              <p className="font-mono-label flex items-center justify-center gap-2.5 text-[#D6AD58] lg:justify-start">
                <span className="inline-block h-px w-8 bg-[#D6AD58]" />
                MERIT · TRANSPARENCY · TRUST
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="display-tight mt-5 text-[clamp(30px,4.5vw,52px)] leading-[1.05]">
                A seat earned is{" "}
                <span className="font-serif-italic bg-gradient-to-r from-[#D6AD58] via-[#f2b705] to-[#D6AD58] bg-clip-text text-transparent">
                  a seat kept.
                </span>
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-white/62 lg:mx-0">
                No donations, no shortcuts. Merit lists are posted publicly, criteria are published before the session opens, and every seat is documented. That is the Pine Hills seal of fairness.
              </p>
            </Reveal>
          </div>
          <Reveal className="mx-auto">
            <CrestSeal
              crest="ivory"
              size={200}
              text="MERIT BASED · TRANSPARENT · PINE HILLS INAHS · "
            />
          </Reveal>
        </div>
      </section>

      {/* Schedule - split dark tile with arrow pattern */}
      <section className="relative overflow-hidden bg-background">
        <ProcessFlowBg opacity={0.04} />
        <div className="container-editorial relative py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <SectionHead
                eyebrow="Admission Schedule"
                title="Two intakes a year. Plan ahead."
                accentWords={["Plan", "ahead."]}
                body="The admission schedule at INAHS Abbottabad is announced every year through official notifications, our website, and social media channels."
              />
              <Reveal delay={0.2}>
                <div className="mt-8 space-y-3">
                  {[
                    "Admission forms must be submitted before the deadline.",
                    "Late applications will not be entertained.",
                    "Merit lists will be displayed on the notice board and website.",
                  ].map((note) => (
                    <p key={note} className="flex items-start gap-3 text-[14px] text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold" />
                      {note}
                    </p>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={0.25}>
                <div className="card-media group relative mt-10 aspect-[16/9] hidden lg:block transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_30px_80px_rgba(240,165,0,0.22)]">
                  <Image
                    src="/real-assets/nursing-college.jpg"
                    alt="Students at Pine Hills orientation"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-void/40 to-transparent" />
                </div>
              </Reveal>
            </div>

            <div className="space-y-4">
              {ADMISSION_SCHEDULE.map((s, i) => (
                <Reveal key={s.intake} delay={i * 0.1}>
                  <div
                    className={`rounded-[22px] p-7 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:p-8 ${
                      i === 1
                        ? "border border-gold/40 bg-gold text-ink hover:shadow-[0_18px_50px_rgba(240,165,0,0.28)]"
                        : "border border-gold/30 bg-pine text-white hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)] dark:border dark:border-border"
                    }`}
                  >
                    <p className="flex items-center gap-2.5 font-mono-label text-[10px] opacity-75">
                      <CalendarRange className="h-4 w-4" />
                      {s.intake}
                    </p>
                    <dl className="mt-5 divide-y divide-current/15">
                      {s.rows.map(([k, v]: readonly [string, string]) => (
                        <div key={k} className="flex items-center justify-between py-3.5">
                          <dt className="text-[13.5px] opacity-70">{k}</dt>
                          <dd className="whitespace-nowrap text-[15px] font-bold">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </Reveal>
              ))}
              <Reveal delay={0.2}>
                <Link
                  href="/apply"
                  className="group flex min-h-14 items-center justify-between rounded-[22px] border-2 border-dashed border-gold/60 bg-gold/5 px-7 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:bg-gold/10 hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)]"
                >
                  <span className="text-[15px] font-bold text-foreground">Ready? Apply online in 5 minutes.</span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-45">
                    <ArrowUpRight className="h-4.5 w-4.5" />
                  </span>
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Program quick links */}
      <section className="relative overflow-hidden bg-parchment dark:bg-card">
        <ArrowStepBg opacity={0.04} />
        <div className="container-editorial relative py-16 lg:py-20">
          <SectionHead align="center" eyebrow="Programs" title="Find your program's requirements." accentWords={["requirements."]} />
          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {PROGRAMS.map((p) => (
              <Link
                key={p.slug}
                href={`/academics/${p.department === "Nursing" ? "nursing" : "allied-health"}#${p.slug}`}
                className="group flex items-center gap-2 rounded-full border border-border bg-background/70 px-5 py-2.5 text-[13px] font-medium backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-gold hover:shadow-md"
              >
                {p.name}
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-gold" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Apply CTA - gold gradient pill */}
      <CtaBand
        title="Your white coat is one form away."
        body="Fall 2026 admissions are open. Seats are limited — apply online and our admissions office will guide you the rest of the way."
        primary={{ label: "Apply online", href: "/apply" }}
        secondary={{ label: "Talk to admissions", href: "/contact" }}
      />
    </>
  );
}
