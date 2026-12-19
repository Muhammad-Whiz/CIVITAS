"use client";

/**
 * CIVITAS MODULE 9-a — Compare & Root Cause Analysis
 * Tab 1 (Phase 6.1): historical district comparison via /api/civitas/compare
 *   (comparability-declared census series) + administration tenure comparison.
 * Tab 2 (Phase 6.2): root-cause investigations from /data/root_cause.json —
 *   every record separates observed fact / supported finding / hypothesis / unknown.
 * All values come from fetch responses only — nothing invented, nulls stay unknown.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { fetchJson, PARTY_META, type DistrictProps } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  GradeChip,
  StatusChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
  MiniBar,
} from "@/components/civitas/ui/primitives";

/* ---------------- types (mirror API + dataset shapes) ---------------- */

type CompareRow = { indicator: string; a: number | string | null; b: number | string | null; unit: string };

type DistrictsCompareResponse = {
  type: "districts";
  a: DistrictProps;
  b: DistrictProps;
  comparability: { note: string; literacyYear?: number; electionYear?: number };
  rows: CompareRow[];
};

type Administration = {
  id: string;
  scope: string;
  executive: string;
  from: string;
  until: string | null;
  status: string;
  confidence: string;
  note?: string;
};

type AdminsCompareResponse = {
  type: "administrations";
  a: Administration;
  b: Administration;
  financialContext: { note: string; coveredCpiPeriods: string[] };
  attributionRule: string;
};

type GovernmentData = { administrations: Administration[] };

type Hypothesis = { statement: string; support: string[]; contradict: string[]; status: string };
type Intervention = { action: string; expected: string; indicator: string };

type Investigation = {
  id: string;
  problem: string;
  geography: string;
  historicalEvidence: string[];
  responsibleInstitutions: string[];
  hypotheses: Hypothesis[];
  missing: string[];
  interventions: Intervention[];
  monitoring: string[];
  confidence: string;
};

type RootCauseData = {
  meta: { title: string; protocol: string; retrieved: string };
  investigations: Investigation[];
};

type TabKey = "history" | "rootcause";

/* ---------------- helpers ---------------- */

async function postCompare<T>(body: Record<string, string>): Promise<T> {
  const res = await fetch("/api/civitas/compare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`compare API ${res.status}`);
  return (await res.json()) as T;
}

const REGION_ORDER = ["KP", "GB", "AJK"];

/** active=verified tone, caretaker=blue, governor-rule=hazard, completed=muted (matches Module 8-b) */
const ADMIN_STATUS_TONE: Record<string, "verified" | "blue" | "hazard" | "unknown"> = {
  active: "verified",
  caretaker: "blue",
  "governor-rule": "hazard",
  completed: "unknown",
};

/** Split "Name (Party/tail)" into bold name + soft tail (same treatment as Module 8-b). */
function splitExecutive(exec: string): { name: string; tail: string | null } {
  const idx = exec.indexOf(" (");
  if (idx === -1 || !exec.endsWith(")")) return { name: exec, tail: null };
  return { name: exec.slice(0, idx), tail: exec.slice(idx + 2, exec.length - 1) };
}

/**
 * Evidence lines may carry a "— grade X" suffix (optionally with a trailing
 * parenthetical caveat). Parse the grade out, strip the suffix, keep the caveat.
 */
function parseEvidenceGrade(line: string): { text: string; grade: string | null; caveat: string | null } {
  const m = line.match(/[—–]\s*grade\s+([A-DUa-du])(?:\s*\(([^)]+)\))?\s*$/);
  if (!m) return { text: line, grade: null, caveat: null };
  return { text: line.slice(0, m.index).trim(), grade: m[1].toUpperCase(), caveat: m[2] ?? null };
}

function Section({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

function NeutralChip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-[4px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-1.5 py-[2px] text-[10.5px] text-[var(--cv-ink)]">
      {children}
    </span>
  );
}

function MonitoringChip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-[4px] border border-[var(--cv-gold)]/35 bg-[var(--cv-gold)]/10 px-1.5 py-[2px] font-data text-[10px] text-[var(--cv-gold-ink)]">
      {children}
    </span>
  );
}

const SELECT_CLASS =
  "w-full rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-1.5 text-[12px] text-[var(--cv-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40";

/* ---------------- value formatting for the comparison table ---------------- */

