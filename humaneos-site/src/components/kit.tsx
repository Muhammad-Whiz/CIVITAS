import Link from "next/link";

/* Small shared presentational pieces (server-safe). */

export function PageHero({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede: string;
}) {
  return (
    <header className="dots text-ivory bg-ink">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 pt-24 pb-20 sm:pt-32 sm:pb-24">
        <p className="rise eyebrow">{eyebrow}</p>
        <h1 className="rise rise-1 mt-6 max-w-5xl font-sans text-4xl font-extrabold leading-[1.02] tracking-[-0.02em] sm:text-6xl">
          {title}
        </h1>
        <p className="rise rise-2 mt-6 max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">{lede}</p>
        <div className="rise rise-3 mt-8 flex flex-wrap gap-3">
          <span className="chip chip-rd">Research &amp; Development</span>
          <span className="chip chip-soon">Coming soon</span>
        </div>
      </div>
    </header>
  );
}

export function SectionHead({ n, title, sub }: { n: string; title: string; sub?: string }) {
  return (
    <div className="border-t hairline pt-8">
      <p className="eyebrow">
        {n} <span className="text-mute mx-1">·</span> <span className="text-ink/60">{sub}</span>
      </p>
      <h2 className="mt-4 font-sans text-2xl font-extrabold tracking-[-0.01em] sm:text-4xl">{title}</h2>
    </div>
  );
}

export function PlannedCard({
  title,
  children,
  tag,
}: {
  title: string;
  children: React.ReactNode;
  tag?: string;
}) {
  return (
    <div className="group relative border hairline bg-white/60 p-6 transition-colors hover:border-brass">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-sans text-[15px] font-extrabold uppercase tracking-[0.06em]">{title}</h3>
        {tag ? <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.2em] text-mute">{tag}</span> : null}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink/70">{children}</p>
    </div>
  );
}

/* The honest status line — carried on every public page via the
   (public) layout. Never removed, never restated optimistically. */
export function StatusStrip() {
  return (
    <aside
      aria-label="Project status"
      className="border-t hairline bg-ivory-2"
    >
      <p className="mx-auto max-w-[88rem] px-5 sm:px-8 py-4 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mute">
        Humanity OS — Research &amp; Development · Coming soon · Building a unified, field-first
        humanitarian operating system.
      </p>
    </aside>
  );
}

export function Cta({ label, href, external }: { label: string; href: string; external?: boolean }) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className="sweep font-mono text-[11px] uppercase tracking-[0.18em] text-ink">
        {label} <span aria-hidden="true">↗</span>
      </a>
    );
  }
  return (
    <Link href={href} className="sweep font-mono text-[11px] uppercase tracking-[0.18em] text-ink">
      {label} <span aria-hidden="true">→</span>
    </Link>
  );
}
