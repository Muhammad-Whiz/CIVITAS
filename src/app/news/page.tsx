"use client";

import { ArrowUpRight, CalendarDays } from "lucide-react";
import Image from "next/image";
import { CtaBand } from "@/components/site/cta-band";
import { CrestSeal } from "@/components/site/crest-seal";
import { SectionCanvas } from "@/components/site/canvas/section-canvas";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { NEWS } from "@/lib/content";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

/* ---------- Editorial column SVG background ---------- */

function EditorialColumnBg({ opacity = 0.05 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold"
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="news-editorial" width="240" height="320" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
            {/* Vertical column rules */}
            <line x1="20" y1="0" x2="20" y2="320" strokeWidth="1.4" />
            <line x1="100" y1="0" x2="100" y2="320" strokeWidth="1.4" />
            <line x1="180" y1="0" x2="180" y2="320" strokeWidth="1.4" />
            {/* Headline + text-line pattern in column 1 */}
            <line x1="32" y1="20" x2="92" y2="20" strokeWidth="3" />
            <line x1="32" y1="40" x2="92" y2="40" strokeWidth="0.8" />
            <line x1="32" y1="50" x2="92" y2="50" strokeWidth="0.8" />
            <line x1="32" y1="60" x2="80" y2="60" strokeWidth="0.8" />
            <line x1="32" y1="80" x2="92" y2="80" strokeWidth="0.8" />
            <line x1="32" y1="90" x2="92" y2="90" strokeWidth="0.8" />
            <line x1="32" y1="100" x2="70" y2="100" strokeWidth="0.8" />
            {/* Column 2 */}
            <line x1="112" y1="20" x2="172" y2="20" strokeWidth="0.8" />
            <line x1="112" y1="30" x2="172" y2="30" strokeWidth="0.8" />
            <line x1="112" y1="40" x2="160" y2="40" strokeWidth="0.8" />
            <line x1="112" y1="60" x2="172" y2="60" strokeWidth="2" />
            <line x1="112" y1="80" x2="172" y2="80" strokeWidth="0.8" />
            <line x1="112" y1="90" x2="172" y2="90" strokeWidth="0.8" />
            <line x1="112" y1="100" x2="172" y2="100" strokeWidth="0.8" />
            <line x1="112" y1="110" x2="150" y2="110" strokeWidth="0.8" />
            {/* Column 3 */}
            <line x1="192" y1="20" x2="232" y2="20" strokeWidth="3" />
            <line x1="192" y1="40" x2="232" y2="40" strokeWidth="0.8" />
            <line x1="192" y1="50" x2="232" y2="50" strokeWidth="0.8" />
            <line x1="192" y1="60" x2="220" y2="60" strokeWidth="0.8" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#news-editorial)" />
    </svg>
  );
}

function HeadlineRulesBg({ opacity = 0.04 }: { opacity?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-gold"
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="news-rules" width="200" height="220" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
            <line x1="0" y1="40" x2="200" y2="40" strokeWidth="2" />
            <line x1="0" y1="80" x2="200" y2="80" strokeWidth="0.8" />
            <line x1="0" y1="90" x2="200" y2="90" strokeWidth="0.8" />
            <line x1="0" y1="100" x2="180" y2="100" strokeWidth="0.8" />
            <line x1="0" y1="160" x2="200" y2="160" strokeWidth="2" />
            <line x1="0" y1="200" x2="200" y2="200" strokeWidth="0.8" />
            <line x1="0" y1="210" x2="160" y2="210" strokeWidth="0.8" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#news-rules)" />
    </svg>
  );
}

