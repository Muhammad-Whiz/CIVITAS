"use client";

import { ArrowRight, ArrowUpRight, Clock, GraduationCap, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/site/cta-band";
import { CrestSeal } from "@/components/site/crest-seal";
import { SectionCanvas } from "@/components/site/canvas/section-canvas";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { TrustMarquee } from "@/components/site/trust-marquee";
import { DEPARTMENTS, PROGRAMS } from "@/lib/content";

/* ---------- Inline SVG backgrounds (aria-hidden, gold, low opacity) ---------- */

function DnaHelixBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.06] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="acad-dna" width="110" height="220" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
            <path d="M20 0 C 90 55, 90 165, 20 220" />
            <path d="M90 0 C 20 55, 20 165, 90 220" />
            <line x1="22" y1="28" x2="88" y2="28" strokeWidth="2.4" />
            <line x1="88" y1="82" x2="22" y2="82" strokeWidth="2.4" />
            <line x1="22" y1="138" x2="88" y2="138" strokeWidth="2.4" />
            <line x1="88" y1="192" x2="22" y2="192" strokeWidth="2.4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#acad-dna)" />
    </svg>
  );
}

function MolecularBg() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold opacity-[0.14] dark:opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="acad-mol" width="220" height="190" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
            <polygon points="110,20 195,67.5 195,142.5 110,190 25,142.5 25,67.5" />
            <polygon points="110,60 150,82.5 150,127.5 110,150 70,127.5 70,82.5" />
            <line x1="110" y1="20" x2="110" y2="60" />
            <line x1="195" y1="67.5" x2="150" y2="82.5" />
            <line x1="195" y1="142.5" x2="150" y2="127.5" />
            <line x1="110" y1="190" x2="110" y2="150" />
            <line x1="25" y1="142.5" x2="70" y2="127.5" />
            <line x1="25" y1="67.5" x2="70" y2="82.5" />
          </g>
          <g fill="currentColor">
            <circle cx="110" cy="20" r="3.6" />
            <circle cx="195" cy="67.5" r="3.6" />
            <circle cx="195" cy="142.5" r="3.6" />
            <circle cx="110" cy="190" r="3.6" />
            <circle cx="25" cy="142.5" r="3.6" />
            <circle cx="25" cy="67.5" r="3.6" />
            <circle cx="130" cy="105" r="2.4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#acad-mol)" />
    </svg>
  );
}

