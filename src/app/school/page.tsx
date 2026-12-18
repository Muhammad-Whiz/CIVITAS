"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  FlaskConical,
  GraduationCap,
  TrendingUp,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { SchoolCounter } from "@/components/school/counter";
import {
  SchoolReveal,
  SchoolStaggerGroup,
  SchoolStaggerItem,
} from "@/components/school/reveal";
import {
  LEVELS,
  SCHOOL,
  SCHOOL_STATS,
  WHY,
} from "@/lib/school-content";

const EASE = [0.22, 1, 0.36, 1] as const;

const WHY_ICONS: Record<string, React.ElementType> = {
  faculty: Users,
  labs: FlaskConical,
  results: TrendingUp,
  character: Award,
  prep: GraduationCap,
};

const CAMPUS_IMAGES = [
  { src: "/real-assets/school/graduation.jpg", alt: "Pine Hills graduation ceremony", label: "Graduation" },
  { src: "/real-assets/school/classroom.jpg", alt: "Pine Hills modern classroom", label: "Classrooms" },
  { src: "/real-assets/school/sports.jpg", alt: "Pine Hills sports facility", label: "Athletics" },
  { src: "/real-assets/school/library.jpg", alt: "Pine Hills library", label: "Library" },
];

/* ============================== HERO ============================== */

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const maskOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.4]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-end overflow-hidden bg-[var(--school-dark)]"
    >
      {/* Background image */}
      <motion.div
        style={reduce ? undefined : { y: imgY }}
        className="absolute inset-0"
      >
        <Image
          src="/real-assets/school/campus-hero.jpg"
          alt="Pine Hills School & College campus"
          fill
          priority
          fetchPriority="high"
          className="h-full w-full object-cover"
          sizes="100vw"
        />
      </motion.div>

      {/* Dark gradient mask */}
      <motion.div
        style={reduce ? undefined : { opacity: maskOpacity }}
        className="absolute inset-0"
        aria-hidden
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,10,10,0.55) 0%, rgba(10,10,10,0.35) 35%, rgba(10,10,10,0.85) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(10,10,10,0.6) 0%, rgba(10,10,10,0.2) 60%, transparent 100%)",
          }}
        />
      </motion.div>

      {/* Content */}
      <div className="relative mx-auto w-full max-w-[1280px] px-5 pb-20 pt-32 sm:px-8 lg:px-12 lg:pb-32">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.15 }}
          className="max-w-4xl"
        >
          <p
            className="school-accent text-[11px] font-medium text-[var(--school-ivory)]/70"
            style={{ letterSpacing: "0.22em" }}
          >
            Pine Hills School &amp; College · Abbottabad
          </p>
          <h1 className="school-display mt-7 text-[clamp(44px,8vw,108px)] leading-[0.98] text-[var(--school-ivory)]">
            Excellence from
            <br />
            Grade 6 to{" "}
            <span className="text-[var(--school-gold)]">FSc.</span>
          </h1>
          <p className="mt-8 max-w-xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/65">
            A community dedicated to scholarship, character, and the pursuit of
            knowledge. Preparing young minds from Middle School through
            Pre-Medical FSc for university and a life of purpose.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link
              href="/admissions"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--school-ivory)] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-gold)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              Apply for Admission
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/academics"
              className="group inline-flex min-h-12 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-ivory)]/80 transition-colors hover:text-[var(--school-ivory)]"
              style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
            >
              <span className="relative">
                Explore Academics
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-[var(--school-gold)] transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ============================== STATS STRIP ============================== */

function StatsStrip() {
  return (
    <section className="bg-[var(--school-dark)] py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolStaggerGroup className="grid grid-cols-2 gap-y-12 sm:grid-cols-4">
          {SCHOOL_STATS.map((stat) => (
            <SchoolStaggerItem
              key={stat.label}
              className="border-l border-[var(--school-border-dark)] pl-5 first:border-l-0 first:pl-0 sm:pl-8 sm:first:pl-0"
            >
              <p className="school-display text-[clamp(40px,5vw,68px)] leading-none text-[var(--school-ivory)]">
                <SchoolCounter value={stat.value} suffix={stat.suffix} duration={2} />
              </p>
              <p
                className="mt-3 text-[10.5px] uppercase tracking-[0.18em] text-[var(--school-ivory)]/55"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                {stat.label}
              </p>
            </SchoolStaggerItem>
          ))}
        </SchoolStaggerGroup>
      </div>
    </section>
  );
}

/* ============================== ABOUT ============================== */

