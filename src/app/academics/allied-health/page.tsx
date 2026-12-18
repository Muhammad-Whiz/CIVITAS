import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  BadgeCheck,
  Beaker,
  CheckCircle2,
  Clock,
  GraduationCap,
  Microscope,
  Users,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/site/cta-band";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { getDepartment } from "@/lib/departments";

export const metadata: Metadata = {
  title: "Department of Allied Health Sciences",
  description:
    "BS Radiology, BS Anesthesia, BS Surgical Technology and B-Pharmacy. KMU-affiliated allied health degrees at Pine Hills INAHS Abbottabad with hospital-based training.",
  alternates: { canonical: "/academics/allied-health" },
};

/* ---------- Microscope + lab flask SVG backgrounds ---------- */

function MicroscopeFlaskBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.06] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {/* Flask pattern */}
        <pattern id="ah-flask" width="180" height="220" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            {/* Flask body - triangle on rectangle */}
            <path d="M85 40 L95 40 L95 70 L130 130 L130 165 L50 165 L50 130 L85 70 Z" />
            <line x1="75" y1="40" x2="105" y2="40" strokeWidth="2" />
            {/* Liquid level */}
            <path d="M62 145 L118 145 L120 165 L60 165 Z" />
            {/* Bubbles */}
            <circle cx="75" cy="120" r="2" />
            <circle cx="100" cy="105" r="1.6" />
            <circle cx="90" cy="135" r="1.4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ah-flask)" />
    </svg>
  );
}

function MicroscopeInstrumentBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.14] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="ah-microscope" width="240" height="280" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Eyepiece */}
            <path d="M40 20 L60 20 L60 50 L50 50 L50 80" />
            {/* Arm */}
            <path d="M50 80 C 50 100, 70 110, 90 110 L150 110" />
            {/* Objective lenses */}
            <path d="M150 100 L170 100 L170 130 L160 130 L160 140" />
            <path d="M140 100 L150 100 L150 140" />
            <path d="M160 100 L160 140 L160 150" />
            {/* Stage */}
            <rect x="100" y="155" width="100" height="14" rx="2" />
            {/* Base */}
            <path d="M70 260 L230 260 L220 220 L80 220 Z" />
            {/* Focus knobs */}
            <circle cx="200" cy="180" r="10" />
            <circle cx="200" cy="200" r="10" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ah-microscope)" />
    </svg>
  );
}

function PetriDishBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.14] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="ah-petri" width="200" height="200" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.1">
            <circle cx="100" cy="100" r="78" />
            <circle cx="100" cy="100" r="58" />
            <circle cx="100" cy="100" r="38" />
            {/* Cultures */}
            <circle cx="80" cy="80" r="6" fill="currentColor" opacity="0.5" />
            <circle cx="120" cy="90" r="4" fill="currentColor" opacity="0.5" />
            <circle cx="90" cy="120" r="5" fill="currentColor" opacity="0.5" />
            <circle cx="130" cy="130" r="3" fill="currentColor" opacity="0.5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ah-petri)" />
    </svg>
  );
}

