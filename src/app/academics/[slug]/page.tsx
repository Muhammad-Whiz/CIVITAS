import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Clock,
  GraduationCap,
  Stethoscope,
  Users,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/site/cta-band";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { PROGRAMS } from "@/lib/content";
import type { Program } from "@/lib/content";

/** Map a program's department string to its route slug. */
function departmentSlug(program: Program): string {
  return program.department === "Nursing" ? "nursing" : "allied-health";
}

/* ---------- Program-specific SVG backgrounds (inline, aria-hidden, low opacity) ---------- */

function HeartbeatBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.06] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="prog-ecg" width="320" height="80" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 40 L60 40 L75 40 L82 28 L94 56 L104 10 L114 70 L124 40 L150 40 L160 36 L168 44 L320 44" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#prog-ecg)" />
    </svg>
  );
}

function ScanRingsBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.06] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="prog-scan" width="220" height="220" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.3">
            <circle cx="110" cy="110" r="92" />
            <circle cx="110" cy="110" r="68" />
            <circle cx="110" cy="110" r="44" />
            <circle cx="110" cy="110" r="20" />
            <line x1="110" y1="10" x2="110" y2="210" strokeWidth="0.9" />
            <line x1="10" y1="110" x2="210" y2="110" strokeWidth="0.9" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#prog-scan)" />
    </svg>
  );
}

function GasMoleculeBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.06] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="prog-gas" width="180" height="180" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <line x1="40" y1="40" x2="140" y2="40" />
            <line x1="140" y1="40" x2="140" y2="140" />
            <line x1="140" y1="140" x2="40" y2="140" />
            <line x1="40" y1="140" x2="40" y2="40" />
            <line x1="40" y1="40" x2="140" y2="140" />
            <line x1="140" y1="40" x2="40" y2="140" />
          </g>
          <g fill="currentColor">
            <circle cx="40" cy="40" r="6" />
            <circle cx="140" cy="40" r="6" />
            <circle cx="140" cy="140" r="6" />
            <circle cx="40" cy="140" r="6" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#prog-gas)" />
    </svg>
  );
}

function CrossScalpelBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.06] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="prog-cross" width="200" height="200" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {/* Medical cross */}
            <path d="M100 30 L100 170 M30 100 L170 100" strokeWidth="2.4" />
            {/* Scalpel */}
            <path d="M40 50 L120 130 L130 120 L50 40 Z" />
            <line x1="40" y1="50" x2="55" y2="35" strokeWidth="3" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#prog-cross)" />
    </svg>
  );
}

function LadderStepsBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.06] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="prog-ladder" width="160" height="200" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {/* Ladder side rails */}
            <line x1="40" y1="10" x2="40" y2="190" />
            <line x1="120" y1="10" x2="120" y2="190" />
            {/* Steps */}
            <line x1="40" y1="40" x2="120" y2="40" strokeWidth="2" />
            <line x1="40" y1="80" x2="120" y2="80" strokeWidth="2" />
            <line x1="40" y1="120" x2="120" y2="120" strokeWidth="2" />
            <line x1="40" y1="160" x2="120" y2="160" strokeWidth="2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#prog-ladder)" />
    </svg>
  );
}

/** Pick the right SVG pattern for a given program slug. */
function ProgramBg({ slug }: { slug: string }) {
  switch (slug) {
    case "bs-nursing":
      return <HeartbeatBg />;
    case "post-rn-bsn":
      return <LadderStepsBg />;
    case "bs-radiology":
      return <ScanRingsBg />;
    case "bs-anesthesia":
      return <GasMoleculeBg />;
    case "bs-surgical":
      return <CrossScalpelBg />;
    default:
      return <HeartbeatBg />;
  }
}

/** Pre-render every program slug at build time. */
export async function generateStaticParams() {
  return PROGRAMS.map((p) => ({ slug: p.slug }));
}