function About() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-7">
            <SchoolReveal>
              <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
                About Pine Hills
              </p>
              <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
                A school where scholarship and character are pursued together.
              </h2>
            </SchoolReveal>
            <SchoolReveal delay={0.12}>
              <p className="mt-7 max-w-xl text-[16px] leading-[1.8] text-[var(--school-muted)]">
                Founded in {SCHOOL.founded} on Murree Road, Abbottabad, Pine
                Hills began with a single cohort of Grade 6 students. Today it
                is a three-level school preparing young people for the threshold
                of medical college, with a faculty of subject specialists and a
                record of consistent board results.
              </p>
            </SchoolReveal>
            <SchoolReveal delay={0.2}>
              <Link
                href="/about"
                className="school-link-sweep group mt-8 inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.15em] text-[var(--school-text)]"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                Learn More
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </SchoolReveal>
          </div>
          <div className="md:col-span-5">
            <SchoolReveal delay={0.15}>
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/real-assets/school/portrait-teacher.jpg"
                  alt="Pine Hills faculty"
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="h-full w-full object-cover"
                />
              </div>
            </SchoolReveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== LEVELS ============================== */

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

/* ============================== WHY CHOOSE US ============================== */

function WhyChooseUs() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-16">
          <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
            Why Pine Hills
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
            Five reasons families choose us.
          </h2>
        </SchoolReveal>

        <SchoolStaggerGroup className="grid grid-cols-1 gap-y-12 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-8">
          {WHY.map((item) => {
            const Icon = WHY_ICONS[item.icon] ?? Award;
            return (
              <SchoolStaggerItem key={item.title} className="flex flex-col">
                <span className="inline-flex h-10 w-10 items-center justify-center border border-[var(--school-border)]">
                  <Icon className="h-4 w-4 text-[var(--school-gold-deep)]" strokeWidth={1.5} />
                </span>
                <h3 className="school-display mt-5 text-[18px] text-[var(--school-text)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[var(--school-muted)]">
                  {item.body}
                </p>
              </SchoolStaggerItem>
            );
          })}
        </SchoolStaggerGroup>
      </div>
    </section>
  );
}

/* ============================== ADMISSIONS CTA ============================== */

function AdmissionsCta() {
  return (
    <section className="relative overflow-hidden bg-[var(--school-dark)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <SchoolReveal>
              <p
                className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                Admissions Open for 2026
              </p>
              <h2 className="school-display mt-5 text-[clamp(34px,5vw,68px)] leading-[1.05] text-[var(--school-ivory)]">
                Begin the application.
              </h2>
              <p className="mt-6 max-w-xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/55">
                Applications are invited for Grade 6 through FSc Pre-Medical.
                Entrance assessments begin in February. Limited seats per section.
              </p>
            </SchoolReveal>
          </div>
          <div className="md:col-span-4 md:flex md:justify-end">
            <SchoolReveal delay={0.15}>
              <div className="flex flex-col gap-3">
                <Link
                  href="/admissions"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--school-gold)] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-ivory)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  Apply Now
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/admissions"
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--school-border-dark)] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-ivory)] transition-all duration-300 hover:border-[var(--school-gold)] hover:text-[var(--school-gold)]"
                  style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
                >
                  View Fees
                </Link>
              </div>
            </SchoolReveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================== CAMPUS GALLERY ============================== */

function CampusGallery() {
  return (
    <section className="bg-[var(--school-ivory)] py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <SchoolReveal className="mb-16">
          <p className="school-accent text-[11px] font-medium text-[var(--school-gold-deep)]">
            Campus
          </p>
          <h2 className="school-display mt-5 text-[clamp(32px,4.4vw,56px)] text-[var(--school-text)]">
            A look at our school.
          </h2>
        </SchoolReveal>

        <SchoolStaggerGroup className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {CAMPUS_IMAGES.map((img) => (
            <SchoolStaggerItem
              key={img.label}
              className="group relative aspect-[3/4] overflow-hidden bg-[var(--school-dark)]"
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="h-full w-full object-cover opacity-90 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <span
                className="absolute bottom-4 left-4 text-[10px] uppercase tracking-[0.18em] text-white"
                style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
              >
                {img.label}
              </span>
            </SchoolStaggerItem>
          ))}
        </SchoolStaggerGroup>
      </div>
    </section>
  );
}

/* ============================== FINAL CTA ============================== */

function FinalCta() {
  return (
    <section className="bg-[var(--school-dark)] py-32 lg:py-40">
      <div className="mx-auto w-full max-w-[1280px] px-5 text-center sm:px-8 lg:px-12">
        <SchoolReveal>
          <p
            className="text-[11px] uppercase tracking-[0.22em] text-[var(--school-gold)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Pine Hills School &amp; College
          </p>
          <h2 className="school-display mt-6 text-[clamp(40px,7vw,92px)] leading-[0.98] text-[var(--school-ivory)]">
            Apply Now.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[16px] leading-[1.7] text-[var(--school-ivory)]/55">
            Admissions are open across all three levels for the 2026 academic
            year. Begin your application today.
          </p>
          <Link
            href="/admissions"
            className="group mt-10 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--school-gold)] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--school-dark)] transition-all duration-300 hover:bg-[var(--school-ivory)]"
            style={{ fontFamily: "var(--font-jost), system-ui, sans-serif" }}
          >
            Begin Application
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </SchoolReveal>
      </div>
    </section>
  );
}

/* ============================== PAGE ============================== */

export default function SchoolHomePage() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <About />
      <Levels />
      <WhyChooseUs />
      <AdmissionsCta />
      <CampusGallery />
      <FinalCta />
    </>
  );
}
