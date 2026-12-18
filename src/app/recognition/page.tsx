import type { Metadata } from "next";
import { ArrowUpRight, Building2, CalendarCheck, Landmark, ShieldCheck, Stethoscope, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { d1Query } from "@/lib/d1";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/site/reveal";
import { CrestSealBand } from "@/components/site/crest-seal-band";
import { PageHero } from "@/components/site/page-hero";
import { SectionHead } from "@/components/site/section-head";
import { CLINICAL_PARTNERS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Recognition & Affiliations",
  description:
    "Pine Hills INAHS official recognition: affiliated with Khyber Medical University (KMU); recognized under PN&MC, HERA KP, AHPC and HEC frameworks; clinical training at Ayub Medical Complex, DHQ Abbottabad and IDC.",
  alternates: { canonical: "/recognition" },
};

export const dynamic = "force-dynamic";

type RecognitionRow = {
  id: string;
  shortName: string;
  name: string;
  category: string;
  relationshipType: string;
  description: string;
  detail: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  verifiedAt: string | null;
  sortOrder: number;
  isPublished: number;
};

const CATEGORY_META: Record<string, { label: string; icon: React.ElementType; blurb: string }> = {
  DEGREE_AFFILIATION: {
    label: "Degree-Affiliating University",
    icon: Landmark,
    blurb: "The university that conducts examinations and awards the degrees our graduates carry.",
  },
  REGULATORY: {
    label: "Regulatory & Professional Recognition",
    icon: ShieldCheck,
    blurb: "The councils and authorities whose frameworks govern our programmes and graduate registration.",
  },
  CLINICAL: {
    label: "Clinical Education",
    icon: Stethoscope,
    blurb: "Hospitals where knowledge becomes practice. Supervised rotations in live healthcare settings.",
  },
  COMMUNITY: {
    label: "Welfare",
    icon: Users,
    blurb: "Partners who help us extend learning and service beyond the campus walls.",
  },
};

const CATEGORY_ORDER = ["DEGREE_AFFILIATION", "REGULATORY", "CLINICAL", "COMMUNITY"];

/* Signature easing curve — reused across hover transitions for a unified feel */
const EASE = "duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

function relationshipTone(category: string): string {
  switch (category) {
    case "DEGREE_AFFILIATION":
      return "border-gold/40 bg-gold/10 text-foreground";
    case "REGULATORY":
      return "border-border bg-muted text-foreground";
    case "CLINICAL":
      return "border-pine/25 bg-pine/5 text-foreground dark:bg-pine/20";
    default:
      return "border-border bg-parchment text-foreground dark:bg-card";
  }
}

/* ------------------------------------------------------------------ */
/* Inline SVG section backgrounds — static, aria-hidden, opacity 0.04–0.08.
   Server-component-safe: no Framer Motion hooks here, just tiled SVG. */
/* ------------------------------------------------------------------ */

/** Section 2 — interconnected trust chain (horizontal golden links). */
function TrustChainBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.15] dark:opacity-[0.07]">
      <svg className="h-full w-full text-gold" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rec-trust-chain" width="140" height="56" patternUnits="userSpaceOnUse">
            <ellipse cx="35" cy="28" rx="26" ry="13" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <ellipse cx="35" cy="28" rx="18" ry="7" fill="none" stroke="currentColor" strokeWidth="1" />
            <ellipse cx="70" cy="28" rx="13" ry="22" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <ellipse cx="70" cy="28" rx="7" ry="15" fill="none" stroke="currentColor" strokeWidth="1" />
            <ellipse cx="105" cy="28" rx="26" ry="13" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <ellipse cx="105" cy="28" rx="18" ry="7" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rec-trust-chain)" />
      </svg>
    </div>
  );
}

