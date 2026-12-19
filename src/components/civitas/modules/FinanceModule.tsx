"use client";

/**
 * CIVITAS MODULE 8-b / FILE 2 — Financial & Development Intelligence
 * Accountability chain stepper, budget table, verified project cards,
 * audit formulas + legal-status vocabulary, declared-missing registry.
 * All content sourced from /data/finance_expanded.json — nothing invented.
 */
import { useEffect, useState, type ReactNode } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  StatusChip,
  GradeChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
} from "@/components/civitas/ui/primitives";

type Budget = {
  id: string;
  scope: string;
  fiscalYear: string;
  totalOutlayPkrBn: number | null;
  developmentOutlayPkrBn: number | null;
  grade: string;
  source: string;
  note?: string;
  completionNote?: string;
};

type Project = {
  id: string;
  title: string;
  district: string;
  status: string;
  grade: string;
  source: string;
  capacityMw?: number;
  approvedTotalMw?: number;
  approvedCostUsdBn?: number;
  approvedCostUsdM?: number;
};

/* ---- task 9-b additions: audit record + inflation adjustment ---- */
type AuditFinding = {
  id?: string;
  institution?: string;
  finding?: string;
  legalStatus?: string;
  fiscalYear?: string;
  grade?: string;
  source?: string;
  rule?: string;
};

type InflationSeriesRow = {
  fiscalYear?: string;
  avgCpiPercent?: number | null;
  grade?: string;
  source?: string;
};

type InflationAdjustment = {
  method?: string;
  series?: InflationSeriesRow[];
  limitation?: string;
};

type FinanceData = {
  meta: { title: string; retrieved: string; honesty: string; gradeKey: string };
  budgets: Budget[];
  accountabilityChain: {
    stages: string[];
    formulas: Record<string, string>;
    legalStatuses: string[];
    rule: string;
  };
  verifiedProjects: Project[];
  missing: { field: string; status: string; reason: string }[];
  auditFindings?: AuditFinding[];
  inflationAdjustment?: InflationAdjustment;
};

/** KP first, then GB, AJK, federal; unknown scopes last */
const SCOPE_ORDER: Record<string, number> = { kp: 0, gb: 1, ajk: 2, federal: 3 };

function projectFacts(p: Project): string | null {
  const parts: string[] = [];
  if (typeof p.capacityMw === "number") parts.push(`${p.capacityMw} MW`);
  if (typeof p.approvedTotalMw === "number") parts.push(`stage of ${p.approvedTotalMw} MW approved total`);
  if (typeof p.approvedCostUsdBn === "number") parts.push(`$${p.approvedCostUsdBn}bn approved cost`);
  if (typeof p.approvedCostUsdM === "number") parts.push(`$${p.approvedCostUsdM}m approved cost`);
  return parts.length ? parts.join(" · ") : null;
}

function statusTone(s: string): "verified" | "pending" | "unknown" {
  const v = s.toLowerCase();
  if (v.includes("under construction")) return "pending";
  if (v) return "verified";
  return "unknown";
}

/* task 9-b: audit legal-status tone — 'reported' = on the record, 'identified' = blue, else pending */
function auditStatusTone(s?: string): "verified" | "blue" | "pending" {
  const v = (s ?? "").toLowerCase();
  if (v.includes("reported")) return "verified";
  if (v.includes("identified")) return "blue";
  return "pending";
}