export default function AlliedHealthPage() {
  const dept = getDepartment("allied-health");
  if (!dept) notFound();

  return (
    <>
      <PageHero
        theme="pine"
        eyebrow={`Department · ${dept.name}`}
        title={dept.heroTitle}
        accentWords={dept.heroAccent}
        description={dept.description}
        image={dept.image}
        breadcrumb={[
          { label: "Academics", href: "/academics" },
          { label: dept.name, href: `/academics/${dept.slug}` },
        ]}
        cta={{ label: "Apply to this department", href: "/apply" }}
      />

      {/* Programs - alternating editorial rows with microscope+flask background */}
      <section className="relative overflow-hidden bg-background">
        <MicroscopeFlaskBg />
        <div className="container-editorial relative space-y-20 py-20 lg:space-y-28 lg:py-28">
          <SectionHead
            eyebrow={`${dept.programs.length} Programs`}
            title={dept.programsHeading}
            accentWords={dept.programsAccent}
          />
          {dept.programs.map((p, i) => {
            const reversed = i % 2 === 1;
            return (
              <article key={p.slug} id={p.slug} className="scroll-mt-32">
                <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                  {/* Media */}
                  <Reveal className={reversed ? "lg:order-2" : ""}>
                    <div className="card-media group relative aspect-[4/3] border border-border bg-muted shadow-[0_30px_70px_rgba(0,0,0,0.16)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_30px_80px_rgba(240,165,0,0.22)]">
                      <Image
                        src={p.image}
                        alt={p.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-void/30 to-transparent" />
                      <span className="absolute left-4 top-4 rounded-full bg-gold px-3.5 py-1.5 font-mono-label text-[9px] text-ink">
                        {p.level}
                      </span>
                    </div>
                  </Reveal>

                  {/* Details */}
                  <div className={reversed ? "lg:order-1" : ""}>
                    <Reveal delay={0.1}>
                      <p className="font-mono-label flex items-center gap-2 text-gold">
                        <GraduationCap className="h-4 w-4" />
                        {p.duration}
                      </p>
                      <h3 className="display-tight mt-4 text-[clamp(26px,3.4vw,40px)] text-foreground">{p.name}</h3>
                      <p className="mt-4 text-[15.5px] leading-relaxed text-muted-foreground">{p.description}</p>
                    </Reveal>

                    {/* Glass program cards with fees + Apply Online links */}
                    <Reveal delay={0.18}>
                      <dl className="mt-7 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-border bg-background/70 p-4 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_12px_30px_rgba(240,165,0,0.14)] dark:bg-card/70">
                          <dt className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                            <BadgeCheck className="h-3.5 w-3.5 text-gold" /> Eligibility
                          </dt>
                          <dd className="mt-2 text-[13.5px] font-medium leading-snug text-foreground">{p.eligibility}</dd>
                        </div>
                        <div className="rounded-2xl border border-gold/40 bg-gold/[0.06] p-4 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-gold/[0.10]">
                          <dt className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                            <Wallet className="h-3.5 w-3.5 text-gold" /> Fee
                          </dt>
                          <dd className="mt-2 whitespace-nowrap text-[13.5px] font-bold text-foreground">
                            {p.feeTotal}
                            <span className="mt-0.5 block text-[11px] font-normal text-muted-foreground">{p.feeNote}</span>
                          </dd>
                        </div>
                        {p.ageLimit && (
                          <div className="rounded-2xl border border-border bg-background/70 p-4 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_12px_30px_rgba(240,165,0,0.14)] dark:bg-card/70">
                            <dt className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                              <Users className="h-3.5 w-3.5 text-gold" /> Age limit
                            </dt>
                            <dd className="mt-2 text-[13.5px] font-medium text-foreground">{p.ageLimit}</dd>
                          </div>
                        )}
                        <div className="rounded-2xl border border-border bg-background/70 p-4 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_12px_30px_rgba(240,165,0,0.14)] dark:bg-card/70">
                          <dt className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 text-gold" /> Intakes
                          </dt>
                          <dd className="mt-2 text-[13.5px] font-medium text-foreground">Spring & Fall</dd>
                        </div>
                      </dl>
                    </Reveal>

                    <Reveal delay={0.26}>
                      <div className="mt-7 flex flex-wrap gap-3.5">
                        <Link
                          href={`/apply?program=${p.slug}`}
                          className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-gold to-amber-500 px-6 text-[14px] font-semibold text-ink shadow-[0_12px_30px_rgba(240,165,0,0.18)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(240,165,0,0.28)]"
                        >
                          Apply online
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                        <Link
                          href={`/academics/${p.slug}`}
                          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background/70 px-6 text-[14px] font-semibold backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_12px_30px_rgba(240,165,0,0.14)]"
                        >
                          Program details
                        </Link>
                        <Link
                          href="/admissions/fee-structure"
                          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background/70 px-6 text-[14px] font-semibold backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_12px_30px_rgba(240,165,0,0.14)]"
                        >
                          Fee structure
                        </Link>
                      </div>
                    </Reveal>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Career outcomes band with microscope motif */}
      <section className="relative overflow-hidden bg-pine text-white grain dark:bg-pine-deep">
        <MicroscopeInstrumentBg />
        <div className="container-editorial relative py-20 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <SectionHead
              dark
              eyebrow="Where Graduates Go"
              title="Careers that begin the day you enroll."
              accentWords={["begin"]}
              body={dept.careersIntro}
            />
            <StaggerGroup className="grid gap-3 sm:grid-cols-2">
              {dept.careers.map((c) => (
                <StaggerItem key={c}>
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-4 backdrop-blur-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold/60 hover:bg-gold/[0.08]">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-gold" />
                    <span className="text-[13.5px] font-medium">{c}</span>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
          {/* Clinical partner strip */}
          <Reveal delay={0.15}>
            <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-4 rounded-[22px] border border-white/10 bg-white/[0.04] px-8 py-6 backdrop-blur-sm">
              <span className="font-mono-label flex items-center gap-2 text-[10px] text-gold">
                <Microscope className="h-4 w-4" /> Clinical training partners
              </span>
              {["Ayub Medical Complex", "DHQ Teaching Hospital", "IDC Abbottabad"].map((h) => (
                <span key={h} className="text-[14px] font-semibold text-white/75">
                  {h}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Petri dish / lab disciplines strip */}
      <section className="relative overflow-hidden bg-background">
        <PetriDishBg />
        <div className="container-editorial relative py-16 lg:py-20">
          <SectionHead align="center" eyebrow="Lab Disciplines" title="Behind every diagnosis." accentWords={["diagnosis."]} />
          <StaggerGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Microscope, k: "Radiology", v: "X-ray, CT, MRI, ultrasound imaging" },
              { icon: Beaker, k: "Anesthesia", v: "OT gas delivery, patient monitoring" },
              { icon: Beaker, k: "Surgical Tech", v: "Instrumentation, sterility, OR assist" },
              { icon: Microscope, k: "Pharmacy", v: "Dispensing, community & clinical" },
            ].map((s) => (
              <StaggerItem key={s.k}>
                <div className="h-full rounded-2xl border border-border bg-background/70 p-6 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)] dark:bg-card/70">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/12 text-gold">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <p className="font-mono-label mt-5 text-[10px] text-gold">{s.k}</p>
                  <p className="mt-2 text-[14.5px] font-bold text-foreground">{s.v}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <CtaBand
        title={`Apply for ${dept.name} - Fall 2026`}
        body="Seats are limited. Submit your application online in minutes."
        primary={{ label: "Apply online", href: "/apply" }}
        secondary={{ label: "Talk to admissions", href: "/contact" }}
      />
    </>
  );
}