/** Group 1 — golden seal: concentric circles + radial gold lines (notary seal). */
function GoldenSealBg() {
  const spokes = Array.from({ length: 16 }).map((_, i) => {
    const angle = (i * Math.PI * 2) / 16;
    return {
      x1: 100 + Math.cos(angle) * 32,
      y1: 100 + Math.sin(angle) * 32,
      x2: 100 + Math.cos(angle) * 80,
      y2: 100 + Math.sin(angle) * 80,
      key: i,
    };
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.15] dark:opacity-[0.08]">
      <svg className="h-full w-full text-gold" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rec-golden-seal" width="200" height="200" patternUnits="userSpaceOnUse">
            <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle cx="100" cy="100" r="48" fill="none" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="100" cy="100" r="32" fill="none" stroke="currentColor" strokeWidth="0.6" />
            <circle cx="100" cy="100" r="6" fill="currentColor" />
            {spokes.map((s) => (
              <line key={s.key} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="currentColor" strokeWidth="0.6" />
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rec-golden-seal)" />
      </svg>
    </div>
  );
}

/** Group 2 — regulatory mesh: orthogonal grid lines with gold node intersections. */
function RegulatoryMeshBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.15] dark:opacity-[0.07]">
      <svg className="h-full w-full text-gold" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rec-reg-mesh" width="80" height="80" patternUnits="userSpaceOnUse">
            <line x1="0" y1="40" x2="80" y2="40" stroke="currentColor" strokeWidth="0.8" />
            <line x1="40" y1="0" x2="40" y2="80" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="40" cy="40" r="4" fill="currentColor" />
            <circle cx="0" cy="0" r="4" fill="currentColor" />
            <circle cx="80" cy="0" r="4" fill="currentColor" />
            <circle cx="0" cy="80" r="4" fill="currentColor" />
            <circle cx="80" cy="80" r="4" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rec-reg-mesh)" />
      </svg>
    </div>
  );
}

/** Group 3 — hospital cross pattern: medical plus shapes + connecting gold lines. */
function HospitalCrossBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.14] dark:opacity-[0.08]">
      <svg className="h-full w-full text-gold" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rec-hosp-cross" width="160" height="160" patternUnits="userSpaceOnUse">
            <path
              d="M 80 56 L 104 56 L 104 80 L 128 80 L 128 104 L 104 104 L 104 128 L 80 128 L 80 104 L 56 104 L 56 80 L 80 80 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <line x1="0" y1="0" x2="56" y2="56" stroke="currentColor" strokeWidth="0.5" />
            <line x1="160" y1="0" x2="104" y2="56" stroke="currentColor" strokeWidth="0.5" />
            <line x1="0" y1="160" x2="56" y2="104" stroke="currentColor" strokeWidth="0.5" />
            <line x1="160" y1="160" x2="104" y2="104" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rec-hosp-cross)" />
      </svg>
    </div>
  );
}

/** Group 4 — interlocking community rings: welfare / partnership network. */
function CommunityRingsBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.15] dark:opacity-[0.07]">
      <svg className="h-full w-full text-gold" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rec-comm-rings" width="120" height="120" patternUnits="userSpaceOnUse">
            <circle cx="30" cy="60" r="25" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="30" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="0.6" />
            <circle cx="90" cy="60" r="25" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="90" cy="60" r="15" fill="none" stroke="currentColor" strokeWidth="0.6" />
            <circle cx="60" cy="20" r="20" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle cx="60" cy="100" r="20" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rec-comm-rings)" />
      </svg>
    </div>
  );
}

/** Section 4 — medical waveform (ECG / heartbeat line in gold). */
function MedicalWaveformBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.14] dark:opacity-[0.08]">
      <svg className="h-full w-full text-gold" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rec-ecg" width="240" height="80" patternUnits="userSpaceOnUse">
            <path
              d="M 0 40 L 40 40 L 50 40 L 55 18 L 60 62 L 65 28 L 70 40 L 120 40 L 130 40 L 135 16 L 140 64 L 145 24 L 150 40 L 240 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rec-ecg)" />
      </svg>
    </div>
  );
}

/** Section 5 — repeating shield emblem outlines in gold. */
function ShieldEmblemBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.14] dark:opacity-[0.08]">
      <svg className="h-full w-full text-gold" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rec-shield" width="140" height="160" patternUnits="userSpaceOnUse">
            <path
              d="M 70 20 L 120 38 L 120 88 Q 120 116 70 138 Q 20 116 20 88 L 20 38 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M 70 38 L 104 50 L 104 88 Q 104 108 70 122 Q 36 108 36 88 L 36 50 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rec-shield)" />
      </svg>
    </div>
  );
}

function getGroupBackground(category: string) {
  switch (category) {
    case "DEGREE_AFFILIATION":
      return <GoldenSealBg />;
    case "REGULATORY":
      return <RegulatoryMeshBg />;
    case "CLINICAL":
      return <HospitalCrossBg />;
    default:
      return <CommunityRingsBg />;
  }
}