function fmtRowValue(row: CompareRow, v: number | string | null): ReactNode {
  if (v === null || v === undefined) return <UnknownChip />;
  if (typeof v === "string") {
    // winner-party row → gold status chip (party short label from the register)
    return <StatusChip tone="gold">{PARTY_META[v]?.short ?? v}</StatusChip>;
  }
  const ind = row.indicator.toLowerCase();
  if (ind.includes("cagr")) return `${v.toFixed(2)}%`;
  if (ind.includes("growth")) return `${v.toFixed(1)}%`;
  if (row.unit === "%") return `${v.toFixed(2)}%`; // literacy
  return v.toLocaleString("en-US"); // persons, per km², km²
}

function ValueCell({ row, side }: { row: CompareRow; side: "a" | "b" }) {
  const raw = row[side];
  const isTextRow = typeof raw === "string" || raw === null;
  const num = typeof raw === "number" ? raw : null;
  const other = typeof row[side === "a" ? "b" : "a"] === "number" ? (row[side === "a" ? "b" : "a"] as number) : null;
  const max = num !== null || other !== null ? Math.max(num ?? Number.NEGATIVE_INFINITY, other ?? Number.NEGATIVE_INFINITY) : null;
  return (
    <td className="align-top px-3 py-2">
      <span className="font-data text-[11.5px] text-[var(--cv-ink)]">{fmtRowValue(row, raw)}</span>
      {!isTextRow && num !== null && max !== null && Number.isFinite(max) && (
        <div className="mt-1.5">
          <MiniBar value={num} max={max} tone={side === "a" ? "gold" : "blue"} />
        </div>
      )}
    </td>
  );
}

/* ---------------- TAB 1 — historical comparison (Phase 6.1) ---------------- */

