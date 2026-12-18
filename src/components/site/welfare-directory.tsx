"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GraduationCap, Landmark, Stethoscope, Compass } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  WELFARE_BY_CATEGORY,
  WELFARE_CATEGORIES,
  WELFARE_FEATURED,
  WELFARE_LINKS,
  type WelfareCategory,
  type WelfareLink,
} from "@/lib/welfare-links";
import { WelfareFavicon } from "./welfare-favicon";

const EASE = [0.22, 1, 0.36, 1] as const;

type Filter = "All" | WelfareCategory;

const FILTERS: Filter[] = ["All", ...WELFARE_CATEGORIES];

const CATEGORY_ICONS: Record<Exclude<WelfareCategory, "Founder's Network">, React.ComponentType<{ className?: string }>> = {
  "Learning & Reference": GraduationCap,
  "Medical & Health": Stethoscope,
  "Pakistan & Humanitarian": Landmark,
  "Career & Opportunity": Compass,
};

/* ------------------------------------------------------------------ */
/*  Featured — Founder's Network                                       */
/* ------------------------------------------------------------------ */

function FeaturedCard({ link, index }: { link: WelfareLink; index: number }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.9, delay: index * 0.12, ease: EASE }}
      className="relative"
    >
      {/* Amber glow halo */}
      <div
        aria-hidden="true"
        className="absolute -inset-[1.5px] rounded-[26px] bg-[conic-gradient(from_140deg,rgba(240,165,0,0.55),rgba(240,165,0,0.08)_35%,rgba(240,165,0,0.5)_60%,rgba(240,165,0,0.08)_85%,rgba(240,165,0,0.55))] opacity-60 blur-[2px] transition-opacity duration-700 group-hover:opacity-100"
      />
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${link.name} — opens in a new tab`}
        className="group relative flex h-full flex-col rounded-[25px] border border-gold/30 bg-card p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-18px_rgba(240,165,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <WelfareFavicon domain={link.domain} name={link.name} size="lg" />
          <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 text-gold transition-all duration-500 group-hover:rotate-45 group-hover:bg-gold group-hover:text-ink" aria-hidden>
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>

        <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
          {link.name}
        </h3>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
          {link.description}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
          <span className="rounded-full bg-gold-soft px-3.5 py-1.5 font-mono-label text-[9px] text-[#8a6200] dark:text-gold">
            Founder&apos;s Network
          </span>
          <span className="font-mono-label text-[10px] text-muted-foreground">{link.domain}</span>
        </div>
      </a>
    </motion.div>
  );
}

function FoundersNetwork() {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="welfare-founders" className="relative">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE }}
        className="flex items-center gap-3"
      >
        <span className="inline-block h-px w-8 bg-gold" aria-hidden />
        <p id="welfare-founders" className="font-mono-label text-[11px] text-gold">
          Founder&apos;s Network
        </p>
      </motion.div>
      <motion.h2
        initial={reduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.08, ease: EASE }}
        className="mt-4 max-w-2xl font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
      >
        Two projects with our fingerprints on them.
      </motion.h2>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.14, ease: EASE }}
        className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground"
      >
        Built by the people behind this platform — one a national youth movement, the other
        the portfolio of PineHills&apos;s designer &amp; developer.
      </motion.p>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:gap-8">
        {WELFARE_FEATURED.map((link, i) => (
          <FeaturedCard key={link.url} link={link} index={i} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Directory — filter tabs + animated grid                            */
/* ------------------------------------------------------------------ */

function ResourceCard({ link, index }: { link: WelfareLink; index: number }) {
  const reduce = useReducedMotion();
  const Icon = CATEGORY_ICONS[link.category];

  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, scale: 0.96, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.96, y: -12 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.03, 0.24), ease: EASE }}
      className="h-full list-none"
    >
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${link.name} — ${link.description} (opens in a new tab)`}
        className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/50 hover:shadow-[0_18px_44px_-16px_rgba(11,31,23,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {/* top row: logo + arrow */}
        <div className="flex items-start justify-between gap-3">
          <WelfareFavicon domain={link.domain} name={link.name} />
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground/50 transition-all duration-500 group-hover:bg-gold-soft group-hover:text-[#8a6200] dark:group-hover:text-gold"
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>

        <h3 className="mt-4 font-display text-[17px] font-bold tracking-tight text-foreground">
          {link.name}
        </h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {link.description}
        </p>

        <div className="mt-auto flex items-center gap-2.5 pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 font-mono-label text-[9px] text-muted-foreground">
            <Icon className="h-3 w-3" aria-hidden />
            {link.category}
          </span>
        </div>
      </a>
    </motion.li>
  );
}

function Directory() {
  const [filter, setFilter] = useState<Filter>("All");
  const reduce = useReducedMotion();

  const visible = useMemo(
    () => (filter === "All" ? WELFARE_LINKS.filter((l) => !l.featured) : WELFARE_LINKS.filter((l) => l.category === filter)),
    [filter]
  );

  return (
    <section id="welfare-directory" aria-labelledby="welfare-directory-title" className="scroll-mt-24">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <div className="flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold" aria-hidden />
            <p className="font-mono-label text-[11px] text-gold">The Directory</p>
          </div>
          <h2 id="welfare-directory-title" className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {visible.length} resources — {filter === "All" ? "all four categories" : filter}
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Links are provided for student convenience. Inclusion here is not an endorsement,
            and PineHills is not affiliated with these sites unless a link is clearly part of
            our own Founder&apos;s Network above.
          </p>
        </div>
      </motion.div>

      {/* Filter tabs */}
      <div
        role="group"
        aria-label="Filter resources by category"
        className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1"
      >
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={active}
              className={cn(
                "relative min-h-11 shrink-0 rounded-full px-5 py-2 text-[13.5px] font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                active ? "text-white" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId="welfare-filter-pill"
                  className="absolute inset-0 rounded-full bg-pine"
                  transition={{ duration: 0.4, ease: EASE }}
                  aria-hidden
                />
              )}
              <span className="relative z-10">{f}</span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <motion.ul
        layout={!reduce}
        className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((link, i) => (
            <ResourceCard key={link.url} link={link} index={i} />
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page footer strip                                                  */
/* ------------------------------------------------------------------ */

function WelfareCreditStrip() {
  return (
    <footer className="border-t border-border bg-parchment/60 dark:bg-card">
      <div className="container-editorial flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-[14px] text-muted-foreground">
          Curated by <span className="font-semibold text-foreground">PineHills</span>
          <span className="mx-2.5 text-gold" aria-hidden>·</span>
          Maintained with care by{" "}
          <a
            href="https://muhammadwhiz.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="link-sweep font-semibold text-foreground hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Muhammad Whiz
          </a>
        </p>
        <p className="font-mono-label text-[9px] text-muted-foreground/70">
          External links open in a new tab · Descriptions describe each site honestly · Updated {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */

export function WelfareDirectory() {
  return (
    <>
      <div className="container-editorial grid gap-16 py-16 lg:py-24">
        <FoundersNetwork />
        <Directory />
      </div>
      <WelfareCreditStrip />
    </>
  );
}