function Sub({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

function prettyKey(k: string): string {
  return k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

export default function FinanceModule() {
  const [data, setData] = useState<FinanceData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchJson<FinanceData>("/data/finance_expanded.json")
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="finance_expanded.json could not be loaded — financial intelligence is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!data) return <Loading what="finance intelligence" />;

  const chain = data.accountabilityChain;
  const stages = chain?.stages ?? [];
  const budgets = [...(data.budgets ?? [])].sort(
    (a, b) => (SCOPE_ORDER[a.scope] ?? 9) - (SCOPE_ORDER[b.scope] ?? 9)
  );
  const projects = data.verifiedProjects ?? [];
  const missing = data.missing ?? [];
  const auditFindings = data.auditFindings ?? [];
  const inflation = data.inflationAdjustment;

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="DEPARTMENT 04"
        title="Financial & Development Intelligence"
        right={<MonoTag>retrieved {data.meta.retrieved}</MonoTag>}
      />
      <p className="max-w-3xl text-[12px] leading-relaxed text-[var(--cv-ink-soft)]">{data.meta.honesty}</p>

      {/* (a) accountability chain — connected horizontal stepper, gold accents */}
      <Panel className="p-4 sm:p-5">
        <Sub>ACCOUNTABILITY CHAIN — WHERE A PUBLIC PROMISE BECOMES A VERIFIED OUTCOME</Sub>
        <div className="overflow-x-auto scroll-slim">
          <ol className="flex min-w-[720px] items-stretch">
            {stages.map((s, i) => (
              <li key={s} className="flex flex-1 items-center">
                <div
                  className={`flex-1 rounded-[8px] border px-2.5 py-2 ${
                    i === stages.length - 1
                      ? "border-[var(--cv-gold)]/60 bg-[var(--cv-gold)]/10"
                      : "border-[var(--cv-gold)]/30 bg-[var(--cv-gold)]/[0.04]"
                  }`}
                >
                  <div className="font-data text-[9px] tracking-[0.18em] text-[var(--cv-gold)]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="mt-0.5 text-[10.5px] font-semibold leading-tight text-[var(--cv-ink)]">{s}</div>
                </div>
                {i < stages.length - 1 && <span className="mx-1 h-px w-4 shrink-0 bg-[var(--cv-gold)]/50" aria-hidden />}
              </li>
            ))}
          </ol>
        </div>
      </Panel>

      {/* (b) budget table — KP first */}
      <Panel className="p-4 sm:p-5">
        <Sub>BUDGETS ON RECORD — ALLOCATIONS, NOT EXPENDITURE</Sub>
        <div className="overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
          <table className="w-full min-w-[680px] text-[12px]">
            <thead>
              <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">scope</th>
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">fiscal year</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">total outlay (pkr bn)</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">dev outlay (pkr bn)</th>
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">grade</th>
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">source</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map((b) => (
                <tr key={b.id} className="border-b border-[var(--cv-line)] align-top last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
                  <td className="px-3 py-2">
                    <span className="font-data text-[10px] uppercase tracking-[0.12em] text-[var(--cv-ink)]">{b.scope}</span>
                  </td>
                  <td className="px-3 py-2 font-data text-[11px] text-[var(--cv-ink)]">{b.fiscalYear}</td>
                  <td className="px-3 py-2 text-right">
                    {b.totalOutlayPkrBn === null || b.totalOutlayPkrBn === undefined ? (
                      <UnknownChip label="unknown" />
                    ) : (
                      <span className="font-data text-[11px] text-[var(--cv-ink)]">{fmtNum(b.totalOutlayPkrBn)}</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {b.developmentOutlayPkrBn === null || b.developmentOutlayPkrBn === undefined ? (
                      <UnknownChip label="unknown" />
                    ) : (
                      <span className="font-data text-[11px] text-[var(--cv-ink)]">{fmtNum(b.developmentOutlayPkrBn)}</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <GradeChip grade={b.grade} title={`Evidence grade ${b.grade} — ${data.meta.gradeKey}`} />
                  </td>
                  <td className="max-w-[280px] px-3 py-2">
                    <p className="truncate text-[10px] text-[var(--cv-ink-soft)]" title={b.source}>
                      {b.source}
                    </p>
                    {(b.note || b.completionNote) && (
                      <p className="truncate text-[9.5px] text-[var(--cv-unknown)]" title={b.note ?? b.completionNote}>
                        {b.note ?? b.completionNote}
                      </p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* (c) verified projects cards */}
      <Panel className="p-4 sm:p-5">
        <Sub>VERIFIED PROJECTS — EVIDENCE ON FILE ({projects.length})</Sub>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((p) => {
            const facts = projectFacts(p);
            return (
              <div key={p.id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{p.title}</h3>
                  <GradeChip grade={p.grade} />
                </div>
                <div className="mt-1 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                  {p.district}
                </div>
                <div className="mt-2">
                  <StatusChip tone={statusTone(p.status)}>{p.status}</StatusChip>
                </div>
                <div className="mt-2 font-data text-[10.5px] leading-snug text-[var(--cv-gold-ink)]">
                  {facts ?? <UnknownChip label="capacity/cost unknown" />}
                </div>
                <p className="mt-2 border-t border-[var(--cv-line)] pt-1.5 text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
                  source: {p.source}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* (d) formulas + legal statuses + the rule */}
      <Panel className="p-4 sm:p-5">
        <Sub>STANDARD FORMULAS — PUBLISHED, NOT CORRUPTION SCORES</Sub>
        <div className="grid gap-2 sm:grid-cols-3">
          {Object.entries(chain.formulas ?? {}).map(([k, v]) => (
            <div key={k} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
              <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">{prettyKey(k)}</div>
              <div className="mt-1 font-data text-[11px] leading-snug text-[var(--cv-gold-ink)]">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <MonoTag>legal-status vocabulary</MonoTag>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {(chain.legalStatuses ?? []).map((ls) => (
              <span
                key={ls}
                className="rounded-full border border-[var(--cv-line)] px-2 py-[2px] text-[10.5px] text-[var(--cv-ink-soft)]"
              >
                {ls}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4 rounded-[8px] border-l-[3px] border-l-[var(--cv-gold)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
          <span className="font-data text-[10px] uppercase tracking-wider text-[var(--cv-gold)]">rule&nbsp;</span>
          <span className="text-[12px] font-semibold text-[var(--cv-ink)]">discrepancy ≠ corruption</span>
          <span className="text-[11.5px] text-[var(--cv-ink-soft)]"> — {chain.rule}</span>
        </div>
      </Panel>

      {/* (e) declared missing */}
      <Panel className="p-4 sm:p-5">
        <Sub>DECLARED MISSING — NOT FABRICATED ({missing.length})</Sub>
        <div className="space-y-2">
          {missing.map((m) => (
            <HonestEmpty key={m.field} what={m.field} why={m.reason} />
          ))}
        </div>
      </Panel>

      {/* (f) source note */}
      <SourceNote>
        CIVITAS finance_expanded.json (retrieved {data.meta.retrieved}) — evidence grade key: {data.meta.gradeKey}
      </SourceNote>

      {/* (g) task 9-b — audit & accountability record */}
      <Panel className="p-4 sm:p-5">
        <Sub>AUDIT &amp; ACCOUNTABILITY RECORD — OBSERVATIONS ON FILE ({auditFindings.length})</Sub>
        <div className="grid gap-3 lg:grid-cols-2">
          {auditFindings.map((f, i) => (
            <div key={f.id ?? f.institution ?? `audit-${i}`} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">
                  {f.institution ?? <UnknownChip label="institution unknown" />}
                </h3>
                <GradeChip grade={f.grade ?? null} title={f.grade ? `Evidence grade ${f.grade} — ${data.meta.gradeKey}` : undefined} />
              </div>
              <p className="mt-1.5 text-[12px] leading-snug text-[var(--cv-ink-soft)]">
                {f.finding ?? <UnknownChip label="finding text missing" />}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusChip tone={auditStatusTone(f.legalStatus)}>{f.legalStatus ?? "legal status unknown"}</StatusChip>
                <MonoTag>fiscal year {f.fiscalYear ?? "unknown"}</MonoTag>
              </div>
              <p className="mt-2 border-t border-[var(--cv-line)] pt-1.5 text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
                source: {f.source ?? "not on file"}
              </p>
              {f.rule && (
                <div className="mt-2 rounded-[8px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/[0.06] px-3 py-2">
                  <span className="font-data text-[10px] uppercase tracking-wider text-[var(--cv-gold)]">rule&nbsp;</span>
                  <span className="text-[11.5px] font-semibold text-[var(--cv-ink)]">{f.rule}</span>
                </div>
              )}
            </div>
          ))}
          {auditFindings.length === 0 && (
            <HonestEmpty what="No audit findings on file this cycle." why="auditFindings[] empty in finance_expanded.json" />
          )}
        </div>
      </Panel>

      {/* (h) task 9-b — inflation adjustment */}
      <Panel className="p-4 sm:p-5">
        <Sub>INFLATION ADJUSTMENT — CONSTANT-PKR BASIS</Sub>
        {inflation?.method && (
          <div className="mb-3">
            <MonoTag>method</MonoTag>
            <p className="mt-1 font-data text-[10.5px] leading-relaxed text-[var(--cv-gold-ink)]">{inflation.method}</p>
          </div>
        )}
        {(inflation?.series?.length ?? 0) > 0 ? (
          <div className="overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
            <table className="w-full min-w-[560px] text-[12px]">
              <thead>
                <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">fiscal year</th>
                  <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">avg cpi %</th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">grade</th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">source</th>
                </tr>
              </thead>
              <tbody>
                {(inflation?.series ?? []).map((s, i) => (
                  <tr key={s.fiscalYear ?? `cpi-${i}`} className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
                    <td className="px-3 py-2 font-data text-[11px] text-[var(--cv-ink)]">
                      {s.fiscalYear ?? <UnknownChip label="unknown" />}
                    </td>
                    <td className="px-3 py-2 text-right font-data text-[11px] text-[var(--cv-ink)]">
                      {s.avgCpiPercent == null ? <UnknownChip label="unknown" /> : `${s.avgCpiPercent}%`}
                    </td>
                    <td className="px-3 py-2">
                      <GradeChip grade={s.grade ?? null} />
                    </td>
                    <td className="px-3 py-2 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
                      {s.source ?? <UnknownChip label="no source" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <HonestEmpty what="No CPI series on file — constant-PKR conversion is inactive." why="inflationAdjustment.series empty" />
        )}
        {inflation?.limitation && (
          <div className="mt-3 rounded-[8px] border border-[var(--cv-pending)]/40 bg-[var(--cv-pending)]/[0.06] px-3 py-2.5">
            <StatusChip tone="pending">limitation</StatusChip>
            <p className="mt-1.5 text-[11.5px] leading-snug text-[var(--cv-ink)]">{inflation.limitation}</p>
          </div>
        )}
      </Panel>
    </div>
  );
}