export default async function RecognitionPage() {
  /* CMS-driven with static fallback - admin can unpublish any relationship */
  let rows: RecognitionRow[];
  try {
    rows = await d1Query<RecognitionRow>(
      `SELECT id, shortName, name, category, relationshipType, description,
              detail, websiteUrl, logoUrl, verifiedAt, sortOrder, isPublished
         FROM Recognition
         WHERE isPublished = 1
         ORDER BY sortOrder ASC`,
    );
  } catch {
    rows = [];
  }

  const grouped = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    items: rows.filter((r) => r.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <PageHero
        theme="gold"
        eyebrow="Institutional Trust"
        title="Recognition & Affiliations"
        accentWords={["Affiliations"]}
        description="Every Pine Hills credential rests on official relationships: the university that awards our degrees, the councils that regulate our professions, and the hospitals that train our students. We name each relationship precisely, and only where it officially exists."
        image="/real-assets/campus-inhas.jpg"
        breadcrumb={[{ label: "Institution", href: "/about" }, { label: "Recognition & Affiliations", href: "/recognition" }]}
      />

      {/* Section 2 — category navigation pills with interconnected trust chain background */}
      <section className="relative overflow-hidden border-b border-amber-500/10 bg-[#061B13]">
        <TrustChainBg />
        <div className="container-editorial relative flex flex-wrap gap-2.5 py-7">
          {grouped.map((g) => {
            const meta = CATEGORY_META[g.category];
            const Icon = meta?.icon ?? Building2;
            return (
              <a
                key={g.category}
                href={`#${g.category.toLowerCase()}`}
                className={`group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/90 px-5 text-[13px] font-semibold text-foreground backdrop-blur-md transition-all hover:border-gold hover:shadow-[0_8px_24px_rgba(212,175,55,0.18)] dark:border-amber-500/20 dark:bg-slate-900/80 dark:hover:border-gold ${EASE}`}
              >
                <Icon className={`h-4 w-4 text-gold transition-transform ${EASE} group-hover:scale-110`} />
                {meta?.label ?? g.category}
                <span className="font-mono-label text-[9px] text-muted-foreground">{g.items.length}</span>
              </a>
            );
          })}
        </div>
      </section>

      {/* Section 3 — recognition card groups, each with its own signature SVG backdrop */}
      {grouped.map((group, gi) => {
        const meta = CATEGORY_META[group.category];
        const Icon = meta?.icon ?? Building2;
        return (
          <section
            key={group.category}
            id={group.category.toLowerCase()}
            className="relative scroll-mt-28 overflow-hidden bg-[#061B13]"
          >
            {getGroupBackground(group.category)}
            <div className="container-editorial relative py-16 lg:py-20">
              <SectionHead
                eyebrow={`0${gi + 1} · Recognition category`}
                title={meta?.label ?? group.category}
                accentWords={[]}
                body={meta?.blurb}
                dark
              />

              <StaggerGroup className="mt-10 grid gap-5 lg:grid-cols-2">
                {group.items.map((r) => (
                  <StaggerItem key={r.id} className="h-full">
                    <article
                      id={r.shortName.toLowerCase().replace(/[^a-z0-9]/g, "")}
                      className={`group flex h-full scroll-mt-32 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 backdrop-blur-md transition-all hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(212,175,55,0.15)] dark:border-amber-500/20 dark:bg-slate-900/80 ${EASE}`}
                    >
                      <div className="flex items-start gap-5 p-6 sm:p-7">
                        {r.logoUrl ? (
                          <span
                            className={`grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white/95 p-2 shadow-md transition-transform group-hover:scale-105 ${EASE}`}
                          >
                            <Image src={r.logoUrl} alt={`${r.name} logo`} width={56} height={56} className="object-contain" />
                          </span>
                        ) : (
                          <span
                            className={`display-tight grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-pine text-lg text-gold transition-transform group-hover:scale-105 ${EASE}`}
                          >
                            {r.shortName.slice(0, 3)}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <span
                            className={`inline-block rounded-full border px-3 py-1 font-mono-label text-[8.5px] uppercase tracking-[0.12em] ${relationshipTone(
                              r.category,
                            )}`}
                          >
                            {r.relationshipType}
                          </span>
                          <h3 className="mt-2.5 text-[18px] font-bold leading-snug text-foreground">{r.name}</h3>
                          <p className="font-mono-label mt-1 text-[9px] text-gold">{r.shortName}</p>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col px-6 pb-6 sm:px-7 sm:pb-7">
                        <p className="text-[13.5px] leading-relaxed text-muted-foreground">{r.description}</p>
                        {r.detail ? (
                          <p className="mt-3 flex-1 border-l-2 border-gold/50 pl-4 text-[12.5px] leading-relaxed text-muted-foreground/90">
                            {r.detail}
                          </p>
                        ) : (
                          <div className="flex-1" />
                        )}

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                          <span className="inline-flex items-center gap-1.5 font-mono-label text-[9px] text-muted-foreground">
                            <CalendarCheck className="h-3.5 w-3.5 text-gold" />
                            {r.verifiedAt
                              ? `Relationship verified ${new Date(r.verifiedAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`
                              : "Verification on record with the Registrar Office"}
                          </span>
                          {r.websiteUrl && (
                            <a
                              href={r.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`group/link inline-flex min-h-9 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 text-[12px] font-semibold text-amber-600 transition-all hover:border-gold hover:bg-gold hover:text-ink hover:shadow-[0_6px_18px_rgba(212,175,55,0.25)] dark:text-amber-300 dark:hover:text-ink ${EASE}`}
                            >
                              Visit Portal
                              <ArrowUpRight
                                className={`h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 ${EASE}`}
                              />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </section>
        );
      })}

      {/* Section 4 — clinical partner photo strip with ECG / medical waveform background */}
      <Reveal>
        <section className="relative overflow-hidden bg-[#061B13]">
          <MedicalWaveformBg />
          <div className="container-editorial relative grid gap-4 py-16 sm:grid-cols-3">
            {[
              { src: "/real-assets/event-1.webp", label: "Ayub Teaching Hospital: student cohort" },
              { src: "/real-assets/event-3.webp", label: "Ward rotation: supervised patient care" },
              { src: "/real-assets/event-5.webp", label: "Anesthesia technology students: AMC" },
            ].map((img) => (
              <figure
                key={img.src}
                className={`card-media group relative aspect-[4/5] overflow-hidden rounded-[22px] border border-border transition-all hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(212,175,55,0.15)] sm:aspect-[3/4] ${EASE}`}
              >
                <Image
                  src={img.src}
                  alt={img.label}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 font-mono-label text-[9px] text-white/90">
                  {img.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Section 5 — precision statement with shield emblem backdrop */}
      <section className="relative overflow-hidden bg-[#061B13]">
        <ShieldEmblemBg />
        <div className="container-editorial relative py-14">
          <div className="mx-auto max-w-3xl rounded-[22px] border border-amber-500/20 bg-slate-950/60 p-8 text-center backdrop-blur-xl">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-400/20 to-amber-600/10">
              <ShieldCheck className="h-7 w-7 text-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,0.4)]" />
            </div>
            <h2 className="mt-4 text-[19px] font-bold text-white">How we describe our relationships</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-white/70">
              <strong className="text-white">Affiliated with</strong> is used only for the degree-awarding university.{" "}
              <strong className="text-white">Recognized by</strong> is used only for regulatory and professional bodies.{" "}
              <strong className="text-white">Clinical training relationship</strong> describes hospital placements. No organization
              listed here endorses Pine Hills beyond its official relationship. Each entry is maintained by the office of the Registrar and
              can be verified through the linked official sources.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {CLINICAL_PARTNERS.slice(0, 3).map((h) => (
                <span
                  key={h.shortName}
                  className="rounded-full border border-amber-500/20 px-4 py-1.5 font-mono-label text-[9px] text-white/60"
                >
                  {h.shortName} · {h.relationshipType}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
      {/* Signature seal band — the recognition crest identity (logo 1: royal) */}
      <CrestSealBand
        crest="royal"
        silk="dusk"
        kicker="VERIFIED · OFFICIAL · TRANSPARENT"
        title={<>Credentials that{" "}<span>travel with you.</span></>}
        body="Khyber Medical University awards the degrees. PN&MC, HERA KP and AHPC regulate the professions. HEC recognizes the institute. Every claim on this page is verifiable through official sources."
        sealText="RECOGNIZED · ACCREDITED · PINE HILLS INAHS · "
        cta={{ label: "Verify affiliations", href: "#affiliations" }}
      />
    </>
  );
}