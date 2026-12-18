"use client";

/**
 * PageHero — the shared page-opening hero, now with PER-PAGE IDENTITY.
 *
 * Every route declares its own theme; same bones, different soul:
 *
 *   ivory  (default) — parchment editorial, serif italic accent word
 *   pine             — deep pine dark, aurora-lit, white display type
 *   gold             — champagne parchment with warm light bloom
 *   garden           — sage-washed light with the treeline signature
 *   ink              — ink-black observatory with silk shader + embers
 *
 * The accent word renders in Instrument Serif italic + gold gradient —
 * the hybrid editorial signature shared across all identities.
 */

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WordsReveal } from "./reveal";
import { AuroraCanvas } from "./canvas/aurora-canvas";
import { EmberField } from "./canvas/ember-field";

export type PageHeroTheme =
  | "ivory"
  | "pine"
  | "gold"
  | "garden"
  | "ink"
  | "jade"
  | "bordeaux"
  | "rose"
  | "lagoon"
  | "orchid"
  | "cream"
  | "steel"
  | "dusk";

const THEME_STYLES: Record<
  PageHeroTheme,
  {
    section: string;
    title: string;
    description: string;
    breadcrumb: string;
    mediaFrame: string;
    mediaCaption: string;
    cta: string;
    backdrop?: "aurora-ink" | "aurora-gold" | "embers" | "treeline" | string | null;
  }
