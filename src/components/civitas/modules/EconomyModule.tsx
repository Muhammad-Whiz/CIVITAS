"use client";

/**
 * CIVITAS MODULE 8-b / FILE 5 — Economic & Employment Intelligence
 * Headline unemployment stats, full officialStats table, the documented
 * per-second model, and migration causes/proxies/unknowns.
 * All content sourced from /data/employment.json + /data/migration.json.
 */
import { useEffect, useState, type ReactNode } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  Stat,
  StatusChip,
  GradeChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
} from "@/components/civitas/ui/primitives";

type OfficialStat = {
  id: string;
  indicator: string;
  value: number | null;
  unit: string;
  scope: string;
  year: string | null;
  source: string;
  confidence: string;
};

type ModelFormula = {
  base: number;
  perSecond: number;
  anchor: string;
  label: string;
  raw?: string;
  inputsSourced?: string[];
};

type EmploymentData = {
  meta: {
    title: string;
    updated: string;
    counterDisclaimer: string;
    modelFormula: ModelFormula;
    statCount: number;
  };
  officialStats: OfficialStat[];
};

type MigrationCause = { cause: string; evidence: string; status: string };
type MigrationProxy = { id: string; finding: string; type: string; grade: string };

type MigrationData = {
  meta: { title: string; retrieved: string; honesty: string; sources: string[] };
  observedProxies: MigrationProxy[];
  investigatedCauses: MigrationCause[];
  unknowns: string[];
};

/**
 * Evidence-grade mapping (NOT a statistic): source confidence high → grade B
 * (multiple independent outlets per finance grade key), medium → C, low → D.
 */
function confToGrade(c: string): string {
  return c === "high" ? "B" : c === "medium" ? "C" : c === "low" ? "D" : "U";
}

