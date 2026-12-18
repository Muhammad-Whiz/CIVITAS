"use client";

/**
 * CIVITAS shared UI primitives — the intelligence-platform design system.
 * Charcoal/navy/gold identity; evidence-grade chips; honest empty states.
 */
import { useEffect, useState, type ReactNode } from "react";

export type Grade = "A" | "B" | "C" | "D" | "U";

const GRADE_STYLE: Record<Grade, string> = {
  A: "bg-[var(--cv-verified)]/12 text-[var(--cv-verified)] border-[var(--cv-verified)]/30",
  B: "bg-[var(--cv-verified)]/10 text-[var(--cv-verified)] border-[var(--cv-verified)]/25",
  C: "bg-[var(--cv-blue)]/10 text-[var(--cv-blue)] border-[var(--cv-blue)]/25",
  D: "bg-[var(--cv-pending)]/10 text-[var(--cv-pending)] border-[var(--cv-pending)]/30",
  U: "bg-[var(--cv-unknown)]/10 text-[var(--cv-unknown)] border-[var(--cv-unknown)]/25",
};

export function GradeChip({ grade, title }: { grade: Grade | string | null | undefined; title?: string }) {
  if (!grade) return <UnknownChip label="no grade" />;
  const g = String(grade).toUpperCase().charAt(0);
  const style = GRADE_STYLE[g as Grade] ?? GRADE_STYLE.U;
  return (
    <span
      title={title ?? `Evidence grade ${g}`}
      className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[3px] border px-1 font-data text-[9.5px] font-semibold tracking-wide ${style}`}
    >
      {g}
    </span>
  );
}

export function StatusChip({ tone, children }: { tone: "verified" | "pending" | "hazard" | "unknown" | "blue" | "gold"; children: ReactNode }) {
  const map: Record<string, string> = {
    verified: "bg-[var(--cv-verified)]/10 text-[var(--cv-verified)] border-[var(--cv-verified)]/25",
    pending: "bg-[var(--cv-pending)]/10 text-[var(--cv-pending)] border-[var(--cv-pending)]/30",
    hazard: "bg-[var(--cv-hazard)]/10 text-[var(--cv-hazard)] border-[var(--cv-hazard)]/25",
    unknown: "bg-[var(--cv-unknown)]/10 text-[var(--cv-unknown)] border-[var(--cv-unknown)]/25",
    blue: "bg-[var(--cv-blue)]/10 text-[var(--cv-blue)] border-[var(--cv-blue)]/25",
    gold: "bg-[var(--cv-gold)]/10 text-[var(--cv-gold)] border-[var(--cv-gold)]/30",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[10.5px] font-semibold tracking-wide ${map[tone]}`}>
      {children}
    </span>
  );
}

export function UnknownChip({ label = "unknown" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[3px] border border-dashed border-[var(--cv-unknown)]/40 px-1.5 py-[1px] font-data text-[9.5px] text-[var(--cv-unknown)]">
      {label}
    </span>
  );
}

export function Panel({ children, className = "", navy = false, role, ariaLabel, id }: { children: ReactNode; className?: string; navy?: boolean; role?: string; ariaLabel?: string; id?: string }) {
  return (
    <section
      role={role}
      aria-label={ariaLabel}
      id={id}
      className={`rounded-[10px] border ${navy ? "panel-navy" : "bg-[var(--cv-surface)] border-[var(--cv-line)]"} ${className}`}
      style={navy ? undefined : { boxShadow: "var(--cv-shadow)" }}
    >
      {children}
    </section>
  );
}

