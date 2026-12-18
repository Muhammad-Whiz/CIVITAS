import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock,
  User,
} from "lucide-react";

import { ArticleShare } from "@/components/site/article-share";
import { CtaBand } from "@/components/site/cta-band";
import { Reveal } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";
import { NEWS } from "@/lib/content";

/**
 * Per-article editorial body.
 *
 * The `excerpt` in `content.ts` is a short 1-2 sentence summary used on the
 * news listing cards. On the dedicated article route we expand it into a
 * short editorial - three to four paragraphs that place the moment in the
 * context of Pine Hills INAHS (founded 2021, KMU-affiliated, Abbottabad),
 * the relevant program or clinical partner, and the broader healthcare
 * education landscape.
 *
 * Slugs not listed here fall back to a single paragraph using the excerpt.
 */
const ARTICLE_BODY: Record<string, string[]> = {
  "capping-ceremony-nightingale-pledge": [
    "White caps, lit lamps and trembling hands raised in oath - the junior nurses of Pine Hills Institute of Nursing & Allied Health Sciences took the Nightingale Pledge before faculty, families and clinical partners, formally beginning their life of service.",
    "Held in the Pine Hills INAHS auditorium on the Abbottabad campus, the capping ceremony marks the transition from foundational coursework to clinical practice. Families travelled from across the Hazara region to watch their daughters and sons receive the white cap - the symbol of the nursing profession - and recite the oath first composed in Detroit in 1893 and adopted by nursing schools worldwide.",
    "The Nightingale Pledge commits the student to loyalty, confidentiality and a lifelong standard of conduct toward patients and colleagues. For Pine Hills graduates, that commitment is lived out almost immediately: junior nurses rotate through Ayub Medical Complex, DHQ Hospital and the Islamabad Dental Hospital under clinical preceptors who were once capped in the same hall.",
    "Pine Hills INAHS remains one of the few KMU-affiliated colleges in Khyber Pakhtunkhwa that conducts the capping ceremony publicly, inviting partner hospital faculty and alumni to greet each cohort as it crosses the threshold from classroom to ward.",
  ],
  "clinical-orientation-ayub-teaching-hospital": [
    "New allied health cohorts walked the corridors of Ayub Teaching Hospital MTI - radiology, operating theatres, emergency and wards. They were guided by clinical preceptors ahead of their first rotations, formally beginning their hospital-based training.",
    "Ayub Teaching Hospital is the flagship clinical partner of Pine Hills INAHS and one of the largest tertiary care facilities in the Hazara division. As an MTI (Medical Teaching Institution), it hosts structured rotations for students of BS Radiology, BS Anesthesia, BS Surgical Technology and B-Pharmacy - the four allied health programs run by the college in affiliation with Khyber Medical University.",
    "Orientation week introduces each cohort to hospital etiquette, infection-control protocols, radiation safety, sterile field discipline and the chain of reporting on a ward. Preceptors from the hospital’s senior nursing and consultant faculty lead small-group walkthroughs, so students arrive on their first rotation already familiar with the geography of the building and the rhythm of a shift.",
    "For Pine Hills students, this means real patient contact from the second semester onward - a deliberate contrast with programs that delay clinical exposure until the final year. Graduates leave with hundreds of supervised hours across modalities, and a network of mentors they can return to throughout their careers.",
  ],
  "the-role-of-modern-technology-in-healthcare-education": [
    "Healthcare education has changed dramatically over the last two decades. Simulation labs, digital classrooms, and e-learning are redefining how nurses and allied health professionals are trained at Pine Hills Institute of Nursing & Allied Health Sciences.",
    "Simulation-based learning sits at the centre of this transformation. In Pine Hills INAHS skill labs, students rehearse intravenous cannulation, catheterisation, basic life support and obstetric manoeuvres on high-fidelity manikins before they ever touch a patient. Mistakes are corrected in a low-stakes environment, and a single scenario can be repeated until the muscle memory is automatic - a privilege no teaching hospital can offer on a living ward.",
    "The digital layer extends well beyond the lab. Every Pine Hills classroom is equipped for blended delivery, and students retain access to KMU’s e-library of journals, drug formularies and clinical guidelines throughout their studies. Recorded lectures and asynchronous modules mean a student on clinical rotation in Ayub Medical Complex can revise a topic from the hostel at midnight, on any device.",
    "Looking forward, the goal is not technology for its own sake - it is to graduate professionals who can think critically under pressure, who can read a guideline rather than memorise it, and who treat the patient in front of them with both evidence and compassion. That balance is the design principle behind every lab, library and digital resource at Pine Hills INAHS.",
  ],
  "growing-scope-of-nursing": [
    "Healthcare is the backbone of every nation, and within it, nursing stands as one of the most respected and in-demand professions, at home and across the globe.",
    "In Pakistan the demand is structural. A youthful, rapidly urbanising population, an expanding network of tertiary hospitals, and the steady expansion of primary-care coverage under the Sehat Sahulat Programme have created a measurable shortfall of registered nurses. International mobility compounds the pressure: Pakistani-trained nurses are increasingly sought by employers in the Gulf, the United Kingdom and Canada, where credentialing pathways now recognise KMU-affiliated qualifications.",
    "Pine Hills INAHS meets this demand across four nursing pathways - the four-year BS Nursing (Generic) program, the two-year Post RN BSN for registered nurses seeking a degree, the Certified Nursing Assistant (CNA) diploma, and the Lady Health Visitor (LHV) diploma. Each pathway is KMU-affiliated or PN&MC-recognised, and each is sequenced to let students progress from diploma to degree without losing credit or time.",
    "For the student choosing nursing today, the calculus is straightforward: the work is hard, the responsibility is real, and the profession is one of the few that promises both meaningful service and durable employment - at home and abroad - for decades after graduation. Pine Hills exists, in large part, to make that path available to the next cohort of nurses in Khyber Pakhtunkhwa.",
  ],
};