export default function NewsPage() {
  const [featured, ...rest] = NEWS;

  return (
    <>
      <PageHero
        theme="ink"
        eyebrow="News & Insights"
        title="Stories from the Pine Hills community."
        accentWords={["Pine", "Hills"]}
        description="Announcements, healthcare education insights, and updates from campus, written by the people who live it."
        image="/real-assets/campus-2.webp"
        breadcrumb={[{ label: "News", href: "/news" }]}
      />

      {/* Featured article - editorial column background */}
      <section className="relative overflow-hidden bg-background">
        <EditorialColumnBg opacity={0.05} />
        <div className="container-editorial relative py-20 lg:py-24">
          <Reveal>
            <article id={featured.slug} className="group grid scroll-mt-32 gap-8 lg:grid-cols-2 lg:items-center">
              {/* 3D hover lift + gold glow on photo */}
              <div className="card-media group relative aspect-[16/10] border border-border shadow-[0_30px_70px_rgba(0,0,0,0.16)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-gold hover:shadow-[0_40px_90px_rgba(240,165,0,0.28)]">
                <Image
                  src={featured.image}
                  alt={featured.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  priority
                />
                <span className="absolute left-4 top-4 rounded-full bg-gold px-3.5 py-1.5 font-mono-label text-[9px] text-ink">
                  Featured
                </span>
              </div>
              <div>
                <p className="font-mono-label flex items-center gap-2 text-[10px] text-gold">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDate(featured.date)} · {featured.category}
                </p>
                <h2 className="display-tight mt-4 text-[clamp(26px,3.6vw,42px)] text-foreground">{featured.title}</h2>
                <p className="mt-4 text-[15.5px] leading-relaxed text-muted-foreground">{featured.excerpt}</p>
                {/* Gold pill reading drawer trigger */}
                <a
                  href={featured.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group/btn mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-gold to-amber-500 px-6 text-[14px] font-semibold text-ink shadow-[0_12px_30px_rgba(240,165,0,0.22)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(240,165,0,0.32)]"
                >
                  Continue reading
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </a>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Article list - glass cards with gold category badges + headline rules background */}
      <section className="relative overflow-hidden bg-parchment dark:bg-card">
        <HeadlineRulesBg opacity={0.04} />
        <div className="container-editorial relative py-20 lg:py-24">
          <SectionHead eyebrow="More Stories" title="Fresh from the campus." accentWords={["campus."]} />
          <div className="mt-12 divide-y divide-border overflow-hidden rounded-[22px] border border-border bg-background/70 backdrop-blur-md">
            {rest.map((n, i) => (
              <Reveal key={n.slug} delay={i * 0.06}>
                <article id={n.slug} className="group grid scroll-mt-32 items-center gap-6 p-5 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-gold/[0.04] sm:grid-cols-[200px_1fr_auto] lg:p-6">
                  {/* 3D hover lift on photo */}
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_rgba(240,165,0,0.22)] sm:aspect-square">
                    <Image
                      src={n.image}
                      alt={n.title}
                      fill
                      sizes="200px"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-108"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono-label flex flex-wrap items-center gap-2 text-[9.5px] text-muted-foreground">
                      {/* Gold category badge */}
                      <span className="rounded-full bg-gold/15 px-2.5 py-0.5 font-semibold text-gold">{n.category}</span>
                      <span>·</span>
                      <CalendarDays className="h-3 w-3" />
                      {formatDate(n.date)}
                    </p>
                    <h3 className="mt-2.5 text-[18px] font-bold leading-snug text-foreground transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-gold lg:text-[21px]">
                      {n.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">{n.excerpt}</p>
                  </div>
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Read ${n.title}`}
                    className="grid h-11 w-11 shrink-0 place-items-center justify-self-start rounded-full border border-border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-gold group-hover:bg-gold group-hover:text-ink sm:justify-self-end"
                  >
                    <ArrowUpRight className="h-4.5 w-4.5" />
                  </a>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.15}>
            <p className="mt-8 text-center text-[13px] text-muted-foreground">
              Full articles are published on{" "}
              <a
                href="https://pinehills.edu.pk"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-foreground underline decoration-gold underline-offset-4"
              >
                the official Pine Hills website
              </a>
              .
            </p>
          </Reveal>
        </div>
      </section>

      {/* Announcements - dusk silk band with the noir editorial seal */}
      <section className="relative overflow-hidden bg-[#140a1e] text-white">
        <SectionCanvas variant="dusk" speed={0.6} />
        <div className="container-editorial relative z-10 py-16 lg:py-20">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-8">
            <div>
              <p className="font-mono-label flex items-center gap-2.5 text-[#ef9b66]">
                <span className="inline-block h-px w-8 bg-[#ef9b66]" />
                THE NEWSROOM
              </p>
              <h2 className="display-tight mt-4 text-[clamp(24px,3vw,36px)] text-white">
                What is happening at{" "}
                <span className="font-serif-italic bg-gradient-to-r from-[#ef9b66] via-[#f2b705] to-[#ef9b66] bg-clip-text text-transparent">
                  Pine Hills.
                </span>
              </h2>
            </div>
            <Reveal delay={0.15} className="hidden lg:block">
              <CrestSeal
                crest="noir"
                size={132}
                text="NEWSROOM · PINE HILLS INAHS · ABBOTTABAD · "
              />
            </Reveal>
          </div>
          <StaggerGroup className="grid gap-4 sm:grid-cols-3">
            {[
              { k: "Fall 2026", v: "Admissions open. Apply before seats fill" },
              { k: "Merit Lists", v: "Displayed on notice board & website" },
              { k: "Classes Begin", v: "September for Fall intake" },
            ].map((a) => (
              <StaggerItem key={a.k}>
                <div className="h-full rounded-2xl border border-white/12 bg-white/[0.05] p-6 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_18px_50px_rgba(239,155,102,0.18)]">
                  <p className="font-mono-label text-[10px] text-[#ef9b66]">{a.k}</p>
                  <p className="mt-2.5 text-[15px] font-bold text-white">{a.v}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <CtaBand
        title="Have a story worth sharing?"
        body="Campus announcements, student achievements, and healthcare insights all live here. Send yours to the editorial office."
        primary={{ label: "Get in touch", href: "/contact" }}
        secondary={{ label: "Explore programs", href: "/academics" }}
      />
    </>
  );
}