export function SectionTitle({ kicker, title, right }: { kicker?: string; title: string; right?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div>
        {kicker && (
          <div className="mb-1 flex items-center gap-2">
            <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" />
            <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold)]">{kicker}</span>
          </div>
        )}
        <h2 className="text-[17px] font-bold leading-tight tracking-tight text-[var(--cv-ink)]">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function Stat({ label, value, unit, sub, tone = "ink" }: { label: string; value: string | number | null | undefined; unit?: string; sub?: ReactNode; tone?: "ink" | "gold" | "blue" | "verified" | "hazard" | "unknown" }) {
  const colorMap: Record<string, string> = {
    ink: "text-[var(--cv-ink)]",
    gold: "text-[var(--cv-gold)]",
    blue: "text-[var(--cv-blue)]",
    verified: "text-[var(--cv-verified)]",
    hazard: "text-[var(--cv-hazard)]",
    unknown: "text-[var(--cv-unknown)]",
  };
  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-3 py-2.5">
      <div className="mb-1 font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">{label}</div>
      <div className={`text-[19px] font-bold leading-none tracking-tight ${colorMap[tone]}`}>
        {value === null || value === undefined || value === "" ? <span className="text-[var(--cv-unknown)]">unknown</span> : value}
        {unit && value !== null && value !== undefined && value !== "" ? <span className="ml-1 text-[11px] font-semibold text-[var(--cv-ink-soft)]">{unit}</span> : null}
      </div>
      {sub && <div className="mt-1.5 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{sub}</div>}
    </div>
  );
}

export function CoverageBar({ label, pct, note }: { label: string; pct: number | null; note?: string }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[11.5px] font-medium text-[var(--cv-ink)]">{label}</span>
        <span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{pct === null ? "no declared inventory" : `${Math.round(pct)}%`}</span>
      </div>
      <div className="h-[5px] overflow-hidden rounded-full bg-[var(--cv-surface-2)]">
        <div
          className="h-full rounded-full transition-all"
          style={{
            width: pct === null ? "0%" : `${Math.max(3, Math.min(100, pct))}%`,
            background: pct === null ? "var(--cv-unknown)" : pct >= 70 ? "var(--cv-verified)" : pct >= 40 ? "var(--cv-blue)" : pct >= 20 ? "var(--cv-pending)" : "var(--cv-hazard)",
          }}
        />
      </div>
      {note && <div className="mt-1 text-[9.5px] text-[var(--cv-ink-soft)]">{note}</div>}
    </div>
  );
}

export function SourceNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 border-l-2 border-[var(--cv-gold)]/50 pl-2 text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
      <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">source&nbsp;</span>
      {children}
    </p>
  );
}

export function HonestEmpty({ what, why, how }: { what: string; why?: string; how?: string }) {
  return (
    <div className="rounded-[8px] border border-dashed border-[var(--cv-unknown)]/40 bg-[var(--cv-surface-2)]/40 px-4 py-3">
      <div className="font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-unknown)]">no verified data — unknown</div>
      <p className="mt-1 text-[12px] text-[var(--cv-ink-soft)]">{what}</p>
      {why && <p className="mt-1 text-[10.5px] text-[var(--cv-ink-soft)]">Why: {why}</p>}
      {how && <p className="mt-0.5 text-[10.5px] text-[var(--cv-ink-soft)]">To obtain: {how}</p>}
    </div>
  );
}

export function Loading({ what }: { what: string }) {
  return (
    <div className="space-y-2" role="status" aria-label={`Loading ${what}`}>
      <div className="skeleton h-[14px] w-44 rounded" />
      <div className="skeleton h-[38px] w-full rounded-lg" />
      <div className="skeleton h-[38px] w-full rounded-lg" />
      <div className="skeleton h-[38px] w-3/4 rounded-lg" />
    </div>
  );
}

export function MonoTag({ children }: { children: ReactNode }) {
  return <span className="font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">{children}</span>;
}

/** Small horizontal bar used across comparative tables */
export function MiniBar({ value, max, tone = "gold" }: { value: number; max: number; tone?: "gold" | "blue" | "hazard" | "verified" }) {
  const colorMap: Record<string, string> = {
    gold: "var(--cv-gold)",
    blue: "var(--cv-blue)",
    hazard: "var(--cv-hazard)",
    verified: "var(--cv-verified)",
  };
  const w = max > 0 ? Math.max(2, Math.min(100, (value / max) * 100)) : 2;
  return (
    <div className="h-[6px] min-w-[52px] overflow-hidden rounded-full bg-[var(--cv-surface-2)]">
      <div className="h-full rounded-full" style={{ width: `${w}%`, background: colorMap[tone] }} />
    </div>
  );
}

/** PKT clock — data freshness aware */
export function usePktClock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
    const first = setTimeout(() => setNow(fmt()), 0);
    const t = setInterval(() => setNow(fmt()), 1000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, []);
  return now;
}