/** Per-program SEO metadata. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = PROGRAMS.find((p) => p.slug === slug);
  if (!program) {
    return {
      title: "Program not found",
      description: "The program you are looking for is not available.",
    };
  }

  const title = `${program.name} · ${program.department}`;
  const description = `${program.description} Eligibility: ${program.eligibility}. Duration: ${program.duration}. Total fee: ${program.feeTotal}. KMU-affiliated program at Pine Hills INAHS, Abbottabad.`;

  return {
    title,
    description,
    openGraph: {
      title: `${program.name} · Pine Hills INAHS`,
      description,
      images: [{ url: program.image }],
      type: "article",
    },
    alternates: {
      canonical: `/academics/${program.slug}`,
    },
  };
}

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = PROGRAMS.find((p) => p.slug === slug);
  if (!program) notFound();

  const deptSlug = departmentSlug(program);
  const intakeSchedule =
    program.level === "Diploma"
      ? ["Admission opens", "Spring & Fall intakes", "Confirm seat early - limited seats"]
      : ["Spring & Fall intakes", "Classes align with KMU academic calendar", "Apply 4-6 weeks before intake"];

  return (
    <>
      {/* HERO */}
      <PageHero
        theme="pine"
        eyebrow={`Program · ${program.department}`}
        title={program.name}
        accentWords={[program.name.split(" ").pop() ?? program.name]}
        description={program.description}
        image={program.image}
        breadcrumb={[
          { label: "Academics", href: "/academics" },
          { label: program.department, href: `/academics/${deptSlug}` },
          { label: program.name, href: `/academics/${program.slug}` },
        ]}
        cta={{ label: "Apply for this program", href: `/apply?program=${program.slug}` }}
      />

      {/* Quick stats strip - program-specific SVG */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        <ProgramBg slug={program.slug} />
        <div className="container-editorial relative">
          <StaggerGroup className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-border bg-border lg:grid-cols-4">
            {[
              { icon: Clock, label: "Duration", value: program.duration },
              { icon: GraduationCap, label: "Level", value: program.level },
              { icon: Wallet, label: "Total fee", value: program.feeTotal },
              { icon: Stethoscope, label: "Department", value: program.department },
            ].map((s) => (
              <StaggerItem key={s.label}>
                <div className="flex h-full flex-col gap-2 bg-background/80 p-5 backdrop-blur-md lg:p-6">
                  <span className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                    <s.icon className="h-3.5 w-3.5 text-gold" /> {s.label}
                  </span>
                  <span className="whitespace-nowrap text-[14.5px] font-bold leading-snug text-foreground">{s.value}</span>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* MAIN GRID - overview + criteria + fee - program-specific SVG */}
      <section className="relative overflow-hidden bg-background">
        <ProgramBg slug={program.slug} />
        <div className="container-editorial relative grid gap-10 py-20 lg:grid-cols-[1.5fr_1fr] lg:gap-14 lg:py-28">
          {/* Left: overview narrative */}
          <div>
            <Reveal>
              <SectionHead
                eyebrow="Curriculum overview"
                title={`${program.name}: what you'll learn.`}
                accentWords={["you'll", "learn."]}
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-7 space-y-5 text-[15.5px] leading-relaxed text-muted-foreground">
                <p>{program.description}</p>
                <p>
                  Affiliated with Khyber Medical University and recognized by the Pakistan Nursing &amp; Midwifery
                  Council and the Higher Education Commission, this {program.level.toLowerCase()} program blends
                  classroom theory with supervised clinical practice at our partner hospitals across Abbottabad.
                </p>
                <p>
                  Across {program.duration.toLowerCase()}, students rotate through real wards, labs, and community
                  settings - building the technical confidence and patient-first instincts that Pine Hills graduates
                  are known for.
                </p>
              </div>
            </Reveal>

            {/* Curriculum glass cards */}
            <Reveal delay={0.14}>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  { k: "Year 1-2", v: "Foundations · anatomy, physiology, microbiology, basic clinical skills" },
                  { k: "Year 3", v: "Specialty rotations · medical-surgical, paediatrics, community health" },
                  { k: "Final year", v: "Leadership · research, management, supervised practice" },
                ].map((c) => (
                  <div
                    key={c.k}
                    className="rounded-2xl border border-gold/30 bg-background/70 p-5 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)]"
                  >
                    <p className="font-mono-label text-[9px] text-gold">{c.k}</p>
                    <p className="mt-2 text-[12.5px] font-medium leading-snug text-foreground">{c.v}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Department back-link chip */}
            <Reveal delay={0.18}>
              <Link
                href={`/academics/${deptSlug}`}
                className="group mt-8 inline-flex items-center gap-2.5 rounded-full border border-border bg-background/70 px-5 py-3 text-[13px] font-semibold backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_12px_30px_rgba(240,165,0,0.14)]"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gold/12 font-mono-label text-[10px] text-gold">
                  {program.department === "Nursing" ? "N" : "AH"}
                </span>
                Department of {program.department}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>

          {/* Right: admission criteria + intake - glass cards with gold accents */}
          <Reveal delay={0.15}>
            <aside className="space-y-4">
              <div className="rounded-[22px] border border-gold/30 bg-background/70 p-7 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold">
                <p className="font-mono-label flex items-center gap-2 text-gold">
                  <BadgeCheck className="h-4 w-4" /> Admission criteria
                </p>

                <dl className="mt-6 space-y-5">
                  <div className="flex gap-4">
                    <dt className="font-mono-label w-24 shrink-0 text-[9px] uppercase tracking-wide text-muted-foreground">
                      Eligibility
                    </dt>
                    <dd className="flex-1 text-[14px] font-medium leading-relaxed text-foreground">
                      {program.eligibility}
                    </dd>
                  </div>

                  {program.ageLimit && (
                    <div className="flex gap-4 border-t border-border pt-5">
                      <dt className="font-mono-label flex w-24 shrink-0 items-center gap-1.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                        <Users className="h-3.5 w-3.5 text-gold" /> Age
                      </dt>
                      <dd className="flex-1 text-[14px] font-medium text-foreground">{program.ageLimit}</dd>
                    </div>
                  )}

                  <div className="flex gap-4 border-t border-border pt-5">
                    <dt className="font-mono-label flex w-24 shrink-0 items-center gap-1.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5 text-gold" /> Intake
                    </dt>
                    <dd className="flex-1 text-[14px] font-medium text-foreground">Spring &amp; Fall</dd>
                  </div>
                </dl>
              </div>

              {/* Intake schedule card - glass with gold accents */}
              <div className="rounded-[22px] border border-border bg-background/70 p-7 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_12px_30px_rgba(240,165,0,0.14)]">
                <p className="font-mono-label flex items-center gap-2 text-gold">
                  <Clock className="h-4 w-4" /> Schedule
                </p>
                <ol className="mt-5 space-y-3">
                  {intakeSchedule.map((s, i) => (
                    <li key={s} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-muted-foreground">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold/12 font-mono-label text-[9px] text-gold">
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* FEE STRUCTURE - full-width feature - glass fee table with gold accents */}
      <section className="relative overflow-hidden bg-parchment dark:bg-card">
        <ProgramBg slug={program.slug} />
        <div className="container-editorial relative py-20 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
            <Reveal>
              <SectionHead
                eyebrow="Fee structure"
                title="Transparent. No hidden charges."
                accentWords={["hidden", "charges."]}
                body="All figures are notified by Khyber Medical University and the relevant professional councils. Payable across the program's full duration - installment plans are available through the Accounts Office."
              />
            </Reveal>

            <Reveal delay={0.12}>
              <div className="relative overflow-hidden rounded-[28px] border border-gold/40 bg-pine p-8 text-white shadow-[0_30px_80px_rgba(11,31,23,0.25)] backdrop-blur-md grain lg:p-12">
                {/* Decorative rotating ring */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-[10px] border-white/10"
                />
                <p className="font-mono-label text-[10px] text-gold">Total investment</p>
                <p className="display-tight mt-3 whitespace-nowrap text-[clamp(34px,5vw,52px)] text-white">{program.feeTotal}</p>
                <p className="mt-2 text-[14px] text-white/65">{program.feeNote}</p>

                <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
                  <div className="bg-pine p-4">
                    <p className="font-mono-label text-[9px] text-gold">Duration</p>
                    <p className="mt-1.5 whitespace-nowrap text-[14px] font-semibold">{program.duration}</p>
                  </div>
                  <div className="bg-pine p-4">
                    <p className="font-mono-label text-[9px] text-gold">Level</p>
                    <p className="mt-1.5 whitespace-nowrap text-[14px] font-semibold">{program.level}</p>
                  </div>
                </div>

                <p className="mt-6 text-[12.5px] leading-relaxed text-white/55">
                  Detailed semester-wise breakdown is on the fee structure page.
                </p>
                <Link
                  href="/admissions/fee-structure"
                  className="group mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/60 bg-gold/10 px-5 text-[13px] font-semibold backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:bg-gold hover:text-ink"
                >
                  See full breakdown
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* APPLY CTA - program-specific */}
      <CtaBand
        title={`Apply for ${program.name}`}
        body="Seats are limited. Submit your application online - the admission office will contact you within one working day."
        primary={{ label: "Apply online", href: `/apply?program=${program.slug}` }}
        secondary={{ label: "Talk to admissions", href: "/contact" }}
      />

      {/* Back link */}
      <section className="bg-background">
        <div className="container-editorial flex flex-wrap items-center justify-between gap-4 py-10">
          <Link
            href="/academics"
            className="group inline-flex items-center gap-2 text-[14px] font-semibold text-muted-foreground transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-gold"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1" />
            All programs
          </Link>
          <Link
            href={`/academics/${deptSlug}`}
            className="group inline-flex items-center gap-2 text-[14px] font-semibold text-muted-foreground transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-gold"
          >
            Department of {program.department}
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </section>

      {/* Other programs strip */}
      <section className="border-t border-border bg-background pb-20">
        <div className="container-editorial pt-14">
          <SectionHead eyebrow="Keep exploring" title="Other programs you may consider." accentWords={["consider."]} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMS.filter((p) => p.slug !== program.slug)
              .slice(0, 3)
              .map((p) => (
                <Link
                  key={p.slug}
                  href={`/academics/${p.slug}`}
                  className="group relative flex flex-col overflow-hidden rounded-[22px] border border-gold/30 bg-background/70 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.22)] dark:bg-card/70"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover opacity-70 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-pine/80 via-pine/10 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 font-mono-label text-[9px] text-ink">
                      {p.level}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-[15.5px] font-bold leading-snug text-foreground transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-gold">
                      {p.name}
                    </h3>
                    <div className="mt-3 flex items-center gap-3 text-[11.5px] font-medium text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-gold" /> {p.duration}
                      </span>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-gold">
                      View program
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