> = {
  ivory: {
    section: "relative overflow-hidden bg-parchment dark:bg-card",
    title: "text-foreground",
    description: "text-muted-foreground",
    breadcrumb: "text-muted-foreground",
    mediaFrame: "border-border bg-muted",
    mediaCaption: "bg-black/45",
    cta: "bg-primary text-primary-foreground hover:bg-gold hover:text-ink",
    backdrop: null,
  },
  pine: {
    section: "relative overflow-hidden bg-pine-deep text-white",
    title: "text-white",
    description: "text-white/65",
    breadcrumb: "text-white/55",
    mediaFrame: "border-white/12 bg-white/[0.04]",
    mediaCaption: "bg-black/55",
    cta: "btn-gold text-gold-contrast",
    backdrop: "aurora-ink",
  },
  gold: {
    section: "relative overflow-hidden bg-[#f3e9cf] dark:bg-[#2a2110] text-[#231a0d] dark:text-[#f7f1e3]",
    title: "text-foreground dark:text-[#f7f1e3]",
    description: "text-[#6d5f49] dark:text-[#c6b592]",
    breadcrumb: "text-[#6d5f49] dark:text-[#c6b592]",
    mediaFrame: "border-[#e0d0a4] dark:border-[#4a3a1c] bg-white/60 dark:bg-white/[0.04]",
    mediaCaption: "bg-black/45",
    cta: "bg-[#241a0c] text-[#f7f1e3] hover:bg-gold hover:text-ink",
    backdrop: "aurora-gold",
  },
  garden: {
    section: "relative overflow-hidden bg-[#eef2ea] dark:bg-[#0e1613] text-foreground",
    title: "text-foreground",
    description: "text-muted-foreground",
    breadcrumb: "text-muted-foreground",
    mediaFrame: "border-[#dbe4d6] dark:border-[#1e2c24] bg-white/70 dark:bg-white/[0.04]",
    mediaCaption: "bg-black/45",
    cta: "bg-[#102a23] text-[#f5f1e7] hover:bg-gold hover:text-ink",
    backdrop: "treeline",
  },
  ink: {
    section: "relative overflow-hidden bg-[#0d0a06] text-white",
    title: "text-white",
    description: "text-white/60",
    breadcrumb: "text-white/50",
    mediaFrame: "border-white/10 bg-white/[0.04]",
    mediaCaption: "bg-black/55",
    cta: "btn-gold text-gold-contrast",
    backdrop: "embers",
  },
  jade: {
    section: "relative overflow-hidden bg-[#07120e] text-white",
    title: "text-white",
    description: "text-white/62",
    breadcrumb: "text-white/55",
    mediaFrame: "border-[#7fd8b4]/18 bg-white/[0.05]",
    mediaCaption: "bg-black/55",
    cta: "bg-[#7fd8b4] text-[#07120e] hover:bg-gold hover:text-[#241a0c]",
    backdrop: "aurora-jade",
  },
  bordeaux: {
    section: "relative overflow-hidden bg-[#160407] text-white",
    title: "text-white",
    description: "text-white/62",
    breadcrumb: "text-white/55",
    mediaFrame: "border-[#D6AD58]/20 bg-white/[0.05]",
    mediaCaption: "bg-black/55",
    cta: "btn-gold text-gold-contrast",
    backdrop: "aurora-bordeaux",
  },
  rose: {
    section: "relative overflow-hidden bg-[#1c0d0d] text-white",
    title: "text-white",
    description: "text-white/64",
    breadcrumb: "text-white/55",
    mediaFrame: "border-[#efb48b]/18 bg-white/[0.05]",
    mediaCaption: "bg-black/55",
    cta: "bg-[#efb48b] text-[#2b120c] hover:bg-gold hover:text-[#241a0c]",
    backdrop: "aurora-rose",
  },
  lagoon: {
    section: "relative overflow-hidden bg-[#041418] text-white",
    title: "text-white",
    description: "text-white/62",
    breadcrumb: "text-white/55",
    mediaFrame: "border-[#3fd1c4]/18 bg-white/[0.05]",
    mediaCaption: "bg-black/55",
    cta: "bg-[#3fd1c4] text-[#032024] hover:bg-gold hover:text-[#241a0c]",
    backdrop: "aurora-lagoon",
  },
  orchid: {
    section: "relative overflow-hidden bg-[#0d0716] text-white",
    title: "text-white",
    description: "text-white/62",
    breadcrumb: "text-white/55",
    mediaFrame: "border-[#baa7dd]/18 bg-white/[0.05]",
    mediaCaption: "bg-black/55",
    cta: "bg-[#baa7dd] text-[#170a2e] hover:bg-gold hover:text-[#241a0c]",
    backdrop: "aurora-orchid",
  },
  cream: {
    section: "relative overflow-hidden bg-[#f5f1e7] text-[#18251F] dark:bg-[#101a15] dark:text-[#F5F1E7]",
    title: "text-[#18251F] dark:text-[#F5F1E7]",
    description: "text-[#18251F]/62 dark:text-[#F5F1E7]/62",
    breadcrumb: "text-[#18251F]/55 dark:text-[#F5F1E7]/55",
    mediaFrame: "border-[#e0d7c2] dark:border-[#293A31] bg-white/70 dark:bg-white/[0.04]",
    mediaCaption: "bg-black/45",
    cta: "bg-[#102a23] text-[#f5f1e7] hover:bg-gold hover:text-ink",
    backdrop: "aurora-cream",
  },
  steel: {
    section: "relative overflow-hidden bg-[#0b1216] text-white",
    title: "text-white",
    description: "text-white/62",
    breadcrumb: "text-white/55",
    mediaFrame: "border-[#9fd8e8]/16 bg-white/[0.05]",
    mediaCaption: "bg-black/55",
    cta: "bg-[#9fd8e8] text-[#0b1216] hover:bg-gold hover:text-[#241a0c]",
    backdrop: "aurora-steel",
  },
  dusk: {
    section: "relative overflow-hidden bg-[#140a1e] text-white",
    title: "text-white",
    description: "text-white/62",
    breadcrumb: "text-white/55",
    mediaFrame: "border-[#ef9b66]/18 bg-white/[0.05]",
    mediaCaption: "bg-black/55",
    cta: "bg-[#ef9b66] text-[#22101c] hover:bg-gold hover:text-[#241a0c]",
    backdrop: "aurora-dusk",
  },
};

