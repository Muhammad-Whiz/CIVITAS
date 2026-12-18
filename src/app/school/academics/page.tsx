"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import {
  SchoolReveal,
  SchoolStaggerGroup,
  SchoolStaggerItem,
} from "@/components/school/reveal";
import { LEVELS } from "@/lib/school-content";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ============================== HERO ============================== */

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[78vh] items-end overflow-hidden bg-[var(--school-dark)]"
    >
      <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-0">
        <Image
          src="/real-assets/school/science-lab.jpg"
          alt="Pine Hills Academics"
          fill
          priority
          fetchPriority="high"
          className="h-full w-full object-cover"
        />
      </motion.div>
      <div
        className="absolute inset-0"
        aria-hidden
        style={{
          background:
            "linear-gradient(180deg, rgba(10,10,10,0.4) 0%, rgba(10,10,10,0.2) 40%, rgba(10,10,10,0.92) 100%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-[1280px] px-5 pb-20 pt-32 sm:px-8 lg:px-12 lg:pb-32">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        >
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Academics
          </p>
          <h1 className="school-display mt-6 max-w-4xl text-[clamp(40px,6vw,80px)] leading-[0.98] text-[var(--school-ivory)]">
            From the first page to the threshold of medical college.
          </h1>
          <p className="mt-7 max-w-2xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/65">
            The academic programme is a single, sequenced path: Middle School,
            Secondary, and FSc Pre-Medical. Each year prepares the next, so
            that no child is a stranger to the demands of the FSc syllabus.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================== LEVELS OVERVIEW ============================== */

function Levels() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-16">
          <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
            Three Levels
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
            An academic journey without gaps.
          </h2>
          <p className="mt-6 max-w-2xl text-[16px] leading-[1.7] text-[var(--school-muted)]">
            From Grade 6 through FSc Pre-Medical, the curriculum at each level
            flows seamlessly into the next. Habits and skills formed in Middle
            School are precisely those required for Matriculation, and those
            formed in Secondary are precisely those required for FSc.
          </p>
        </SchoolReveal>

        <SchoolStaggerGroup className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {LEVELS.map((level, i) => (
            <SchoolStaggerItem
              key={level.slug}
              className="group flex h-full flex-col bg-white"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={level.image}
                  alt={level.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <span
                  className="absolute left-4 top-4 text-[10px] uppercase tracking-[0.18em] text-white"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  Level 0{i + 1}
                </span>
              </div>
              <div className="school-gold-line" />
              <div className="flex flex-1 flex-col p-6">
                <p
                  className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  {level.grades} · {level.duration}
                </p>
                <h3 className="school-display mt-3 text-[22px] leading-tight text-[var(--school-text)]">
                  {level.name}
                </h3>
                <p className="mt-3 flex-1 text-[14px] leading-[1.65] text-[var(--school-muted)]">
                  {level.desc}
                </p>
                <Link
                  href={`/academics/${level.slug}`}
                  className="group mt-5 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-text)] transition-colors hover:text-[var(--school-gold-deep)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  View Programme
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </SchoolStaggerItem>
          ))}
        </SchoolStaggerGroup>
      </div>
    </section>
  );
}

/* ============================== CURRICULUM PHILOSOPHY ============================== */

function Curriculum() {
  const pillars = [
    {
      k: "Languages",
      v: "English as the medium of instruction; Urdu as a compulsory first or second language.",
    },
    {
      k: "Mathematics",
      v: "A sequenced path from foundational arithmetic in Grade 6 to calculus-adjacent topics in FSc.",
    },
    {
      k: "Sciences",
      v: "Physics, Chemistry, and Biology taught by subject specialists with supervised laboratory practice.",
    },
    {
      k: "Assessment",
      v: "Continuous assessment, term examinations, and board-style mock examinations at every level.",
    },
  ];

  return (
    <section className="bg-[var(--school-dark)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <SchoolReveal>
              <p
                className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                Our Curriculum
              </p>
              <h2 className="school-display mt-5 text-[clamp(28px,4vw,44px)] leading-tight text-[var(--school-ivory)]">
                Built on the National Curriculum. Aligned to FBISE &amp; BISE Abbottabad.
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-[1.7] text-[var(--school-ivory)]/55">
                The syllabus is anchored to the National Curriculum of Pakistan
                and to the examination frameworks of the Federal Board (FBISE)
                and BISE Abbottabad. We add to it where we can: supervised
                laboratory practice, integrated MDCAT coaching, and weekly tests
                without disturbing the steady march toward the board
                examinations.
              </p>
            </SchoolReveal>
          </div>
          <div className="md:col-span-7">
            <div className="grid grid-cols-1 gap-px border border-[var(--school-border-dark)] bg-[var(--school-border-dark)] sm:grid-cols-2">
              {pillars.map((row, i) => (
                <SchoolReveal
                  key={row.k}
                  delay={i * 0.08}
                  className="bg-[var(--school-dark-soft)] p-6"
                >
                  <p
                    className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold)]"
                    style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                  >
                    {row.k}
                  </p>
                  <p className="mt-3 text-[14px] leading-[1.65] text-[var(--school-ivory)]/65">
                    {row.v}
                  </p>
                </SchoolReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== CTA ============================== */

function Cta() {
  return (
    <section className="bg-[var(--school-ivory)] py-20">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
              Admissions 2026
            </p>
            <h2 className="school-display mt-3 text-[clamp(28px,3.6vw,40px)] text-[var(--school-text)]">
              Apply for the 2026 academic year.
            </h2>
          </div>
          <Link
            href="/admissions"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--school-dark)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-ivory)] transition-all duration-300 hover:bg-[var(--school-gold)] hover:text-[var(--school-dark)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Begin Application
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function SchoolAcademicsPage() {
  return (
    <>
      <Hero />
      <Levels />
      <Curriculum />
      <Cta />
    </>
  );
}