function Sub({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

export default function EconomyModule() {
  const [employment, setEmployment] = useState<EmploymentData | null>(null);
  const [migration, setMigration] = useState<MigrationData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [e, m] = await Promise.all([
          fetchJson<EmploymentData>("/data/employment.json"),
          fetchJson<MigrationData>("/data/migration.json"),
        ]);
        if (cancelled) return;
        setEmployment(e);
        setMigration(m);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="employment.json / migration.json could not be loaded — economic intelligence is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!employment || !migration) return <Loading what="economic & employment intelligence" />;

  const stats = employment.officialStats ?? [];
  const unemp = stats.filter((s) => s.indicator.includes("Unemployment"));
  const kp = unemp.find((s) => s.scope === "KP" && s.year === "2024-25") ?? null;
  const national = unemp.find((s) => s.indicator.includes("headline") && s.year === "2024-25") ?? null;
  const punjab = unemp.find((s) => s.indicator.includes("Punjab") && s.year === "2024-25") ?? null;
  const f = employment.meta.modelFormula;

  const headlineSub = (s: OfficialStat | null) =>
    s ? (
      <span className="flex flex-wrap items-center gap-1.5">
        <span>
          {s.unit} · {s.year ?? "unknown year"} · PBS LFS
        </span>
        <GradeChip
          grade={confToGrade(s.confidence)}
          title={`evidence grade mapped from source confidence: ${s.confidence}`}
        />
      </span>
    ) : (
      "no matching 2024-25 record on file"
    );

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="DEPARTMENT 07"
        title="Economic & Employment Intelligence"
        right={<MonoTag>updated {employment.meta.updated}</MonoTag>}
      />

      {/* (a) headline unemployment stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat
          label="KP unemployment"
          value={kp ? `${kp.value}` : null}
          unit={kp ? "%" : undefined}
          tone="hazard"
          sub={headlineSub(kp)}
        />
        <Stat
          label="national unemployment"
          value={national ? `${national.value}` : null}
          unit={national ? "%" : undefined}
          sub={headlineSub(national)}
        />
        <Stat
          label="punjab — context"
          value={punjab ? `${punjab.value}` : null}
          unit={punjab ? "%" : undefined}
          sub={headlineSub(punjab)}
        />
      </div>

      {/* (a) all official stats on file */}
      <Panel className="p-4 sm:p-5">
        <Sub>
          OFFICIAL STATS ON FILE — {stats.length} RECORDS{employment.meta.statCount ? ` (declared statCount ${employment.meta.statCount})` : ""}
        </Sub>
        <div className="overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
          <div className="max-h-[480px] overflow-y-auto scroll-slim">
            <table className="w-full min-w-[760px] text-[12px]">
              <thead className="sticky top-0 z-[1]">
                <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface)] text-left">
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    indicator
                  </th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    scope
                  </th>
                  <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    value
                  </th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    unit
                  </th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    year
                  </th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    grade
                  </th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    source
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.map((s) => (
                  <tr key={s.id} className="border-b border-[var(--cv-line)] align-top last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
                    <td className="px-3 py-2 text-[var(--cv-ink)]">{s.indicator}</td>
                    <td className="px-3 py-2">
                      <span className="font-data text-[10px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                        {s.scope}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      {s.value === null || s.value === undefined ? (
                        <UnknownChip label="null — not published" />
                      ) : (
                        <span className="font-data text-[11px] font-semibold text-[var(--cv-ink)]">{s.value}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-[10.5px] text-[var(--cv-ink-soft)]">{s.unit}</td>
                    <td className="px-3 py-2 font-data text-[10.5px] text-[var(--cv-ink-soft)]">
                      {s.year ?? <UnknownChip label="unknown" />}
                    </td>
                    <td className="px-3 py-2">
                      <GradeChip
                        grade={confToGrade(s.confidence)}
                        title={`evidence grade mapped from source confidence: ${s.confidence}`}
                      />
                    </td>
                    <td className="max-w-[280px] px-3 py-2">
                      <p className="truncate text-[10px] text-[var(--cv-ink-soft)]" title={s.source}>
                        {s.source}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Panel>

      {/* (b) per-second model */}
      <Panel className="p-4 sm:p-5">
        <Sub>PER-SECOND MODEL — DOCUMENTED EXTRAPOLATION</Sub>
        <p className="mb-3 text-[12px] font-medium leading-snug text-[var(--cv-ink)]">{f.label}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Stat label="base stock" value={fmtNum(f.base)} sub="modelled unemployed job-seekers at anchor date" />
          <Stat
            label="per-second rate"
            value={`${f.perSecond}`}
            unit="/s"
            tone="gold"
            sub="derived from sourced PBS LFS inputs below"
          />
          <Stat label="anchor date" value={f.anchor} sub={`meta.updated ${employment.meta.updated}`} />
        </div>
        <div className="mt-3 rounded-[8px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/[0.06] px-3 py-2.5">
          <span className="font-data text-[10px] uppercase tracking-wider text-[var(--cv-gold-ink)]">disclaimer&nbsp;</span>
          <span className="text-[11.5px] text-[var(--cv-ink)]">
            Model interpolation, not live telemetry. Formula published.
          </span>
        </div>
        {f.raw && (
          <pre className="mt-3 whitespace-pre-wrap rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3 font-data text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
            {f.raw}
          </pre>
        )}
        {f.inputsSourced && f.inputsSourced.length > 0 && (
          <div className="mt-3">
            <MonoTag>sourced inputs</MonoTag>
            <ul className="mt-1 space-y-1">
              {f.inputsSourced.map((inp) => (
                <li key={inp} className="flex gap-1.5 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
                  <span className="mt-[6px] h-[3px] w-[3px] shrink-0 rounded-full bg-[var(--cv-gold)]" aria-hidden />
                  <span>{inp}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="mt-3 border-t border-[var(--cv-line)] pt-2 text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
          {employment.meta.counterDisclaimer}
        </p>
      </Panel>

      {/* (c) migration — investigated causes */}
      <Panel className="p-4 sm:p-5">
        <Sub>MIGRATION — INVESTIGATED CAUSES</Sub>
        <p className="mb-3 text-[11px] leading-snug text-[var(--cv-ink-soft)]">{migration.meta.honesty}</p>
        <ul className="space-y-2">
          {(migration.investigatedCauses ?? []).map((c) => {
            const supported = c.status.startsWith("supported-finding");
            return (
              <li key={c.cause} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-semibold text-[var(--cv-ink)]">{c.cause}</span>
                  <StatusChip tone={supported ? "verified" : "gold"}>
                    {supported ? "supported finding" : "hypothesis"}
                  </StatusChip>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[var(--cv-ink-soft)]">evidence: {c.evidence}</p>
                <p className="mt-0.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">status: {c.status}</p>
              </li>
            );
          })}
        </ul>
      </Panel>

      {/* (c) migration — observed proxies + unknowns */}
      <Panel className="p-4 sm:p-5">
        <Sub>MIGRATION — OBSERVED PROXIES ({(migration.observedProxies ?? []).length})</Sub>
        <div className="grid gap-3 sm:grid-cols-2">
          {(migration.observedProxies ?? []).map((p) => (
            <div key={p.id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <MonoTag>{p.type}</MonoTag>
                <GradeChip grade={p.grade} />
              </div>
              <p className="mt-2 text-[11.5px] leading-snug text-[var(--cv-ink)]">{p.finding}</p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Sub>MIGRATION — UNKNOWN REGISTRY ({(migration.unknowns ?? []).length})</Sub>
          <div className="space-y-2">
            {(migration.unknowns ?? []).map((u) => (
              <HonestEmpty key={u} what={u} />
            ))}
          </div>
        </div>
      </Panel>

      {/* (d) source note */}
      <SourceNote>
        PBS Labour Force Survey 2024-25 (national + provincial tables, pbs.gov.pk); The Nation / Chitral Times coverage of
        the PM&apos;s Rs160bn KP package (25-26 Oct 2026); UNFPA Pakistan@2050 (2025); PBS 2023 digital census (annual
        growth 2.55%). Retrieved {migration.meta.retrieved}.
      </SourceNote>
    </div>
  );
}
