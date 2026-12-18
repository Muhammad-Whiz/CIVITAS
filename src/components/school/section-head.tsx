"use client";

import { cn } from "@/lib/utils";
import { SchoolReveal, SchoolWordsReveal } from "./reveal";

/**
 * Minimal section heading - Jost eyebrow + Playfair headline.
 * No gold gradient rule, no decorations - just clean typography.
 */
export function SchoolSectionHead({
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
        className,
      )}
    >
      <SchoolReveal>
        <p
          className="school-accent text-[11px] font-medium"
          style={{ color: dark ? "var(--school-gold)" : "var(--school-gold-deep)" }}
        >
          {eyebrow}
        </p>
      </SchoolReveal>
      <h2
        className={cn(
          "school-display mt-5 text-[clamp(28px,4vw,52px)]",
          dark ? "text-[var(--school-ivory)]" : "text-[var(--school-text)]",
        )}
      >
        <SchoolWordsReveal text={title} accentWords={accentWords} />
      </h2>
      {body && (
        <SchoolReveal delay={0.12}>
          <p
            className={cn(
              "mt-6 max-w-2xl text-[16px] leading-[1.7]",
              dark ? "text-[var(--school-ivory)]/55" : "text-[var(--school-muted)]",
            )}
          >
            {body}
          </p>
        </SchoolReveal>
      )}
    </div>
  );
}