export default function AcademicsPage() {
  return (
    <>
      <PageHero
        theme="jade"
        eyebrow="Academics"
        title="Two faculties, eight paths into healthcare."
        accentWords={["healthcare."]}
        description="Every program at Pine Hills is KMU-affiliated, clinically grounded, and taught by faculty who have spent their careers in hospitals and classrooms alike."
        image="/real-assets/nursing-college.jpg"
        breadcrumb={[{ label: "Academics", href: "/academics" }]}
        cta={{ label: "How to apply", href: "/admissions" }}
      />

      <TrustMarquee />

      {/* Departments - DNA double-helix background */}
      <section className="relative overflow-hidden bg-background">
        <DnaHelixBg />
        <div className="container-editorial relative py-20 lg:py-28">
          <SectionHead
            eyebrow="Departments"
            title="Choose your calling."
            accentWords={["calling."]}
            body="Whether you see yourself at the bedside or behind the imaging screen, there is a rigorous, respected path waiting here."
          />

          <div className="mt-14 space-y-16">
            {DEPARTMENTS.map((dept, di) => (
              <div key={dept.slug} className={`grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14 ${di % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                {/* Dept intro card */}
                <Reveal>
                  <div className="sticky top-32">
                    <Link
                      href={`/academics/${dept.slug}`}
                      className="group relative block overflow-hidden rounded-[22px] bg-pine text-white backdrop-blur-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_30px_70px_rgba(240,165,0,0.22)] dark:border dark:border-border"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <Image
                          src={dept.image}
                          alt={dept.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 40vw"
                          className="object-cover opacity-55 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:opacity-70"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-pine via-pine/30 to-transparent" />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-7">
                        <p className="font-mono-label text-[10px] text-gold">Department {String(di + 1).padStart(2, "0")}</p>
                        <h3 className="display-tight mt-2 text-2xl lg:text-3xl">{dept.name}</h3>
                        <p className="mt-2 text-[13.5px] text-white/70">{dept.tagline}</p>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-gold">
                          Department overview
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  </div>
                </Reveal>

                {/* Program rows - glass rule-separated list with gold hover glow */}
                <div className="divide-y divide-border overflow-hidden rounded-[22px] border border-border bg-background/70 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)] dark:bg-card/70">
                  {dept.programs.map((p, pi) => (
                    <Reveal key={p.slug} delay={pi * 0.06}>
                      <Link
                        href={`/academics/${dept.slug}#${p.slug}`}
                        className="group flex items-center gap-6 px-6 py-6 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-gold/[0.04] lg:px-8"
                      >
                        <span className="font-mono-label hidden w-9 shrink-0 text-[10px] text-gold sm:block">
                          {String(pi + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[16.5px] font-bold text-foreground transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-gold lg:text-[18px]">
                            {p.name}
                          </h4>
                          <p className="mt-1.5 line-clamp-1 text-[13px] text-muted-foreground">{p.eligibility}</p>
                          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                            <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
                              <Clock className="h-3.5 w-3.5 text-gold" /> {p.duration}
                            </span>
                            <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
                              <Wallet className="h-3.5 w-3.5 text-gold" /> {p.feeTotal}
                            </span>
                            <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
                              <GraduationCap className="h-3.5 w-3.5 text-gold" /> {p.level}
                            </span>
                          </div>
                        </div>
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Crest seal band — the academics signature moment: deep jade silk,
          the noir editorial crest and a standard-setting statement. */}
      <section className="relative overflow-hidden bg-[#07120e] text-white">
        <SectionCanvas variant="jade" speed={0.6} />
        <div className="container-editorial relative z-10 grid items-center gap-12 py-20 lg:grid-cols-[auto_1fr] lg:gap-16 lg:py-24">
          <Reveal className="mx-auto">
            <CrestSeal
              crest="noir"
              size={200}
              text="KNOWLEDGE · DISCIPLINE · CARE · PINE HILLS INAHS · "
            />
          </Reveal>
          <div className="text-center lg:text-left">
            <Reveal>
              <p className="font-mono-label flex items-center justify-center gap-2.5 text-[#7fd8b4] lg:justify-start">
                <span className="inline-block h-px w-8 bg-[#7fd8b4]" />
                THE PINE HILLS STANDARD
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="display-tight mt-5 text-[clamp(30px,4.5vw,52px)] leading-[1.05]">
                Rigour is the{" "}
                <span className="font-serif-italic bg-gradient-to-r from-[#7fd8b4] via-[#f2b705] to-[#7fd8b4] bg-clip-text text-transparent">
                  tradition
                </span>
                {" "}here.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-white/62 lg:mx-0">
                Structured curricula, supervised clinical rotations and faculty who mark your work the way hospitals mark theirs. That is the seal on every Pine Hills graduate.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* At a glance - molecular structure background */}
      <section className="relative overflow-hidden bg-parchment dark:bg-card">
        <MolecularBg />
        <div className="container-editorial relative py-20 lg:py-24">
          <SectionHead
            align="center"
            eyebrow="At a Glance"
            title="Every program, one standard: excellence."
            accentWords={["excellence."]}
          />
          <StaggerGroup className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PROGRAMS.map((p) => (
              <StaggerItem key={p.slug}>
                <Link
                  href={`/academics/${p.department === "Nursing" ? "nursing" : "allied-health"}#${p.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-border bg-background/70 p-4 text-center backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold hover:shadow-[0_18px_50px_rgba(240,165,0,0.18)]"
                >
                  <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-gold/12 font-mono-label text-[10px] text-gold transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-6">
                    {p.department === "Nursing" ? "N" : "AH"}
                  </span>
                  <span className="mt-3 text-[13px] font-bold leading-tight text-foreground">{p.name}</span>
                  <span className="mt-1.5 text-[11px] text-muted-foreground">{p.duration}</span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
