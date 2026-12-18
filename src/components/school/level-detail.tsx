"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Clock, Users } from "lucide-react";
import { useRef } from "react";
import { SchoolReveal, SchoolWordsReveal } from "@/components/school/reveal";
import { LEVELS, type SchoolLevel } from "@/lib/school-content";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Shared minimal template for each school level detail page.
 * Premium Gucci-like layout: hero, overview, curriculum, subjects, outcomes, CTA.
 */
export function SchoolLevelDetail({ level }: { level: SchoolLevel }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  const nextIndex = (LEVELS.findIndex((l) => l.slug === level.slug) + 1) % LEVELS.length;
  const nextLevel = LEVELS[nextIndex];

  return (
    <>
      {/* HERO */}
      <section
        ref={ref}
        className="relative flex min-h-[78vh] items-end overflow-hidden bg-[var(--school-dark)]"
      >
        <motion.div style={reduce ? undefined : { y: imgY }} className="absolute inset-0">
          <Image
            src={level.image}
            alt={level.name}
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
              "linear-gradient(180deg, rgba(10,10,10,0.35) 0%, rgba(10,10,10,0.2) 40%, rgba(10,10,10,0.92) 100%)",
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
              {level.badge} · {level.grades}
            </p>
            <h1 className="school-display mt-6 max-w-4xl text-[clamp(40px,6vw,80px)] leading-[0.98] text-[var(--school-ivory)]">
              <SchoolWordsReveal text={level.name} delay={0.2} />
            </h1>
            <p className="mt-7 max-w-2xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/65">
              {level.desc}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <span
                className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[var(--school-ivory)]/70"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                <Clock className="h-3.5 w-3.5 text-[var(--school-gold)]" strokeWidth={1.5} />
                {level.duration}
              </span>
              <span
                className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[var(--school-ivory)]/70"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                <Users className="h-3.5 w-3.5 text-[var(--school-gold)]" strokeWidth={1.5} />
                {level.ageRange}
              </span>
              <Link
                href="/admissions"
                className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--school-gold)] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-ivory)]"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                Apply for this Level
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
            <div className="md:col-span-7">
              <SchoolReveal>
                <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
                  Programme Overview
                </p>
                <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
                  {level.shortName}
                </h2>
              </SchoolReveal>
              <SchoolReveal delay={0.15}>
                <p className="mt-7 text-[16px] leading-[1.85] text-[var(--school-muted)]">
                  {level.longDesc}
                </p>
              </SchoolReveal>
              <SchoolReveal delay={0.25} className="mt-8">
                <Link
                  href="/admissions"
                  className="school-link-sweep group inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.15em] text-[var(--school-text)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  Admissions for {level.shortName}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </SchoolReveal>
            </div>

            <div className="md:col-span-5">
              <SchoolReveal delay={0.15}>
                <div className="border border-[var(--school-border)] bg-white p-7">
                  <p
                    className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold-deep)]"
                    style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                  >
                    Quick Facts
                  </p>
                  <dl className="mt-5 divide-y divide-[var(--school-border)]">
                    {[
                      { k: "Grades", v: level.grades },
                      { k: "Duration", v: level.duration },
                      { k: "Age range", v: level.ageRange },
                      { k: "Programme", v: level.badge },
                      { k: "Affiliation", v: "FBISE · BISE Abbottabad" },
                    ].map((row) => (
                      <div
                        key={row.k}
                        className="flex items-start justify-between gap-4 py-3.5"
                      >
                        <dt
                          className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-muted)]"
                          style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                        >
                          {row.k}
                        </dt>
                        <dd className="text-right text-[14px] font-medium text-[var(--school-text)]">
                          {row.v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </SchoolReveal>
            </div>
          </div>
        </div>
      </section>

      {/* CURRICULUM */}
      <section className="bg-[var(--school-dark)] py-24 lg:py-32">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <SchoolReveal className="mb-14">
            <p
              className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              Curriculum
            </p>
            <h2 className="school-display mt-5 text-[clamp(28px,4vw,44px)] text-[var(--school-ivory)]">
              What students study.
            </h2>
          </SchoolReveal>

          <div className="grid grid-cols-1 gap-px border border-[var(--school-border-dark)] bg-[var(--school-border-dark)] sm:grid-cols-2">
            {level.curriculum.map((c, i) => (
              <SchoolReveal
                key={c}
                delay={i * 0.06}
                className="flex items-start gap-4 bg-[var(--school-dark-soft)] p-6"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--school-border-dark)]">
                  <BookOpen className="h-4 w-4 text-[var(--school-gold)]" strokeWidth={1.5} />
                </span>
                <div>
                  <p
                    className="text-[10px] uppercase tracking-[0.18em] text-[var(--school-gold)]"
                    style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                  >
                    Module {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className="school-display mt-1.5 text-[17px] text-[var(--school-ivory)]">{c}</p>
                </div>
              </SchoolReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SUBJECTS & OUTCOMES */}
      <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
            <SchoolReveal>
              <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
                Core Subjects
              </p>
              <h2 className="school-display mt-5 text-[clamp(28px,3.6vw,40px)] leading-tight text-[var(--school-text)]">
                Subjects taught at this level.
              </h2>
              <div className="mt-8 flex flex-wrap gap-2.5">
                {level.subjects.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center border border-[var(--school-border)] px-3 py-1.5 text-[12px] font-medium text-[var(--school-text)]"
                    style={{ fontFamily: "var(--font-jost), system-ui, sans-serif", letterSpacing: "0.08em" }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </SchoolReveal>

            <SchoolReveal delay={0.15}>
              <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
                Learning Outcomes
              </p>
              <h2 className="school-display mt-5 text-[clamp(28px,3.6vw,40px)] leading-tight text-[var(--school-text)]">
                What students will be able to do.
              </h2>
              <ul className="mt-8 space-y-4">
                {level.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                    <span className="text-[15px] leading-[1.7] text-[var(--school-muted)]">{o}</span>
                  </li>
                ))}
              </ul>
            </SchoolReveal>
          </div>
        </div>
      </section>

      {/* NEXT LEVEL / CTA */}
      <section className="bg-[var(--school-dark)] py-24 lg:py-32">
        <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p
                className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                Next Step
              </p>
              <h2 className="school-display mt-4 text-[clamp(28px,3.6vw,40px)] text-[var(--school-ivory)]">
                Continue to {nextLevel.shortName}.
              </h2>
              <p className="mt-4 max-w-md text-[14.5px] leading-[1.7] text-[var(--school-ivory)]/55">
                {nextLevel.desc}
              </p>
            </div>
            <Link
              href={`/academics/${nextLevel.slug}`}
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--school-gold)] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-ivory)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              View {nextLevel.shortName}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