export function PageHero({
  eyebrow,
  title,
  accentWords = [],
  description,
  image,
  video,
  breadcrumb,
  cta,
  theme = "ivory",
}: {
  eyebrow: string;
  title: string;
  accentWords?: string[];
  description?: string;
  image?: string;
  video?: string;
  breadcrumb?: { label: string; href: string }[];
  cta?: { label: string; href: string };
  theme?: PageHeroTheme;
}) {
  const t = THEME_STYLES[theme] ?? THEME_STYLES.ivory;

  return (
    <section className={t.section}>
      {/* ── Identity backdrop ── */}
      {t.backdrop === "aurora-ink" && (
        <>
          <AuroraCanvas variant="ink" speed={0.7} className="opacity-90" />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-gold" && (
        <>
          <div className="pointer-events-none absolute inset-0 opacity-30">
            <AuroraCanvas variant="gold" speed={0.5} />
          </div>
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "embers" && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(ellipse 50% 40% at 82% 10%, rgba(242,183,5,0.10), transparent 62%)" }}
            aria-hidden
          />
          <EmberField density={0.55} className="opacity-70" />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "treeline" && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(ellipse 60% 50% at 20% 15%, rgba(16,42,35,0.10), transparent 60%)" }}
            aria-hidden
          />
          {/* minimal pine treeline along the base */}
          <svg
            aria-hidden
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-[#102a23]/[0.07] dark:text-white/[0.04]"
            fill="currentColor"
          >
            <path d="M0,120 L0,84 L28,84 L40,52 L52,84 L78,84 L92,38 L106,84 L134,84 L148,60 L162,84 L196,84 L210,44 L224,84 L262,84 L276,58 L290,84 L330,84 L344,36 L358,84 L398,84 L412,62 L426,84 L468,84 L482,40 L496,84 L540,84 L554,56 L568,84 L612,84 L626,32 L640,84 L686,84 L700,60 L714,84 L758,84 L772,44 L786,84 L832,84 L846,58 L860,84 L906,84 L920,38 L934,84 L982,84 L996,62 L1010,84 L1058,84 L1072,48 L1086,84 L1132,84 L1146,60 L1160,84 L1200,84 L1200,120 Z" />
          </svg>
        </>
      )}

      {/* ── New-silk identity backdrops: one colorway per page family ── */}
      {t.backdrop === "aurora-jade" && (
        <>
          <AuroraCanvas variant="jade" speed={0.72} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-bordeaux" && (
        <>
          <AuroraCanvas variant="bordeaux" speed={0.72} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-rose" && (
        <>
          <AuroraCanvas variant="rose" speed={0.72} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-lagoon" && (
        <>
          <AuroraCanvas variant="lagoon" speed={0.72} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-orchid" && (
        <>
          <AuroraCanvas variant="orchid" speed={0.72} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-steel" && (
        <>
          <AuroraCanvas variant="steel" speed={0.72} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-dusk" && (
        <>
          <AuroraCanvas variant="dusk" speed={0.72} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}
      {t.backdrop === "aurora-cream" && (
        <>
          <AuroraCanvas variant="cream" speed={0.6} />
          <div className="ph-grain-soft pointer-events-none absolute inset-0" aria-hidden />
        </>
      )}

      <div className="container-editorial relative grid gap-10 pb-14 pt-16 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:pb-20 lg:pt-24">
        <div>
          {breadcrumb && (
            <nav aria-label="Breadcrumb" className={`mb-6 flex items-center gap-2 font-mono-label text-[10px] ${t.breadcrumb}`}>
              <Link href="/" className="transition-colors hover:text-gold">
                Home
              </Link>
              {breadcrumb.map((c) => (
                <span key={c.label} className="flex items-center gap-2">
                  <span className="text-gold">/</span>
                  <Link href={c.href} className="transition-colors hover:text-gold">
                    {c.label}
                  </Link>
                </span>
              ))}
            </nav>
          )}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono-label flex items-center gap-2.5 text-gold"
          >
            <span className="inline-block h-px w-8 bg-gold" />
            {eyebrow}
          </motion.p>
          <h1 className="display-hero mt-5 text-[clamp(38px,6vw,68px)]">
            <WordsReveal text={title} accentWords={accentWords} accentClassName="font-serif-italic text-gold-gradient" />
          </h1>
          {description && (
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-6 max-w-xl text-[16.5px] leading-relaxed ${t.description}`}
            >
              {description}
            </motion.p>
          )}
          {cta && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8"
            >
              <Link
                href={cta.href}
                className={`group inline-flex h-12 items-center gap-2 rounded-full px-7 text-[14px] font-semibold transition-all duration-300 ${t.cta}`}
              >
                {cta.label}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className={`card-media relative aspect-[4/3] border shadow-[0_30px_80px_rgba(0,0,0,0.18)] ${t.mediaFrame}`}
        >
          {video ? (
            <video src={video} autoPlay muted loop playsInline className="h-full w-full object-cover" aria-hidden />
          ) : image ? (
            <Image src={image} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" priority />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
          <div className={`absolute bottom-4 left-4 rounded-full px-4 py-2 backdrop-blur-md ${t.mediaCaption}`}>
            <span className="font-mono-label text-[9px] text-white">Pine Hills INAHS · Abbottabad</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
