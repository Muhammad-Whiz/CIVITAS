"use client";

import { cn } from "@/lib/utils";
import { Reveal, WordsReveal } from "./reveal";

/**
 * Royal Academic brand glyph — a miniature pine tree mark.
 * Sits before every section eyebrow so each section carries the
 * PineHills institutional identity.
 */
export function PineGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 24"
      className={cn("h-3.5 w-3 shrink-0 text-gold", className)}
      fill="currentColor"
      aria-hidden
      focusable="false"
    >
      {/* three canopy tiers + trunk */}
      <path d="M10 0 L15.4 8.6 H4.6 Z" />
      <path d="M10 4.6 L16.8 14.2 H3.2 Z" opacity="0.85" />
      <path d="M10 9.4 L18.4 20 H1.6 Z" opacity="0.7" />
      <rect x="8.9" y="20" width="2.2" height="4" rx="0.8" />
    </svg>
  );
}

/** Editorial section heading - mono eyebrow + display headline (Cohere cadence) */
export function SectionHead({
  eyebrow,
  title,
  accentWords = [],
  body,
  align = "left",
  dark = false,
  className,
}: {
  eyebrow: string;
  title: string;
  accentWords?: string[];
  body?: string;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl",
        className
      )}
    >
      <Reveal>
        <p className={cn("font-mono-label flex items-center gap-2.5 text-gold", align === "center" && "justify-center")}>
          {align === "left" && <span className="inline-block h-px w-8 bg-gold" />}
          <PineGlyph />
          {eyebrow}
        </p>
      </Reveal>
      <h2 className={cn("display-tight mt-4 text-[clamp(28px,4.2vw,48px)]", dark ? "text-white" : "text-foreground")}>
        <WordsReveal text={title} accentWords={accentWords} />
      </h2>
      {body && (
        <Reveal delay={0.15}>
          <p className={cn("mt-5 text-[16px] leading-relaxed", dark ? "text-white/60" : "text-muted-foreground")}>{body}</p>
        </Reveal>
      )}
    </div>
  );
}
