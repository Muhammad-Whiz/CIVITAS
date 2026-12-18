"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { SchoolReveal, SchoolWordsReveal } from "@/components/school/reveal";
import { SCHOOL, MISSION_VISION, HISTORY, SCHOOL_LEADERS } from "@/lib/school-content";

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
          src="/real-assets/school/campus-hero.jpg"
          alt="Pine Hills School & College"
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
            "linear-gradient(180deg, rgba(10,10,10,0.45) 0%, rgba(10,10,10,0.25) 40%, rgba(10,10,10,0.9) 100%)",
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
            About the School
          </p>
          <h1 className="school-display mt-6 max-w-4xl text-[clamp(44px,7vw,96px)] leading-[0.98] text-[var(--school-ivory)]">
            <SchoolWordsReveal text="Twenty-five years of academic seriousness." />
          </h1>
          <p className="mt-7 max-w-2xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/65">
            Pine Hills School &amp; College was founded in {SCHOOL.founded} on
            Murree Road, Abbottabad. From a single cohort of Grade 6 students,
            the institution has grown into a three-level school preparing young
            people for the threshold of medical college.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================== MISSION / VISION ============================== */

function MissionVision() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-20">
          <SchoolReveal>
            <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
              Our Mission
            </p>
            <p className="school-lead mt-6 max-w-md">{MISSION_VISION.mission}</p>
          </SchoolReveal>
          <SchoolReveal delay={0.12}>
            <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
              Our Vision
            </p>
            <p className="school-lead mt-6 max-w-md">{MISSION_VISION.vision}</p>
          </SchoolReveal>
        </div>

        {/* Values */}
        <div className="mt-20 grid grid-cols-1 gap-px border border-[var(--school-border)] bg-[var(--school-border)] sm:grid-cols-2 lg:grid-cols-4">
          {MISSION_VISION.values.map((v, i) => (
            <SchoolReveal
              key={v.title}
              delay={i * 0.08}
              className="bg-white p-7"
            >
              <p
                className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                0{i + 1}
              </p>
              <h3 className="school-display mt-4 text-[22px] text-[var(--school-text)]">
                {v.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--school-muted)]">
                {v.body}
              </p>
            </SchoolReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================== HISTORY TIMELINE ============================== */

function History() {
  return (
    <section className="bg-[var(--school-dark)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-16">
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Our History
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-ivory)]">
            A quarter-century of school and college.
          </h2>
        </SchoolReveal>

        {/* Minimal vertical timeline */}
        <ol className="relative">
          <span
            className="absolute left-1.5 top-2 h-[calc(100%-1rem)] w-px bg-[var(--school-border-dark)]"
            aria-hidden
          />
          {HISTORY.map((entry, i) => (
            <li key={entry.year} className="relative mb-12 pl-10 last:mb-0 sm:pl-14">
              <span
                className="absolute left-0 top-1 inline-flex h-3 w-3 items-center justify-center rounded-full border border-[var(--school-gold)] bg-[var(--school-dark)]"
                aria-hidden
              >
                <span className="h-1 w-1 rounded-full bg-[var(--school-gold)]" />
              </span>
              <SchoolReveal delay={i * 0.06}>
                <div className="flex flex-col gap-2 sm:flex-row sm:gap-8">
                  <p
                    className="school-display text-[28px] leading-none text-[var(--school-gold)] sm:w-32 sm:shrink-0"
                  >
                    {entry.year}
                  </p>
                  <div>
                    <h3 className="school-display text-[20px] text-[var(--school-ivory)]">
                      {entry.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-[14px] leading-[1.7] text-[var(--school-ivory)]/55">
                      {entry.body}
                    </p>
                  </div>
                </div>
              </SchoolReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ============================== LEADERSHIP ============================== */

function Leadership() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-16">
          <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
            Leadership
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
            The community that leads the school.
          </h2>
          <p className="mt-6 max-w-2xl text-[16px] leading-[1.7] text-[var(--school-muted)]">
            Pine Hills is led by an experienced team of educators with deep
            roots in the Abbottabad community. Many have taught at the school
            for over a decade.
          </p>
        </SchoolReveal>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {SCHOOL_LEADERS.map((p, i) => (
            <SchoolReveal key={p.name} delay={i * 0.08}>
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden bg-[var(--school-dark)]">
                  <Image
                    src="/real-assets/school/portrait-teacher.jpg"
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
                <div className="school-gold-line mt-0" />
                <p
                  className="mt-4 text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  {p.role}
                </p>
                <h3 className="school-display mt-2 text-[20px] leading-tight text-[var(--school-text)]">
                  {p.name}
                </h3>
                <p className="mt-2 text-[13px] text-[var(--school-muted)]">
                  {p.experience}
                </p>
                <p className="mt-3 text-[13.5px] leading-[1.6] text-[var(--school-muted)]">
                  {p.note}
                </p>
              </article>
            </SchoolReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================== CTA ============================== */

function Cta() {
  return (
    <section className="bg-[var(--school-dark)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p
              className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              Visit Pine Hills
            </p>
            <h2 className="school-display mt-4 text-[clamp(28px,3.6vw,44px)] text-[var(--school-ivory)]">
              Walk our corridors. Meet our faculty.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--school-gold)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-ivory)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              Schedule a Visit
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/academics"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--school-border-dark)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-ivory)] transition-all duration-300 hover:border-[var(--school-gold)] hover:text-[var(--school-gold)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              Explore Academics
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function SchoolAboutPage() {
  return (
    <>
      <Hero />
      <MissionVision />
      <History />
      <Leadership />
      <Cta />
    </>
  );
}
