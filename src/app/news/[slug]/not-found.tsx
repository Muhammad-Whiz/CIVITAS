import Link from "next/link";
import { ArrowLeft, Newspaper } from "lucide-react";

/**
 * Article-specific 404 - shown when a visitor hits /news/<unknown-slug>.
 * Mirrors the root 404 / academics 404 editorial tone: pine band, gold accents,
 * a single primary CTA back to the news listing.
 */
export default function ArticleNotFound() {
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-pine text-white grain dark:bg-pine-deep">
      <div className="container-editorial relative py-24 text-center">
        <p className="font-mono-label text-[11px] text-gold">
          404 · Article not found
        </p>
        <h1 className="display-hero mx-auto mt-5 max-w-2xl text-[clamp(34px,5.6vw,60px)]">
          That story isn&apos;t in our archive.
        </h1>
        <p className="mx-auto mt-5 max-w-md text-[15.5px] leading-relaxed text-white/65">
          The article you&apos;re looking for has been archived, retitled, or
          never existed. Head back to the newsroom to browse the latest
          ceremonies, clinical updates and editorials from Pine Hills INAHS.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/news"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 text-[15px] font-semibold text-ink transition-transform duration-300 hover:scale-[1.04]"
          >
            <ArrowLeft className="h-4.5 w-4.5 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to newsroom
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-7 text-[15px] font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-ink"
          >
            <Newspaper className="h-4.5 w-4.5" />
            Pine Hills home
          </Link>
        </div>
      </div>
    </section>
  );
}
