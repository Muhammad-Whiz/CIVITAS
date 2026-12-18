"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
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
import { Department } from "@/lib/departments";

function isVideo(src: string) {
  return src.endsWith(".mp4");
}

export function DepartmentDetail({ dept }: { dept: Department }) {
  const reduce = useReducedMotion();

  return (
    <>
      <PageHero
        theme="pine"
        eyebrow={`Department · ${dept.name}`}
        title={dept.heroTitle}
        accentWords={dept.heroAccent}
        description={dept.description}
        image={isVideo(dept.image) ? undefined : dept.image}
        video={isVideo(dept.image) ? dept.image : undefined}
        breadcrumb={[
          { label: "Academics", href: "/academics" },
          { label: dept.name, href: `/academics/${dept.slug}` },
        ]}
        cta={{ label: "Apply to this department", href: "/apply" }}
      />

      {/* Programs - alternating editorial rows (Apple tiles) */}
      <section className="bg-background">
        <div className="container-editorial space-y-20 py-20 lg:space-y-28 lg:py-28">
          <SectionHead
            eyebrow={`${dept.programs.length} Programs`}
            title={dept.programsHeading}
            accentWords={dept.programsAccent}
          />
          {dept.programs.map((p, i) => {
            const reversed = i % 2 === 1;
            return (
              <article key={p.slug} id={p.slug} className="scroll-mt-32">
                <div className={`grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
                  {/* Media */}
                  <Reveal className={reversed ? "lg:order-2" : ""}>
                    <div className="card-media group relative aspect-[4/3] border border-border bg-muted shadow-[0_30px_70px_rgba(0,0,0,0.16)]">
                      {isVideo(p.image) ? (
                        <video src={p.image} autoPlay muted loop playsInline className="h-full w-full object-cover" aria-hidden />
                      ) : (
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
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

                    <Reveal delay={0.18}>
                      <dl className="mt-7 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-border bg-parchment p-4 dark:bg-card">
                          <dt className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                            <BadgeCheck className="h-3.5 w-3.5 text-gold" /> Eligibility
                          </dt>
                          <dd className="mt-2 text-[13.5px] font-medium leading-snug text-foreground">{p.eligibility}</dd>
                        </div>
                        <div className="rounded-2xl border border-border bg-parchment p-4 dark:bg-card">
                          <dt className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                            <Wallet className="h-3.5 w-3.5 text-gold" /> Fee
                          </dt>
                          <dd className="mt-2 text-[13.5px] font-medium text-foreground">
                            {p.feeTotal}
                            <span className="block text-[11px] font-normal text-muted-foreground">{p.feeNote}</span>
                          </dd>
                        </div>
                        {p.ageLimit && (
                          <div className="rounded-2xl border border-border bg-parchment p-4 dark:bg-card">
                            <dt className="font-mono-label flex items-center gap-1.5 text-[9px] text-muted-foreground">
                              <Users className="h-3.5 w-3.5 text-gold" /> Age limit
                            </dt>
                            <dd className="mt-2 text-[13.5px] font-medium text-foreground">{p.ageLimit}</dd>
                          </div>
                        )}
                        <div className="rounded-2xl border border-border bg-parchment p-4 dark:bg-card">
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
                          href="/apply"
                          className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-gold hover:text-ink"
                        >
                          Apply now
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                        <Link
                          href="/admissions/fee-structure"
                          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-6 text-[14px] font-semibold transition-colors hover:border-gold"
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

      {/* Career outcomes band */}
      <section className="bg-pine text-white grain dark:bg-pine-deep">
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
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-4">
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-gold" />
                    <span className="text-[13.5px] font-medium">{c}</span>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
          {/* Clinical partner strip */}
          <Reveal delay={0.15}>
            <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-4 rounded-[22px] border border-white/10 bg-white/[0.04] px-8 py-6">
              <span className="font-mono-label flex items-center gap-2 text-[10px] text-gold">
                <Stethoscope className="h-4 w-4" /> Clinical training partners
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

      <CtaBand
        title={`Apply for ${dept.name} - Fall 2026`}
        body="Seats are limited. Submit your application online in minutes."
      />
    </>
  );
}