/** Estimate reading time at 200 wpm from the rendered body. */
function readingTime(paragraphs: string[]): number {
  const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function formatDate(d: string): string {
  return format(new Date(d), "MMMM d, yyyy");
}

/** Pre-render every news article slug at build time. */
export async function generateStaticParams() {
  return NEWS.map((n) => ({ slug: n.slug }));
}

/** Per-article SEO metadata. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = NEWS.find((n) => n.slug === slug);
  if (!article) {
    return {
      title: "Article not found",
      description:
        "The article you are looking for has been removed or never existed on the Pine Hills INAHS news page.",
    };
  }

  const description = article.excerpt;
  const url = `/news/${article.slug}`;

  return {
    title: article.title,
    description,
    openGraph: {
      title: `${article.title} · Pine Hills INAHS`,
      description,
      url,
      type: "article",
      publishedTime: article.date,
      authors: ["Pine Hills Editorial"],
      images: [
        {
          url: article.image,
          width: 1600,
          height: 900,
          alt: article.title,
        },
      ],
      tags: [article.category, "Pine Hills INAHS", "Healthcare Education"],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: [article.image],
    },
    alternates: {
      canonical: url,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = NEWS.find((n) => n.slug === slug);
  if (!article) notFound();

  const body = ARTICLE_BODY[article.slug] ?? [article.excerpt];
  const readTime = readingTime([article.excerpt, ...body]);
  const related = NEWS.filter((n) => n.slug !== article.slug).slice(0, 3);
  const shareUrl = `https://pinehills.edu.pk/news/${article.slug}`;

  return (
    <>
      {/* Back-link rail - sticky-feel, immediately above the hero */}
      <div className="border-b border-border bg-background">
        <div className="container-editorial py-4">
          <Link
            href="/news"
            className="group inline-flex min-h-9 items-center gap-2 text-[13px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 text-gold transition-transform duration-300 group-hover:-translate-x-1" />
            All News
          </Link>
        </div>
      </div>

      {/* HERO - full-width article image with dual-tone gradient mask */}
      <section className="relative">
        <div className="relative h-[62vh] min-h-[480px] w-full overflow-hidden bg-[#061B13]">
          <Image
            src={article.image}
            alt={article.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          {/* Dual-tone gradient mask */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />
          {/* Subtle obsidian-emerald tint so flat images sit on the Gucci base */}
          <div
            className="absolute inset-0 bg-[#061B13]/30 mix-blend-multiply"
            aria-hidden
          />

          {/* Title block pinned to the bottom of the hero */}
          <div className="container-editorial absolute inset-x-0 bottom-0 pb-10 sm:pb-12 lg:pb-16">
            <Reveal>
              <div className="max-w-3xl">
                <span className="inline-block rounded-full bg-amber-500 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-950">
                  {article.category}
                </span>
                <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl lg:text-[44px] lg:leading-[1.08]">
                  {article.title}
                </h1>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-[13px] text-white/80">
                  <span className="inline-flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-500 text-[11px] font-bold text-slate-950">
                      PH
                    </span>
                    <span className="font-semibold text-white/90">
                      Pine Hills Editorial
                    </span>
                  </span>
                  <span
                    className="hidden h-4 w-px bg-white/20 sm:block"
                    aria-hidden
                  />
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-amber-400" />
                    {formatDate(article.date)}
                  </span>
                  <span
                    className="hidden h-4 w-px bg-white/20 sm:block"
                    aria-hidden
                  />
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-400" />
                    {readTime} min read
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ARTICLE BODY */}
      <section className="bg-background">
        <div className="container-editorial py-14 lg:py-20">
          <div className="mx-auto max-w-3xl">
            {/* Top share row */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
              <p className="font-mono-label flex items-center gap-2 text-[10px] text-muted-foreground">
                <User className="h-3.5 w-3.5 text-gold" />
                Pine Hills Editorial · Abbottabad
              </p>
              <ArticleShare title={article.title} url={shareUrl} />
            </div>

            {/* Editorial body - drop-cap lead, generous line-height */}
            <article className="mt-10 space-y-6">
              {body.map((paragraph, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? "text-[18px] leading-[1.85] text-foreground first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[64px] first-letter:font-bold first-letter:leading-[0.85] first-letter:text-gold sm:text-[19px]"
                      : "text-[17px] leading-[1.85] text-foreground/85 sm:text-[18px]"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </article>

            {/* Original announcement */}
            <div className="mt-12 rounded-2xl border border-border bg-parchment p-5 dark:bg-card">
              <p className="font-mono-label text-[10px] text-gold">
                Original announcement
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                This story was first published on the Pine Hills INAHS official
                channels. Visit the original post for photographs and the full
                record.
              </p>
              <a
                href={article.url}
                target="_blank"
                rel="noreferrer"
                className="group mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-6 text-[13.5px] font-semibold text-background transition-colors hover:bg-gold hover:text-ink"
              >
                View original post
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            {/* Bottom share row + back link */}
            <div className="mt-10 flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
              <ArticleShare title={article.title} url={shareUrl} />
              <Link
                href="/news"
                className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-[13px] font-semibold text-foreground transition-all duration-300 hover:border-gold hover:bg-gold hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                Back to all news
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* RELATED */}
      <section className="bg-parchment dark:bg-card">
        <div className="container-editorial py-20 lg:py-24">
          <SectionHead
            eyebrow="Continue Reading"
            title="More from the Pine Hills newsroom."
            accentWords={["Pine", "Hills"]}
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((n, i) => (
              <Reveal key={n.slug} delay={i * 0.07}>
                <Link
                  href={`/news/${n.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-border bg-background transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_24px_60px_rgba(0,0,0,0.10)]"
                >
                  <div className="card-media relative aspect-[16/10]">
                    <Image
                      src={n.image}
                      alt={n.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-amber-500 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-slate-950">
                      {n.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 lg:p-6">
                    <p className="font-mono-label flex items-center gap-2 text-[9.5px] text-muted-foreground">
                      <CalendarDays className="h-3 w-3" />
                      {formatDate(n.date)}
                    </p>
                    <h3 className="mt-2.5 text-[17px] font-bold leading-snug text-foreground transition-colors group-hover:text-gold lg:text-[19px]">
                      {n.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                      {n.excerpt}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-foreground">
                      Read article
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