function HistoricalTab({
  geo,
  geoFailed,
  districtA,
  districtB,
  onDistrictA,
  onDistrictB,
  cmp,
  cmpLoading,
  cmpFailed,
  gov,
  govFailed,
  adminA,
  adminB,
  onAdminA,
  onAdminB,
  admCmp,
  admLoading,
  admFailed,
}: {
  geo: { features: { properties: DistrictProps }[] } | null;
  geoFailed: boolean;
  districtA: string;
  districtB: string;
  onDistrictA: (v: string) => void;
  onDistrictB: (v: string) => void;
  cmp: DistrictsCompareResponse | null;
  cmpLoading: boolean;
  cmpFailed: boolean;
  gov: GovernmentData | null;
  govFailed: boolean;
  adminA: string;
  adminB: string;
  onAdminA: (v: string) => void;
  onAdminB: (v: string) => void;
  admCmp: AdminsCompareResponse | null;
  admLoading: boolean;
  admFailed: boolean;
}) {
  const byRegion = useMemo(() => {
    const m = new Map<string, DistrictProps[]>();
    for (const f of geo?.features ?? []) {
      const p = f.properties;
      const r = String(p.region ?? "?");
      if (!m.has(r)) m.set(r, []);
      m.get(r)!.push(p);
    }
    for (const list of m.values()) list.sort((x, y) => String(x.name).localeCompare(String(y.name)));
    return Array.from(m.entries()).sort((x, y) => {
      const ix = REGION_ORDER.indexOf(x[0]);
      const iy = REGION_ORDER.indexOf(y[0]);
      return (ix === -1 ? 99 : ix) - (iy === -1 ? 99 : iy);
    });
  }, [geo]);

  const admins = useMemo(
    () => (gov?.administrations ?? []).slice().sort((x, y) => x.from.localeCompare(y.from)),
    [gov]
  );

  const adminSelect = (
    value: string,
    onChange: (v: string) => void,
    label: string,
    ariaLabel: string
  ) => (
    <div>
      <div className="mb-1 font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">{label}</div>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={ariaLabel} className={SELECT_CLASS}>
        {admins.map((a) => (
          <option key={a.id} value={a.id}>
            {a.executive} — {a.scope.toUpperCase()} · {a.from}→{a.until ?? "present"}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-4" role="tabpanel" aria-label="Historical comparison">
      {/* ---- district vs district ---- */}
      <Panel className="p-4 sm:p-5">
        <Section>DISTRICT COMPARISON — CENSUS SERIES, COMPARABILITY DECLARED</Section>

        {geoFailed ? (
          <HonestEmpty
            what="northern_districts.geojson could not be loaded — the district register is unavailable."
            why="network or dataset failure"
            how="retry on the next 57-minute CIVITAS cycle"
          />
        ) : !geo ? (
          <Loading what="district register" />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">district A</div>
                <select value={districtA} onChange={(e) => onDistrictA(e.target.value)} aria-label="District A" className={SELECT_CLASS}>
                  {byRegion.map(([region, list]) => (
                    <optgroup key={region} label={region}>
                      {list.map((d) => (
                        <option key={d.pcode ?? d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <div className="mb-1 font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">district B</div>
                <select value={districtB} onChange={(e) => onDistrictB(e.target.value)} aria-label="District B" className={SELECT_CLASS}>
                  {byRegion.map(([region, list]) => (
                    <optgroup key={region} label={region}>
                      {list.map((d) => (
                        <option key={d.pcode ?? d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            {cmpLoading ? (
              <div className="mt-4">
                <Loading what="district comparison" />
              </div>
            ) : cmpFailed ? (
              <div className="mt-4">
                <HonestEmpty
                  what="The comparison engine returned an error for this district pair."
                  why="compare API failure or rate limit"
                  how="re-select the pair; the API allows 40 comparisons per cycle window"
                />
              </div>
            ) : cmp ? (
              <div className="mt-4 space-y-3">
                {/* comparability note — navy */}
                <Panel navy className="p-3.5">
                  <MonoTag>comparability</MonoTag>
                  <p className="mt-1.5 text-[12px] leading-relaxed">{cmp.comparability.note}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {cmp.comparability.literacyYear !== undefined && (
                      <span className="rounded-[3px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)] px-1.5 py-[2px] font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                        literacy year {cmp.comparability.literacyYear}
                      </span>
                    )}
                    {cmp.comparability.electionYear !== undefined && (
                      <span className="rounded-[3px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)] px-1.5 py-[2px] font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                        election year {cmp.comparability.electionYear}
                      </span>
                    )}
                  </div>
                </Panel>

                {/* results table */}
                <div className="scroll-slim overflow-x-auto rounded-[8px] border border-[var(--cv-line)]">
                  <table className="w-full min-w-[560px] text-left">
                    <thead className="bg-[var(--cv-navy)]">
                      <tr className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                        <th className="px-3 py-2">Indicator</th>
                        <th className="px-3 py-2">{cmp.a.name}</th>
                        <th className="px-3 py-2">{cmp.b.name}</th>
                        <th className="px-3 py-2">Unit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cmp.rows.map((row, i) => (
                        <tr key={row.indicator} className={i % 2 === 1 ? "border-t border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40" : "border-t border-[var(--cv-line)]"}>
                          <th scope="row" className="px-3 py-2 text-[12px] font-semibold text-[var(--cv-ink)]">
                            {row.indicator}
                          </th>
                          <ValueCell row={row} side="a" />
                          <ValueCell row={row} side="b" />
                          <td className="px-3 py-2 font-data text-[10px] text-[var(--cv-ink-soft)]">{row.unit || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <SourceNote>
                  PBS census series (1961–2023) via northern_districts.geojson — boundary-versioned; census change = natural
                  increase ± migration
                </SourceNote>
              </div>
            ) : null}
          </>
        )}
      </Panel>

      {/* ---- administration vs administration ---- */}
      <Panel className="p-4 sm:p-5">
        <Section>ADMINISTRATION COMPARISON — TENURES, ATTRIBUTION &amp; FISCAL CONTEXT</Section>

        {govFailed ? (
          <HonestEmpty
            what="government.json could not be loaded — the administration register is unavailable."
            why="network or dataset failure"
            how="retry on the next 57-minute CIVITAS cycle"
          />
        ) : !gov ? (
          <Loading what="administration register" />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {adminSelect(adminA, onAdminA, "administration A", "Administration A")}
              {adminSelect(adminB, onAdminB, "administration B", "Administration B")}
            </div>

            {admLoading ? (
              <div className="mt-4">
                <Loading what="administration comparison" />
              </div>
            ) : admFailed ? (
              <div className="mt-4">
                <HonestEmpty
                  what="The comparison engine returned an error for this administration pair."
                  why="compare API failure or rate limit"
                  how="re-select the pair; the API allows 40 comparisons per cycle window"
                />
              </div>
            ) : admCmp ? (
              <div className="mt-4 space-y-3">
                {/* tenures side by side */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {[admCmp.a, admCmp.b].map((adm, i) => {
                    const { name, tail } = splitExecutive(adm.executive);
                    return (
                      <div key={adm.id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-[3px] bg-[var(--cv-navy-2)] px-1.5 py-[1px] font-data text-[8.5px] font-bold tracking-wider text-[var(--cv-gold)]">
                            {i === 0 ? "A" : "B"}
                          </span>
                          <MonoTag>{adm.scope}</MonoTag>
                        </div>
                        <div className="mt-1.5 text-[13px] font-bold leading-snug text-[var(--cv-ink)]">
                          {name}
                          {tail && <span className="font-medium text-[var(--cv-ink-soft)]"> ({tail})</span>}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-data text-[10.5px] text-[var(--cv-ink-soft)]">
                            {adm.from} <span className="text-[var(--cv-line-strong)]">→</span>{" "}
                            {adm.until ? <span>{adm.until}</span> : <span className="font-semibold text-[var(--cv-gold)]">present</span>}
                          </span>
                          <StatusChip tone={ADMIN_STATUS_TONE[adm.status] ?? "unknown"}>{adm.status}</StatusChip>
                          <StatusChip tone={adm.confidence === "high" ? "verified" : "pending"}>conf: {adm.confidence}</StatusChip>
                        </div>
                        {adm.note && <p className="mt-1.5 text-[11px] leading-snug text-[var(--cv-ink-soft)]">{adm.note}</p>}
                      </div>
                    );
                  })}
                </div>

                {/* attribution rule — bordered callout */}
                <div className="rounded-[8px] border border-[var(--cv-line)] border-l-[3px] border-l-[var(--cv-gold)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                  <MonoTag>attribution rule</MonoTag>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--cv-ink)]">{admCmp.attributionRule}</p>
                </div>

                {/* financial context */}
                <div className="rounded-[8px] border border-[var(--cv-line)] px-3 py-2.5">
                  <MonoTag>financial context</MonoTag>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{admCmp.financialContext.note}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <MonoTag>covered cpi periods</MonoTag>
                    {admCmp.financialContext.coveredCpiPeriods.length === 0 ? (
                      <UnknownChip label="no CPI series ingested" />
                    ) : (
                      admCmp.financialContext.coveredCpiPeriods.map((y) => (
                        <span key={y} className="rounded-[3px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-1.5 py-[2px] font-data text-[9.5px] text-[var(--cv-ink)]">
                          {y}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- TAB 2 — root cause investigations (Phase 6.2) ---------------- */

function RootCauseTab({ data, failed }: { data: RootCauseData | null; failed: boolean }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (failed) {
    return (
      <Panel className="p-4" role="tabpanel" ariaLabel="Root cause investigations">
        <HonestEmpty
          what="root_cause.json could not be loaded — the investigation register is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!data) {
    return (
      <div role="tabpanel" aria-label="Root cause investigations">
        <Loading what="root cause investigations" />
      </div>
    );
  }

  return (
    <div className="space-y-4" role="tabpanel" aria-label="Root cause investigations">
      {/* protocol banner — navy */}
      <Panel navy className="p-4">
        <MonoTag>evidence protocol · {data.meta.retrieved}</MonoTag>
        <p className="mt-1.5 text-[12.5px] leading-relaxed">{data.meta.protocol}</p>
      </Panel>

      {/* investigation cards */}
      <div className="space-y-3">
        {data.investigations.map((inv) => {
          const open = openId === inv.id;
          const confTone: "verified" | "pending" = inv.confidence.startsWith("supported-finding") ? "verified" : "pending";
          return (
            <Panel key={inv.id} className="overflow-hidden">
              <button
                onClick={() => setOpenId(open ? null : inv.id)}
                aria-expanded={open}
                className="w-full px-4 py-3 text-left transition-colors hover:bg-[var(--cv-surface-2)]/50"
              >
                <span className="flex w-full flex-wrap items-center gap-2">
                  <span className="font-data text-[11px] font-bold tracking-wide text-[var(--cv-gold)]">{inv.id}</span>
                  <span className="min-w-0 flex-1 text-[13px] font-bold leading-snug text-[var(--cv-ink)]">{inv.problem}</span>
                  <StatusChip tone={confTone}>{inv.confidence}</StatusChip>
                  <ChevronDown size={14} className={`shrink-0 text-[var(--cv-ink-soft)] transition-transform ${open ? "" : "-rotate-90"}`} />
                </span>
                <span className="mt-1.5 flex w-full flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">geography</span>
                  <span className="text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{inv.geography}</span>
                </span>
              </button>

              {open && (
                <div className="space-y-4 border-t border-[var(--cv-line)] px-4 py-3.5">
                  {/* historical evidence — grade chips parsed from "— grade X" suffixes */}
                  <div>
                    <Section>HISTORICAL EVIDENCE</Section>
                    <ul className="space-y-1.5">
                      {inv.historicalEvidence.map((line, i) => {
                        const { text, grade, caveat } = parseEvidenceGrade(line);
                        return (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-[2px] shrink-0">
                              <GradeChip grade={grade} title={grade ? `Evidence grade ${grade}${caveat ? ` — ${caveat}` : ""}` : undefined} />
                            </span>
                            <span className="text-[11.5px] leading-relaxed text-[var(--cv-ink)]">
                              {text}
                              {caveat && <span className="text-[var(--cv-ink-soft)]"> ({caveat})</span>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* responsible institutions */}
                  <div>
                    <Section>RESPONSIBLE INSTITUTIONS</Section>
                    <div className="flex flex-wrap gap-1.5">
                      {inv.responsibleInstitutions.map((inst, i) => (
                        <NeutralChip key={i}>{inst}</NeutralChip>
                      ))}
                    </div>
                  </div>

                  {/* hypotheses */}
                  <div>
                    <Section>HYPOTHESES</Section>
                    <ul className="space-y-2">
                      {inv.hypotheses.map((h, i) => (
                        <li key={i} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                          <p className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{h.statement}</p>
                          <div className="mt-1 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                            support: {h.support.length} · contradict: {h.contradict.length}
                          </div>
                          {h.support.length > 0 && (
                            <ul className="mt-1.5 space-y-0.5">
                              {h.support.map((s, j) => (
                                <li key={j} className="text-[10.5px] leading-snug text-[var(--cv-verified)]">+ {s}</li>
                              ))}
                            </ul>
                          )}
                          {h.contradict.length > 0 && (
                            <ul className="mt-1 space-y-0.5">
                              {h.contradict.map((s, j) => (
                                <li key={j} className="text-[10.5px] leading-snug text-[var(--cv-hazard)]">− {s}</li>
                              ))}
                            </ul>
                          )}
                          <p className="mt-1.5 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                            <span className="font-data text-[9px] uppercase tracking-[0.14em]">status&nbsp;</span>
                            {h.status}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* missing information */}
                  <div>
                    <Section>MISSING INFORMATION</Section>
                    <div className="flex flex-wrap gap-1.5">
                      {inv.missing.map((m, i) => (
                        <UnknownChip key={i} label={m} />
                      ))}
                    </div>
                  </div>

                  {/* interventions */}
                  <div>
                    <Section>INTERVENTIONS</Section>
                    <div className="scroll-slim overflow-x-auto rounded-[8px] border border-[var(--cv-line)]">
                      <table className="w-full min-w-[520px] text-left">
                        <thead className="bg-[var(--cv-navy)]">
                          <tr className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                            <th className="px-3 py-2">Action</th>
                            <th className="px-3 py-2">Expected</th>
                            <th className="px-3 py-2">Indicator</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inv.interventions.map((it, i) => (
                            <tr key={i} className="border-t border-[var(--cv-line)]">
                              <td className="px-3 py-2 text-[12px] font-semibold text-[var(--cv-ink)]">{it.action}</td>
                              <td className="px-3 py-2 text-[11.5px] text-[var(--cv-ink-soft)]">{it.expected}</td>
                              <td className="px-3 py-2 font-data text-[10.5px] text-[var(--cv-ink)]">{it.indicator}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* monitoring indicators */}
                  <div>
                    <Section>MONITORING INDICATORS</Section>
                    <div className="flex flex-wrap gap-1.5">
                      {inv.monitoring.map((m, i) => (
                        <MonitoringChip key={i}>{m}</MonitoringChip>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Panel>
          );
        })}
      </div>

      <SourceNote>root_cause.json — investigation register; every cause stays a hypothesis until evidence supports it</SourceNote>
    </div>
  );
}

/* ---------------- module shell ---------------- */

export default function CompareModule({ regionFilter }: { regionFilter: string }) {
  const [tab, setTab] = useState<TabKey>("history");

  // registers
  const [geo, setGeo] = useState<{ features: { properties: DistrictProps }[] } | null>(null);
  const [geoFailed, setGeoFailed] = useState(false);
  const [gov, setGov] = useState<GovernmentData | null>(null);
  const [govFailed, setGovFailed] = useState(false);
  const [rootCause, setRootCause] = useState<RootCauseData | null>(null);
  const [rcFailed, setRcFailed] = useState(false);

  // district comparison state — defaults per spec: Abbottabad vs Mansehra
  const [districtA, setDistrictA] = useState("Abbottabad");
  const [districtB, setDistrictB] = useState("Mansehra");
  const [districtCmp, setDistrictCmp] = useState<DistrictsCompareResponse | null>(null);
  const [districtLoading, setDistrictLoading] = useState(true);
  const [districtFailed, setDistrictFailed] = useState(false);

  // administration comparison state
  const [adminA, setAdminA] = useState("federal-pti-khan");
  const [adminB, setAdminB] = useState("kp-pti-gandapur");
  const [admCmp, setAdmCmp] = useState<AdminsCompareResponse | null>(null);
  const [admLoading, setAdmLoading] = useState(true);
  const [admFailed, setAdmFailed] = useState(false);

  useEffect(() => {
    fetchJson<{ features: { properties: DistrictProps }[] }>("/data/geo/northern_districts.geojson")
      .then(setGeo)
      .catch(() => setGeoFailed(true));
    fetchJson<GovernmentData>("/data/government.json")
      .then(setGov)
      .catch(() => setGovFailed(true));
    fetchJson<RootCauseData>("/data/root_cause.json")
      .then(setRootCause)
      .catch(() => setRcFailed(true));
  }, []);

  // districts comparison — debounced POST (150 ms) on selection change
  useEffect(() => {
    let stale = false;
    const t = setTimeout(() => {
      setDistrictLoading(true);
      setDistrictFailed(false);
      postCompare<DistrictsCompareResponse>({ type: "districts", a: districtA, b: districtB })
        .then((d) => {
          if (stale) return;
          setDistrictCmp(d);
          setDistrictLoading(false);
        })
        .catch(() => {
          if (stale) return;
          setDistrictFailed(true);
          setDistrictLoading(false);
        });
    }, 150);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [districtA, districtB]);

  // administrations comparison — debounced POST (150 ms) on selection change
  useEffect(() => {
    let stale = false;
    const t = setTimeout(() => {
      setAdmLoading(true);
      setAdmFailed(false);
      postCompare<AdminsCompareResponse>({ type: "administrations", a: adminA, b: adminB })
        .then((d) => {
          if (stale) return;
          setAdmCmp(d);
          setAdmLoading(false);
        })
        .catch(() => {
          if (stale) return;
          setAdmFailed(true);
          setAdmLoading(false);
        });
    }, 150);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [adminA, adminB]);

  const TABS: { key: TabKey; label: string }[] = [
    { key: "history", label: "Historical Comparison" },
    { key: "rootcause", label: "Root Cause Investigations" },
  ];

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="compare &amp; root cause"
        title="Compare & Root Cause Analysis"
        right={
          <MonoTag>
            region focus: {regionFilter === "ALL" ? "all administrations" : regionFilter}
            {geo ? ` · ${geo.features.length} districts` : ""}
          </MonoTag>
        }
      />

      {/* chip-style internal tabs */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Compare module views">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-[5px] border px-2.5 py-[4px] font-data text-[9.5px] uppercase tracking-[0.14em] ${
              tab === t.key
                ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]"
                : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "history" ? (
        <HistoricalTab
          geo={geo}
          geoFailed={geoFailed}
          districtA={districtA}
          districtB={districtB}
          onDistrictA={setDistrictA}
          onDistrictB={setDistrictB}
          cmp={districtCmp}
          cmpLoading={districtLoading}
          cmpFailed={districtFailed}
          gov={gov}
          govFailed={govFailed}
          adminA={adminA}
          adminB={adminB}
          onAdminA={setAdminA}
          onAdminB={setAdminB}
          admCmp={admCmp}
          admLoading={admLoading}
          admFailed={admFailed}
        />
      ) : (
        <RootCauseTab data={rootCause} failed={rcFailed} />
      )}
    </div>
  );
}
