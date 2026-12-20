"use client";

/**
 * CIVITAS MODULE 8-b / FILE 4 — Elections — Complete Electoral History
 * Election overview grid (5 cycles incl. postponed treatments) + full per-election
 * dossier from /data/elections.json: verified results tables, majority meter,
 * turnout visual, KP district heat grid (schematic), vote-share vs seat-share
 * proportionality chart, electoral event timelines from /data/watch.json,
 * district hints from /data/district_deep.json, and the next-government forecast
 * model from /data/forecast.json rendered generically with disclosed weights.
 * Unknown fields render UnknownChip — no invented percentages, no invented winners.
 */
import { useEffect, useState, type ReactNode } from "react";
import { fetchJson, fmtNum, PARTY_META, scaleGreenAmber } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  Stat,
  StatusChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
  MiniBar,
} from "@/components/civitas/ui/primitives";
import { ExternalLink, FileText } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ------------------------------------------------------------------ types */

type PartyResult = {
  party: string;
  seats_won: number;
  votes?: number;
  vote_pct?: number;
  cm?: boolean;
  note?: string;
  general?: number;
  women?: number;
  technocrat?: number;
};

type Election = {
  date?: string;
  assembly?: string;
  contested_seats?: number;
  total_seats?: number;
  majority_needed?: number;
  registered_voters?: number;
  turnout_pct?: number;
  registered_turnout_note?: string;
  ballots_cast?: number;
  parties?: PartyResult[];
  districts?: Array<Record<string, unknown>>;
  source?: string;
  confidence?: string;
  status_dec2026?: string;
  postponed?: string;
  key_change?: string;
  caretaker_period?: string;
  government_formed?: string;
};

type ForecastEntry = Record<string, unknown> & { party?: string };
type ForecastRegion = { label?: string; forecast?: ForecastEntry[] };
type ForecastFile = {
  meta?: {
    updated?: string;
    methodology?: string;
    disclaimer?: string;
    confidence?: string;
    basis?: string;
  };
  regions?: Record<string, ForecastRegion>;
};

/* ---- task 9-b: forecast backtesting types (lazy panel) ---- */
type BacktestRow = {
  party?: string;
  predictedShare?: number;
  actualShare?: number;
  absError?: number;
};

type BacktestTest = {
  assembly?: string;
  targetElection?: string;
  targetDate?: string;
  priorElection?: string;
  predicted?: BacktestRow[];
  maeSeatSharePts?: number | null;
  assumptions?: string[];
  dataCoverage?: string;
};

type BacktestFile = {
  model?: string;
  testsRun?: number | null;
  meanAbsoluteErrorSeatSharePts?: number | null;
  calibrationNote?: string;
  uncertainty?: string;
  tests?: BacktestTest[];
  honesty?: string;
  sources?: string;
  error?: string;
};

/* ---- electoral-history register types ---- */
type WatchRecord = {
  id?: string;
  title?: string;
  date?: string;
  province?: string | null;
  location?: string | null;
  eventType?: string;
  description?: string;
  sources?: unknown;
  sourceCount?: number;
  confidence?: string;
  retrieved?: string;
  provenance?: string;
};
type WatchFile = { meta?: Record<string, unknown>; records?: WatchRecord[] };

type DistrictDeepRecord = {
  district?: string;
  region?: string;
  division?: string;
  politics2024?: Record<string, unknown> | null;
  winnerParty2024?: string | null;
  whoRules?: { party?: string; basis?: string } | null;
};
type DistrictDeepFile = { meta?: Record<string, unknown>; districts?: DistrictDeepRecord[] };

type DistrictRow = {
  division: string;
  district: string;
  seats: number;
  PTI: number;
  JUI_F: number;
  PML_N: number;
  PPP: number;
  PTI_P: number;
  ANP: number;
  IND: number;
  Others: number;
};

type GapPoint = { party: string; vote: number; seat: number; seats: number; votes: number | null; color: string };

/* --------------------------------------------------- dark-terminal literals */

const LINE = "#262c35";
const GREY = "#6d7682";
const GOLD = "#d4a656";

const KP_PARTY_KEYS = ["PTI", "JUI_F", "PML_N", "PPP", "PTI_P", "ANP", "IND", "Others"] as const;

/* ------------------------------------------------------------ date helpers */

type ParsedDate = { y: number; m: number; d: number };

/** Parses "2024-02-08", "2026-06-07 (re-polling ...)", "2001-07" or year-only strings. */
function parseEventDate(s?: string): ParsedDate | null {
  if (!s) return null;
  const full = s.match(/\b(\d{4})-(\d{2})(?:-(\d{2}))?\b/);
  if (full) {
    const y = parseInt(full[1] as string, 10);
    const m = parseInt(full[2] as string, 10);
    const d = full[3] ? parseInt(full[3], 10) : 15; // month precision -> mid-month anchor
    if (y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) return { y, m, d };
  }
  const yOnly = s.match(/\b((?:19|20)\d{2})\b/);
  if (yOnly) return { y: parseInt(yOnly[1] as string, 10), m: 7, d: 1 };
  return null;
}

function tsOf(s?: string): number {
  const p = parseEventDate(s);
  return p ? p.y * 10000 + p.m * 100 + p.d : 0;
}

function monthIdxOf(s?: string): number | null {
  const p = parseEventDate(s);
  return p ? p.y * 12 + (p.m - 1) : null;
}

function yearOf(s?: string): string | null {
  const p = parseEventDate(s);
  return p ? `${p.y}` : null;
}

/* ---------------------------------------------------------- party helpers */

const PARTY_KEY_RULES: Array<[RegExp, string]> = [
  [/PTI[\s-]*(?:parliamentarians|P)\b|PTI_P/i, "PTI_P"],
  [/PTI/i, "PTI"],
  [/JUI/i, "JUI_F"],
  [/PML\s*\(?\s*N/i, "PML_N"],
  [/PPP/i, "PPP"],
  [/ANP/i, "ANP"],
  [/AJKMC|muslim conference/i, "AJKMC"],
  [/JKPP/i, "JKPP"],
  [/JKADB/i, "JKADB"],
  [/IPP|istehkam/i, "IPP"],
  [/MWM/i, "MWM"],
  [/independent|\bIND\b/i, "IND"],
];

function partyKeyOf(name: string): string {
  for (const [re, key] of PARTY_KEY_RULES) if (re.test(name)) return key;
  return "OTHER";
}

function partyColor(name: string): string {
  return PARTY_META[partyKeyOf(name)]?.color ?? "#8a9188";
}

function partyShort(name: string): string {
  return PARTY_META[partyKeyOf(name)]?.short ?? name.replace(/\(.*?\)/g, "").trim().slice(0, 9);
}

function familyOf(name: string): "PTI" | "PML-N" | "PPP" | "JUI-F" | "ANP" | "Others" {
  const k = partyKeyOf(name);
  if (k === "PTI" || k === "PTI_P") return "PTI";
  if (k === "PML_N") return "PML-N";
  if (k === "PPP") return "PPP";
  if (k === "JUI_F") return "JUI-F";
  if (k === "ANP") return "ANP";
  return "Others";
}

const TIMELINE_FAMILIES: Array<{ key: string; label: string; color: string }> = [
  { key: "PTI", label: "PTI family (incl. PTI-backed independents)", color: "#b3543c" },
  { key: "PML-N", label: "PML(N)", color: "#d6ad58" },
  { key: "PPP", label: "PPP", color: "#a8323e" },
  { key: "JUI-F", label: "JUI-F", color: "#2e7d5b" },
  { key: "ANP", label: "ANP", color: "#c23b3b" },
  { key: "Others", label: "Others (AJKMC, JKPP, JKADB, IPP, MWM, IND)", color: "#8a9188" },
];

/* ------------------------------------------------- election record helpers */

function regionOfId(id: string): string {
  if (id.startsWith("kp")) return "KP";
  if (id.startsWith("gb")) return "GB";
  if (id.startsWith("ajk")) return "AJK";
  return "—";
}

function recordType(e: Election): string {
  return typeof e.assembly === "string" && /assembly/i.test(e.assembly) ? "Assembly Election" : "Electoral Cycle";
}

function cycleTagOf(e: Election): string | null {
  return e.assembly?.match(/\(([^)]+)\)/)?.[1] ?? null;
}

function completenessOf(e: Election): { have: number; total: number } {
  const checks = [
    typeof e.date === "string" && e.date.length > 0,
    typeof e.assembly === "string" && e.assembly.length > 0,
    typeof e.total_seats === "number",
    typeof e.majority_needed === "number",
    typeof e.registered_voters === "number",
    typeof e.turnout_pct === "number",
    Array.isArray(e.parties) && e.parties.length > 0,
    typeof e.source === "string" && e.source.length > 0,
  ];
  return { have: checks.filter(Boolean).length, total: checks.length };
}

function confidenceChip(c?: string) {
  if (c === "high") return <StatusChip tone="verified">confidence: high</StatusChip>;
  if (c === "medium" || c === "low") return <StatusChip tone="pending">confidence: {c}</StatusChip>;
  return <UnknownChip label="confidence unknown" />;
}

function coerceRow(raw: Record<string, unknown>): DistrictRow | null {
  const district = typeof raw.district === "string" ? raw.district : null;
  if (!district) return null;
  const num = (k: string) => (typeof raw[k] === "number" ? (raw[k] as number) : 0);
  return {
    division: typeof raw.division === "string" ? raw.division : "—",
    district,
    seats: num("seats"),
    PTI: num("PTI"),
    JUI_F: num("JUI_F"),
    PML_N: num("PML_N"),
    PPP: num("PPP"),
    PTI_P: num("PTI_P"),
    ANP: num("ANP"),
    IND: num("IND"),
    Others: num("Others"),
  };
}

function deepRow(d: DistrictDeepRecord): DistrictRow | null {
  const p = d.politics2024;
  const district = d.district;
  if (!p || typeof p !== "object" || !district) return null;
  const num = (v: unknown) => (typeof v === "number" ? v : 0);
  return {
    division: d.division ?? "—",
    district,
    seats: num(p.seats),
    PTI: num(p.PTI),
    JUI_F: num(p.JUI_F),
    PML_N: num(p.PML_N),
    PPP: num(p.PPP),
    PTI_P: num(p.PTI_P),
    ANP: num(p.ANP),
    IND: num(p.IND),
    Others: 0,
  };
}

function leadersOf(r: DistrictRow): string[] {
  let max = 0;
  const out: string[] = [];
  for (const k of KP_PARTY_KEYS) {
    const v = r[k];
    if (v > max) {
      max = v;
      out.length = 0;
      out.push(k);
    } else if (v === max && v > 0) {
      out.push(k);
    }
  }
  return out;
}

/* ------------------------------------------------- watch register helpers */

function extractUrl(s: string): string | null {
  const m = s.match(/https?:\/\/[^\s)"']+/);
  return m ? m[0] : null;
}

function sourcesOf(r: WatchRecord): string[] {
  if (!Array.isArray(r.sources)) return [];
  return r.sources.filter((s): s is string => typeof s === "string");
}

type EventRegion = "KP" | "GB" | "AJK" | "FED" | "ANY";

function eventRegionOf(r: WatchRecord): EventRegion {
  const prov = (r.province ?? "").toUpperCase();
  if (prov === "KP" || prov === "GB" || prov === "AJK") return prov;
  if (prov === "FEDERAL") return "FED";
  const loc = (r.location ?? "").toUpperCase();
  if (loc === "KP" || loc === "GB" || loc === "AJK") return loc;
  return "ANY";
}

function eventMatchesRegion(r: WatchRecord, region: string): boolean {
  if (region === "—") return true;
  const er = eventRegionOf(r);
  return er === (region as EventRegion) || er === "FED" || er === "ANY";
}

/* ------------------------------------------------------------ small pieces */

function Sub({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

function SelectorChip({
  label,
  selected,
  onClick,
  title,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      title={title}
      className={`rounded-full border px-3 py-1 font-data text-[10px] uppercase tracking-[0.14em] transition-colors ${
        selected
          ? "border-[var(--cv-gold)] bg-[var(--cv-gold)]/12 text-[var(--cv-gold-ink)]"
          : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:border-[var(--cv-line-strong)]"
      }`}
    >
      {label}
    </button>
  );
}

/** generic probability extraction: any numeric key matching /prob/i (0..1 scale) */
function probPctOf(entry: ForecastEntry): number | null {
  const pair = Object.entries(entry).find(([k, v]) => /prob/i.test(k) && typeof v === "number");
  return pair ? Math.round((pair[1] as number) * 100) : null;
}

function ForecastCard({ entry, maxPct }: { entry: ForecastEntry; maxPct: number }) {
  const party = typeof entry.party === "string" ? entry.party : "unknown";
  const drivers = Array.isArray(entry.drivers)
    ? entry.drivers.filter((d): d is string => typeof d === "string")
    : [];
  const basis = typeof entry.basis === "string" ? entry.basis : null;
  const extras = Object.entries(entry).filter(
    ([k]) => k !== "party" && k !== "drivers" && k !== "basis" && !/prob/i.test(k)
  );
  const pct = probPctOf(entry);

  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{party}</span>
        {pct !== null ? (
          <span className="flex items-center gap-2">
            <span className="font-data text-[14px] font-bold text-[var(--cv-gold-ink)]">{pct}%</span>
            <span className="w-[90px]">
              <MiniBar value={pct} max={maxPct} tone="gold" />
            </span>
          </span>
        ) : (
          <UnknownChip label="probability unknown" />
        )}
      </div>
      {extras.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
          {extras.map(([k, v]) => (
            <span key={k} className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">
              {k}: {String(v)}
            </span>
          ))}
        </div>
      )}
      {drivers.length > 0 && (
        <ul className="mt-2 space-y-1">
          {drivers.map((d, i) => (
            <li key={i} className="flex gap-1.5 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
              <span className="mt-[6px] h-[3px] w-[3px] shrink-0 rounded-full bg-[var(--cv-gold)]" aria-hidden />
              <span>{d}</span>
            </li>
          ))}
        </ul>
      )}
      {basis && (
        <p className="mt-2 border-t border-[var(--cv-line)] pt-1.5 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
          basis: {basis}
        </p>
      )}
    </div>
  );
}

/* ---- task 9-b: per-transition backtest card ---- */
function BacktestCard({ test }: { test: BacktestTest }) {
  const rows = test.predicted ?? [];
  const maxActual = Math.max(1, ...rows.map((r) => r.actualShare ?? 0));
  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-[12.5px] font-bold leading-snug text-[var(--cv-ink)]">
          {test.targetElection ?? "target election unknown"}
          {test.targetDate ? (
            <span className="ml-2 font-data text-[10px] font-normal text-[var(--cv-ink-soft)]">{test.targetDate}</span>
          ) : null}
        </h4>
        <span className="flex flex-wrap items-center gap-2">
          <MonoTag>prior: {test.priorElection ?? "unknown"}</MonoTag>
          <span className="font-data text-[11px] font-bold text-[var(--cv-gold-ink)]">
            MAE {test.maeSeatSharePts == null ? "—" : `${test.maeSeatSharePts} pts`}
          </span>
        </span>
      </div>
      {(test.assumptions?.length ?? 0) > 0 && (
        <ul className="mt-2 space-y-1">
          {(test.assumptions ?? []).map((a, i) => (
            <li key={i} className="flex gap-1.5 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
              <span className="mt-[5px] h-[3px] w-[3px] shrink-0 rounded-full bg-[var(--cv-gold)]" aria-hidden />
              <span>{a}</span>
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 ? (
        <div className="mt-2.5 overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
          <table className="w-full min-w-[460px] text-[12px]">
            <thead>
              <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">party</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">predicted share</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">actual share</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">abs error</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.party ?? "party"}-${i}`} className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
                  <td className="px-3 py-2 font-medium text-[var(--cv-ink)]">{r.party ?? <UnknownChip label="unknown" />}</td>
                  <td className="px-3 py-2 text-right font-data text-[11px] text-[var(--cv-ink)]">
                    {r.predictedShare == null ? <UnknownChip label="unknown" /> : `${r.predictedShare}%`}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="w-[70px]">
                        <MiniBar value={r.actualShare ?? 0} max={maxActual} tone="blue" />
                      </span>
                      <span className="font-data text-[11px] text-[var(--cv-ink)]">
                        {r.actualShare == null ? <UnknownChip label="unknown" /> : `${r.actualShare}%`}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-data text-[11px] text-[var(--cv-ink-soft)]">
                    {r.absError == null ? "—" : r.absError}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-2.5">
          <HonestEmpty what="No predicted rows recorded for this transition." why="prior or target seat totals were zero" />
        </div>
      )}
      {test.dataCoverage && (
        <p className="mt-2 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">coverage: {test.dataCoverage}</p>
      )}
    </div>
  );
}

/* ------------------------------------------------- header line-art mark */

/** Gold line-art ballot / flag / mountain motif — electoral-history header, subtle, aria-hidden. */
function ElectionMark() {
  return (
    <svg viewBox="0 0 170 64" className="h-[54px] w-[142px] shrink-0 opacity-90" aria-hidden="true">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--cv-gold)" }}>
        {/* mountain range — the northern theatre */}
        <path d="M2 54 L34 20 L56 42 L84 10 L112 40 L134 26 L168 54" strokeWidth="1.6" opacity="0.75" />
        <path d="M84 10 L78 21 L84 25 L90 19 Z" strokeWidth="0.9" opacity="0.5" />
        <path d="M2 59 L30 44 L56 56 L84 40 L112 54 L140 46 L168 56" strokeWidth="0.9" opacity="0.35" />
        {/* ballot box + ballot paper mid-drop */}
        <rect x="16" y="41" width="34" height="15" rx="2" strokeWidth="1.5" />
        <path d="M25 41 h12" strokeWidth="1.5" />
        <path d="M38 21 L52 21 L58 29 L52 37 L38 37 Z" strokeWidth="1.3" opacity="0.9" />
        <path d="M42 28 l3.5 3.5 l6.5 -7.5" strokeWidth="1.3" opacity="0.9" />
        {/* pennant flag */}
        <path d="M122 52 L122 13" strokeWidth="1.5" />
        <path d="M122 13 L148 19.5 L122 27 Z" strokeWidth="1.3" opacity="0.85" />
        {/* ground ticks */}
        <path d="M12 60 h10 M152 59 h10" strokeWidth="1" opacity="0.5" />
      </g>
    </svg>
  );
}

function CardField({ label, value, gold = false }: { label: string; value: ReactNode; gold?: boolean }) {
  return (
    <div>
      <div className="font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">{label}</div>
      <div className={`mt-0.5 font-data text-[12px] font-bold leading-none ${gold ? "text-[var(--cv-gold-ink)]" : "text-[var(--cv-ink)]"}`}>
        {value === null || value === undefined ? <UnknownChip label="unknown" /> : value}
      </div>
    </div>
  );
}

/* ------------------------------------------------------- overview card (§11.1) */

function OverviewCard({
  id,
  e,
  selected,
  onSelect,
}: {
  id: string;
  e: Election;
  selected: boolean;
  onSelect: () => void;
}) {
  const year = yearOf(e.date) ?? "—";
  const region = regionOfId(id);
  const { have, total } = completenessOf(e);
  const postponed = typeof e.postponed === "string" && e.postponed.length > 0;
  const contested = typeof e.contested_seats === "number";
  const seatsLabel = contested
    ? `${e.contested_seats} of ${e.total_seats ?? "?"}`
    : typeof e.total_seats === "number"
      ? `${e.total_seats} total`
      : null;
  const tag = cycleTagOf(e);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title={`Open dossier: ${id.replace(/_/g, " ")}`}
      className={`w-full rounded-[10px] border p-3.5 text-left transition-colors ${
        selected
          ? "border-[var(--cv-gold)] bg-[var(--cv-gold)]/[0.06]"
          : postponed
            ? "border-[var(--cv-hazard)]/45 bg-[var(--cv-surface-2)]/40 hover:border-[var(--cv-line-strong)]"
            : "border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 hover:border-[var(--cv-line-strong)]"
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 rounded-[6px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/10 px-2 py-1 font-data text-[15px] font-bold leading-none text-[var(--cv-gold-ink)]">
            {year}
          </span>
          <div className="min-w-0">
            <div className="font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">
              {region} · {recordType(e)}
              {tag ? ` · ${tag}` : ""}
            </div>
            <div className="mt-0.5 truncate text-[12px] font-bold leading-snug text-[var(--cv-ink)]">
              {e.assembly ?? <UnknownChip label="assembly unknown" />}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {postponed ? (
            <span title={e.postponed}>
              <StatusChip tone="hazard">POSTPONED</StatusChip>
            </span>
          ) : (
            <StatusChip tone="verified">HELD</StatusChip>
          )}
          {selected && <MonoTag>dossier open</MonoTag>}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
        <CardField label="seats (contested/total)" value={seatsLabel} />
        <CardField
          label="registered voters"
          value={e.registered_voters === undefined ? null : fmtNum(e.registered_voters)}
        />
        <CardField
          label="turnout"
          value={e.turnout_pct === undefined ? <UnknownChip label="not on file" /> : `${e.turnout_pct}%`}
        />
        <CardField
          label="majority needed"
          gold
          value={e.majority_needed === undefined ? null : `${e.majority_needed}`}
        />
      </div>

      {postponed && (
        <p className="mt-2 rounded-[6px] border border-[var(--cv-hazard)]/30 bg-[var(--cv-hazard)]/[0.07] px-2 py-1.5 text-[10px] leading-snug text-[var(--cv-ink)]">
          <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">postponed&nbsp;</span>
          {e.postponed}
        </p>
      )}
      {e.key_change && (
        <p className="mt-1.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
          <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">key change&nbsp;</span>
          {e.key_change}
        </p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <StatusChip tone={have === total ? "verified" : "pending"}>
          {have}/{total} KEY FIELDS
        </StatusChip>
        {e.source ? (
          <span title={e.source}>
            <StatusChip tone="verified">DOCS ON FILE</StatusChip>
          </span>
        ) : (
          <UnknownChip label="no document trail" />
        )}
      </div>
    </button>
  );
}

/* ---------------------------------------------------- detail pieces (§11.2) */

function EnvRow({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2">
      <div className="font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{label}</div>
      <p className="mt-1 text-[11.5px] leading-snug text-[var(--cv-ink)]">{text}</p>
    </div>
  );
}

function MajorityMeter({ e }: { e: Election }) {
  const denom = e.contested_seats ?? e.total_seats ?? null;
  const majority = e.majority_needed ?? null;
  const parties = [...(e.parties ?? [])].sort((a, b) => (b.seats_won ?? 0) - (a.seats_won ?? 0));
  const top = parties[0];
  if (!denom || !majority || !top) {
    return (
      <div className="mt-3 flex items-center gap-2">
        <MonoTag>majority meter</MonoTag>
        <UnknownChip label="majority line / denominator not on file" />
      </div>
    );
  }
  return (
    <div className="mt-3">
      <div className="relative h-[14px] rounded-[4px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]">
        <div
          className="absolute inset-y-0 left-0 rounded-[4px]"
          style={{ width: `${Math.min(100, ((top.seats_won ?? 0) / denom) * 100)}%`, background: partyColor(top.party), opacity: 0.7 }}
        />
        <div
          className="absolute inset-y-[-4px] w-[2px] rounded"
          style={{ left: `${Math.min(100, (majority / denom) * 100)}%`, background: "var(--cv-gold)" }}
          title={`majority line: ${majority} of ${denom}`}
        />
      </div>
      <div className="mt-1.5 flex flex-wrap justify-between gap-2 font-data text-[9.5px]">
        <span className="text-[var(--cv-ink-soft)]">
          largest bloc — {top.party}: <span className="font-bold text-[var(--cv-ink)]">{top.seats_won}</span>
        </span>
        <span className="text-[var(--cv-gold)]">majority line {majority} of {denom}</span>
      </div>
    </div>
  );
}

function ResultsTable({ e }: { e: Election }) {
  const parties = [...(e.parties ?? [])].sort((a, b) => (b.seats_won ?? 0) - (a.seats_won ?? 0));
  const maxSeats = Math.max(1, ...parties.map((p) => p.seats_won ?? 0));
  const maxVote = Math.max(1, ...parties.map((p) => p.vote_pct ?? 0));
  if (parties.length === 0) {
    return <HonestEmpty what="No party result rows on file for this cycle." why="parties array missing from the election record" />;
  }
  return (
    <div className="overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
      <table className="w-full min-w-[640px] text-[12px]">
        <thead>
          <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
            <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">party</th>
            <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">seats</th>
            <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">votes</th>
            <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">vote share</th>
          </tr>
        </thead>
        <tbody>
          {parties.map((p) => (
            <tr key={p.party} className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
              <td className="px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="h-[9px] w-[9px] shrink-0 rounded-[2px]" style={{ background: partyColor(p.party) }} aria-hidden />
                  <span className="font-medium text-[var(--cv-ink)]">{p.party}</span>
                  {p.cm && <StatusChip tone="gold">CM</StatusChip>}
                </div>
                {(p.general !== undefined || p.women !== undefined || p.technocrat !== undefined) && (
                  <div className="mt-0.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                    {[
                      p.general !== undefined ? `general ${p.general}` : null,
                      p.women !== undefined ? `women ${p.women}` : null,
                      p.technocrat !== undefined ? `technocrat ${p.technocrat}` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                )}
                {p.note && <div className="mt-0.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{p.note}</div>}
              </td>
              <td className="px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 shrink-0 font-data text-[11.5px] font-bold text-[var(--cv-ink)]">{p.seats_won}</span>
                  <span className="w-[90px]">
                    <MiniBar value={p.seats_won} max={maxSeats} tone="gold" />
                  </span>
                </div>
              </td>
              <td className="px-3 py-2 text-right">
                {p.votes === undefined ? <UnknownChip label="unknown" /> : <span className="font-data text-[11px] text-[var(--cv-ink)]">{fmtNum(p.votes)}</span>}
              </td>
              <td className="px-3 py-2 text-right">
                {p.vote_pct === undefined ? (
                  <UnknownChip label="unknown" />
                ) : (
                  <div className="flex items-center justify-end gap-2">
                    <span className="w-[80px]">
                      <MiniBar value={p.vote_pct} max={maxVote} tone="blue" />
                    </span>
                    <span className="font-data text-[11px] text-[var(--cv-ink)]">{p.vote_pct}%</span>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TurnoutVisual({ e }: { e: Election }) {
  const pct = typeof e.turnout_pct === "number" ? e.turnout_pct : null;
  const ratio =
    typeof e.ballots_cast === "number" && typeof e.registered_voters === "number" && e.registered_voters > 0
      ? Math.round((e.ballots_cast / e.registered_voters) * 1000) / 10
      : null;
  return (
    <div>
      <Sub>TURNOUT — VERIFIED RECORD</Sub>
      {pct !== null ? (
        <>
          <div className="flex items-baseline gap-2">
            <span className="font-data text-[32px] font-bold leading-none text-[var(--cv-gold-ink)]">{pct}%</span>
            <MonoTag>of registered voters</MonoTag>
          </div>
          <div className="mt-2.5 h-[10px] overflow-hidden rounded-full bg-[var(--cv-surface-2)]">
            <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: scaleGreenAmber(pct / 100) }} />
          </div>
          <div className="mt-1 flex justify-between font-data text-[9px] text-[var(--cv-grey)]">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100%</span>
          </div>
        </>
      ) : (
        <HonestEmpty
          what="No turnout_pct on file for this cycle."
          why="the register files ballot counts instead of a turnout percentage"
        />
      )}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <CardField label="registered voters" value={e.registered_voters === undefined ? null : fmtNum(e.registered_voters)} />
        <CardField
          label="ballots cast"
          value={
            e.ballots_cast === undefined ? (
              <UnknownChip label="not on file" />
            ) : (
              <span title={ratio !== null ? `computed: ballots / registered = ${ratio}%` : undefined}>{fmtNum(e.ballots_cast)}</span>
            )
          }
        />
      </div>
      {e.registered_turnout_note && (
        <p className="mt-2.5 border-l-2 border-[var(--cv-gold)]/50 pl-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
          <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">turnout record&nbsp;</span>
          {e.registered_turnout_note}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------- district heat grid (§11.3, KP) */

function DistrictBreakdown({ row }: { row: DistrictRow }) {
  const entries = KP_PARTY_KEYS.filter((k) => row[k] > 0)
    .map((k) => ({ k, v: row[k] }))
    .sort((a, b) => b.v - a.v);
  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-[12.5px] font-bold text-[var(--cv-ink)]">{row.district}</h4>
        <MonoTag>{row.division} division · {row.seats} seats</MonoTag>
      </div>
      <div className="mt-2 space-y-1.5">
        {entries.map(({ k, v }) => (
          <div key={k} className="flex items-center gap-2">
            <span className="w-14 shrink-0 font-data text-[10px] text-[var(--cv-ink-soft)]">{PARTY_META[k]?.short ?? k}</span>
            <span className="relative h-[7px] min-w-[52px] flex-1 overflow-hidden rounded-full bg-[var(--cv-surface-2)]">
              <span
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${row.seats > 0 ? (v / row.seats) * 100 : 0}%`, background: PARTY_META[k]?.color ?? "#8a9188" }}
              />
            </span>
            <span className="w-5 shrink-0 text-right font-data text-[10.5px] font-bold text-[var(--cv-ink)]">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DistrictsTable({ rows, totalRow }: { rows: DistrictRow[]; totalRow: DistrictRow | null }) {
  return (
    <div className="mt-3 overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
      <table className="w-full min-w-[760px] text-[11.5px]">
        <thead>
          <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
            <th className="px-2.5 py-2 font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">district</th>
            <th className="px-2.5 py-2 font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">division</th>
            <th className="px-2.5 py-2 text-right font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">seats</th>
            {KP_PARTY_KEYS.map((k) => (
              <th key={k} className="px-2.5 py-2 text-right font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                {PARTY_META[k]?.short ?? k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.district} className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
              <td className="px-2.5 py-1.5 font-medium text-[var(--cv-ink)]">{r.district}</td>
              <td className="px-2.5 py-1.5 text-[var(--cv-ink-soft)]">{r.division}</td>
              <td className="px-2.5 py-1.5 text-right font-data font-bold text-[var(--cv-ink)]">{r.seats}</td>
              {KP_PARTY_KEYS.map((k) => (
                <td key={k} className={`px-2.5 py-1.5 text-right font-data ${r[k] > 0 ? "text-[var(--cv-ink)]" : "text-[var(--cv-grey)]"}`}>
                  {r[k] || "·"}
                </td>
              ))}
            </tr>
          ))}
          {totalRow && (
            <tr className="border-t border-[var(--cv-line-strong)] bg-[var(--cv-gold)]/[0.06]">
              <td className="px-2.5 py-2 font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-gold-ink)]">register total row</td>
              <td className="px-2.5 py-2" />
              <td className="px-2.5 py-2 text-right font-data font-bold text-[var(--cv-gold-ink)]">{totalRow.seats}</td>
              {KP_PARTY_KEYS.map((k) => (
                <td key={k} className="px-2.5 py-2 text-right font-data font-bold text-[var(--cv-gold-ink)]">
                  {totalRow[k]}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function HeatGrid({
  rows,
  crossCheckRow,
  selected,
  onSelect,
}: {
  rows: DistrictRow[];
  crossCheckRow: DistrictRow | null;
  selected: string | null;
  onSelect: (name: string) => void;
}) {
  const divisions: Array<{ name: string; items: DistrictRow[] }> = [];
  for (const r of rows) {
    const bucket = divisions.find((d) => d.name === r.division);
    if (bucket) bucket.items.push(r);
    else divisions.push({ name: r.division, items: [r] });
  }
  const sums: Record<string, number> = {};
  for (const k of KP_PARTY_KEYS) sums[k] = 0;
  for (const r of rows) for (const k of KP_PARTY_KEYS) sums[k] += r[k];
  const mismatches = crossCheckRow ? KP_PARTY_KEYS.filter((k) => Number(crossCheckRow[k] ?? 0) !== sums[k]) : null;
  const present = KP_PARTY_KEYS.filter((k) => sums[k] > 0);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <MonoTag>schematic grid — tile adjacency is not geographic; official boundaries in Intelligence Map</MonoTag>
        {mismatches === null ? (
          <UnknownChip label="register total row not on file — cross-check skipped" />
        ) : mismatches.length === 0 ? (
          <StatusChip tone="verified">REGISTER CROSS-CHECK PASSED</StatusChip>
        ) : (
          <span title={`mismatched keys: ${mismatches.join(", ")}`}>
            <StatusChip tone="hazard">CROSS-CHECK MISMATCH ({mismatches.length} KEYS)</StatusChip>
          </span>
        )}
      </div>
      <div className="space-y-3">
        {divisions.map((div) => (
          <div key={div.name}>
            <div className="mb-1.5 flex items-center gap-2">
              <span className="h-[2px] w-3 rounded bg-[var(--cv-line-strong)]" />
              <span className="font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">{div.name} division</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
              {div.items.map((r) => {
                const leaders = leadersOf(r);
                const tie = leaders.length > 1;
                const lead = leaders[0] ?? "";
                const color = PARTY_META[lead]?.color ?? "#8a9188";
                const isSel = selected === r.district;
                return (
                  <button
                    key={r.district}
                    type="button"
                    onClick={() => onSelect(r.district)}
                    aria-pressed={isSel}
                    title={`${r.district} (${r.division}) — ${r.seats} seats · ${
                      tie
                        ? `TIE ${leaders.map((k) => PARTY_META[k]?.short ?? k).join(" / ")}`
                        : `${PARTY_META[lead]?.short ?? lead} ${r[lead] ?? 0}/${r.seats}`
                    } · ${KP_PARTY_KEYS.map((k) => (r[k] > 0 ? `${PARTY_META[k]?.short ?? k} ${r[k]}` : null)).filter(Boolean).join(", ")}`}
                    className={`rounded-[7px] border px-2 py-1.5 text-left transition-all ${
                      isSel ? "border-[var(--cv-gold)] ring-1 ring-[var(--cv-gold)]/50" : tie ? "border-dashed border-[var(--cv-line-strong)]" : ""
                    } ${!isSel && !tie ? "hover:brightness-110" : ""}`}
                    style={
                      tie
                        ? { background: "var(--cv-surface-2)" }
                        : { background: `${color}26`, borderColor: `${color}55`, borderLeft: `3px solid ${color}` }
                    }
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[10.5px] font-semibold text-[var(--cv-ink)]">{r.district}</span>
                      <span className="font-data text-[9px] text-[var(--cv-ink-soft)]">{r.seats}</span>
                    </div>
                    <div
                      className="mt-0.5 font-data text-[9px] font-bold leading-none"
                      style={{ color: tie ? "var(--cv-gold)" : color }}
                    >
                      {tie
                        ? `TIE ${leaders.map((k) => PARTY_META[k]?.short ?? k).join("/")}`
                        : `${PARTY_META[lead]?.short ?? lead} ${r[lead] ?? 0}/${r.seats}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[var(--cv-line)] pt-2.5">
        {present.map((k) => {
          const leads = rows.filter((r) => leadersOf(r).includes(k)).length;
          return (
            <span key={k} className="flex items-center gap-1.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
              <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: PARTY_META[k]?.color ?? "#8a9188" }} aria-hidden />
              {PARTY_META[k]?.short ?? k} — leads {leads} {leads === 1 ? "district" : "districts"} · {sums[k]} seats
            </span>
          );
        })}
        <span className="font-data text-[9px] text-[var(--cv-grey)]">ties counted in each tied party lead count</span>
      </div>
    </div>
  );
}

/* ------------------------------------- vote-share vs seat-share chart (§11.3) */

type TipProps = { active?: boolean; payload?: Array<{ payload?: unknown; value?: unknown; name?: unknown; color?: string }>; label?: string | number };

function GapTip({ active, payload }: TipProps) {
  if (!active || !payload?.length) return null;
  const p = (payload[0]?.payload ?? {}) as Partial<GapPoint>;
  return (
    <div className="rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="text-[12px] font-bold text-[var(--cv-ink)]">{p.party ?? "unknown"}</div>
      <div className="mt-1 font-data text-[11px] text-[var(--cv-gold)]">
        vote {p.vote ?? "—"}% → seats {p.seats ?? "—"} ({p.seat ?? "—"}% of denominator)
      </div>
      {typeof p.votes === "number" && (
        <div className="font-data text-[10px] text-[var(--cv-ink-soft)]">{fmtNum(p.votes)} votes cast</div>
      )}
    </div>
  );
}

function GapDot(props: { cx?: number; cy?: number; payload?: unknown }) {
  const { cx, cy } = props;
  const p = props.payload as GapPoint | undefined;
  if (typeof cx !== "number" || typeof cy !== "number" || !p) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={7} fill={p.color} fillOpacity={0.85} stroke="#0d1521" strokeWidth={1.2} />
      <circle cx={cx} cy={cy} r={2.2} fill="#0d1521" opacity={0.6} />
    </g>
  );
}

function VoteSeatGap({ e }: { e: Election }) {
  const parties = e.parties ?? [];
  const denominator = e.contested_seats ?? e.total_seats ?? null;
  const plottable = parties.filter((p) => typeof p.vote_pct === "number" && typeof p.seats_won === "number");
  const excluded = parties.filter((p) => typeof p.vote_pct !== "number");

  if (!denominator || plottable.length === 0) {
    return (
      <HonestEmpty
        what="Vote-seat gap plot unavailable for this cycle."
        why={
          denominator
            ? "no party vote counts on file — the record is seats-only"
            : "no seat denominator (contested or total seats) on file"
        }
      />
    );
  }

  const points: GapPoint[] = plottable.map((p) => ({
    party: p.party,
    vote: p.vote_pct as number,
    seat: Math.round(((p.seats_won / denominator) * 100) * 10) / 10,
    seats: p.seats_won,
    votes: typeof p.votes === "number" ? p.votes : null,
    color: partyColor(p.party),
  }));
  const dMax = Math.max(1, ...points.map((p) => Math.max(p.vote, p.seat))) * 1.12;

  return (
    <div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 12, right: 18, bottom: 26, left: 6 }}>
            <CartesianGrid stroke={LINE} strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey="vote"
              name="vote share"
              domain={[0, Math.ceil(dMax)]}
              tick={{ fontSize: 10, fill: GREY }}
              tickLine={false}
              stroke={LINE}
              label={{ value: "vote share % (of valid votes, as filed)", position: "insideBottom", offset: -14, fontSize: 9.5, fill: GREY }}
            />
            <YAxis
              type="number"
              dataKey="seat"
              name="seat share"
              domain={[0, Math.ceil(dMax)]}
              tick={{ fontSize: 10, fill: GREY }}
              tickLine={false}
              stroke={LINE}
              label={{ value: "seat share %", angle: -90, position: "insideLeft", offset: 12, fontSize: 9.5, fill: GREY }}
            />
            <Tooltip content={<GapTip />} />
            <ReferenceLine segment={[{ x: 0, y: 0 }, { x: dMax, y: dMax }]} stroke={GOLD} strokeDasharray="6 4" />
            <Scatter data={points} shape={<GapDot />} isAnimationActive={false} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
        <span className="flex items-center gap-1.5">
          <span className="h-[2px] w-5" style={{ background: `repeating-linear-gradient(90deg, ${GOLD} 0 6px, transparent 6px 10px)` }} aria-hidden />
          parity line — above it, seats out-run votes; below it, votes stranded by first-past-the-post
        </span>
        <span>seat share = seats_won / {denominator} {e.contested_seats ? "(contested general seats)" : "(total seats as filed)"}</span>
      </div>
      {excluded.length > 0 && (
        <p className="mt-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
          <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">excluded from plot (honest gap)&nbsp;</span>
          {excluded.map((p) => `${p.party}${p.note ? ` — ${p.note}` : " — no vote count on file"}`).join("; ")}.
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        {points.map((p, i) => (
          <span key={`${p.party}-${i}`} className="flex items-center gap-1.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} aria-hidden />
            {partyShort(p.party)} {p.vote}% / {p.seat}%
          </span>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------- cross-cycle charts (§11.3, panel 3) */

function TimelineTip({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null;
  const rows = payload.filter((p) => Number(p.value) > 0);
  if (rows.length === 0) return null;
  return (
    <div className="rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">{label} — seats won</div>
      <div className="mt-1 space-y-0.5">
        {rows.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-4 font-data text-[10.5px] text-[var(--cv-ink)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[2px]" style={{ background: p.color ?? "#8a9188" }} aria-hidden />
              {String(p.name)}
            </span>
            <span>{String(p.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PartyTimelineChart({
  data,
}: {
  data: Array<Record<string, string | number>>;
}) {
  if (data.length === 0) {
    return <HonestEmpty what="No elections with party result rows on file." why="parties arrays empty across the register" />;
  }
  return (
    <div>
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -14 }} barGap={1.5} barCategoryGap="18%">
            <CartesianGrid stroke={LINE} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 9.5, fill: GREY }} interval={0} stroke={LINE} tickLine={false} />
            <YAxis tick={{ fontSize: 9.5, fill: GREY }} stroke={LINE} tickLine={false} allowDecimals={false} />
            <Tooltip content={<TimelineTip />} cursor={{ fill: "rgba(212,166,86,0.06)" }} />
            {TIMELINE_FAMILIES.map((f) => (
              <Bar key={f.key} dataKey={f.key} name={f.label} fill={f.color} radius={[2, 2, 0, 0]} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        {TIMELINE_FAMILIES.map((f) => (
          <span key={f.key} className="flex items-center gap-1.5 font-data text-[9px] text-[var(--cv-ink-soft)]">
            <span className="h-2 w-2 rounded-[2px]" style={{ background: f.color }} aria-hidden />
            {f.label}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
        <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">normalization note&nbsp;</span>
        family grouping is a platform chart convention, not party registration data: PTI family = PTI, PTI (as independents),
        PTI-backed independents and PTI-P. GB 2020 and GB 2026 records are seats-only (no vote layer on file); AJK 2026 PTI
        is zero via the recorded boycott.
      </p>
    </div>
  );
}

function TurnoutCompare({
  rows,
  gaps,
}: {
  rows: Array<{ label: string; pct: number }>;
  gaps: Array<{ label: string; note?: string }>;
}) {
  const max = Math.max(1, ...rows.map((r) => r.pct));
  return (
    <div>
      <div className="space-y-2.5">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[var(--cv-ink)]">{r.label}</span>
              <span className="font-data text-[11px] font-bold text-[var(--cv-gold-ink)]">{r.pct}%</span>
            </div>
            <div className="mt-1 h-[9px] overflow-hidden rounded-full bg-[var(--cv-surface-2)]">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.max(3, (r.pct / max) * 100)}%`, background: scaleGreenAmber(r.pct / 100) }}
              />
            </div>
          </div>
        ))}
        {gaps.map((g) => (
          <div key={g.label} className="rounded-[8px] border border-dashed border-[var(--cv-unknown)]/40 px-3 py-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[var(--cv-ink)]">{g.label}</span>
              <UnknownChip label="turnout_pct not on file" />
            </div>
            {g.note && <p className="mt-1 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">{g.note}</p>}
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
        <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">reading note&nbsp;</span>
        turnout definitions differ across cycles (registered-roll turnout vs ballot counts) — see the comparison caveats panel
        before ranking these bars.
      </p>
    </div>
  );
}

/* ------------------------------------------------- event cards (§11.2 events) */

function EventSources({ sources }: { sources: string[] }) {
  if (sources.length === 0) return <UnknownChip label="no source lines on record" />;
  return (
    <ul className="mt-2 space-y-1">
      {sources.map((s, i) => {
        const url = extractUrl(s);
        return (
          <li key={i} className="flex items-start gap-1.5 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 text-[var(--cv-gold)] transition-colors hover:text-[var(--cv-gold-bright)]"
                title={`Open external source: ${url}`}
              >
                <ExternalLink className="mt-[2px] h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{s}</span>
              </a>
            ) : (
              <>
                <FileText className="mt-[2px] h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{s}</span>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function EventCard({ r, near }: { r: WatchRecord; near: boolean }) {
  const sources = sourcesOf(r);
  return (
    <div
      className={`rounded-[8px] border p-3 ${
        near
          ? "border-[var(--cv-gold)]/45 bg-[var(--cv-gold)]/[0.05]"
          : "border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-data text-[11px] font-bold text-[var(--cv-gold-ink)]">{r.date ?? "date unknown"}</span>
            {near && <StatusChip tone="gold">±6 MO WINDOW</StatusChip>}
            <MonoTag>{r.province ?? r.location ?? "region unfiled"}</MonoTag>
          </div>
          <h4 className="mt-1 text-[12.5px] font-bold leading-snug text-[var(--cv-ink)]">{r.title ?? "untitled event"}</h4>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {confidenceChip(r.confidence)}
          {typeof r.sourceCount === "number" && <MonoTag>{r.sourceCount} source{r.sourceCount === 1 ? "" : "s"}</MonoTag>}
        </div>
      </div>
      {r.description && <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--cv-ink)]">{r.description}</p>}
      <EventSources sources={sources} />
      {(r.provenance || r.retrieved) && (
        <p className="mt-2 font-data text-[9px] uppercase tracking-[0.08em] text-[var(--cv-grey)]">
          {r.provenance ? `provenance · ${r.provenance}` : ""}
          {r.provenance && r.retrieved ? " · " : ""}
          {r.retrieved ? `retrieved ${r.retrieved}` : ""}
        </p>
      )}
    </div>
  );
}

function EventRegisterRow({ r }: { r: WatchRecord }) {
  return (
    <details className="group rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/30 open:bg-[var(--cv-surface-2)]/50">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-3 py-2 marker:content-none">
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-data text-[10.5px] font-bold text-[var(--cv-gold-ink)]">{r.date ?? "date unknown"}</span>
          <span className="truncate text-[11.5px] font-medium text-[var(--cv-ink)]">{r.title ?? "untitled event"}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <MonoTag>{r.province ?? r.location ?? "region unfiled"}</MonoTag>
          {confidenceChip(r.confidence)}
        </span>
      </summary>
      <div className="border-t border-[var(--cv-line)] px-3 py-2.5">
        <EventCard r={r} near={false} />
      </div>
    </details>
  );
}

/* -------------------------------------------------- forecast weights (§11.4) */

const MODEL_WEIGHTS: Array<{ label: string; pct: number }> = [
  { label: "last verified seat shares", pct: 50 },
  { label: "incumbency status", pct: 20 },
  { label: "by-election & momentum indicators", pct: 20 },
  { label: "national alignment", pct: 10 },
];

function ModelWeights() {
  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MonoTag>model weights — disclosed</MonoTag>
        <span className="font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">
          standing: model estimate — not a guaranteed winner
        </span>
      </div>
      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
        {MODEL_WEIGHTS.map((w) => (
          <div key={w.label} className="flex items-center gap-2">
            <span className="w-44 shrink-0 truncate font-data text-[10px] text-[var(--cv-ink-soft)]" title={w.label}>
              {w.label}
            </span>
            <span className="w-[80px]">
              <MiniBar value={w.pct} max={100} tone="gold" />
            </span>
            <span className="font-data text-[10.5px] font-bold text-[var(--cv-gold-ink)]">{w.pct}%</span>
          </div>
        ))}
      </div>
      <p className="mt-2 font-data text-[9px] leading-snug text-[var(--cv-grey)]">
        weights as disclosed in forecast.json meta.methodology — verbatim text below. Outputs recompute every 57-minute CIVITAS cycle.
      </p>
    </div>
  );
}

/* -------------------------------------------- comparison caveats (§11.4) */

const CAVEATS: Array<{ head: string; body: string; src: string }> = [
  {
    head: "Seat layers are not like-for-like across assemblies",
    body:
      "KP 2024 files 115 contested general seats of 145; GB files 33 general seats (women/technocrat entries nominated outside the direct count); AJK files a 53-seat house where party totals include reserved entries — PML(N) 31 = 25 general + 3 women + 3 technocrat in 2026. Majority lines differ by design: 73 / 17 / 27 (2021 record).",
    src: "elections.json contested_seats, total_seats, majority_needed, party general/women/technocrat splits",
  },
  {
    head: "Turnout definitions differ across cycles",
    body:
      "KP 2024, GB 2020, GB 2026 and AJK 2021 file a turnout_pct against registered voters (39.5 / 48.12 / 57.69 / 61.3). AJK 2026 files ballot counts instead — valid 1,473,980; rejected 26,980; cast 1,500,960 — with no turnout_pct on file. Cross-cycle turnout ranking is therefore not a like-for-like measurement.",
    src: "elections.json turnout_pct / registered_turnout_note fields, verbatim",
  },
  {
    head: "Electoral rolls were re-delimited between cycles",
    body:
      "The 2023 digital census results (KP 40.86m; GB 1.71m) were approved 5 Aug 2023 and drove delimitation for the 2024 elections. GB registered voters grew 745,362 (2020) to 960,496 (2026) across that re-roll — seat-to-voter ratios are not comparable across the boundary version.",
    src: "watch.json watch-tl-13 (PBS/CCI approval, delimitation for 2024); elections.json registered_voters",
  },
  {
    head: "Postponed and caretaker segments",
    body:
      "GB: poll originally scheduled 24 Jan 2026 was postponed (weather/budget); caretaker CM Justice (retd) Yar Muhammad was appointed 24 Nov 2025 (oath 26 Nov; 12-minister cabinet 6 Jan 2026) until the fresh schedule of 11 Apr 2026 and the 7 Jun 2026 poll (re-polling in some constituencies 12 Jul). AJK 2026: one Poonch-Sudhnoti constituency was postponed — 38 of 39 general seats returned at extraction time.",
    src: "elections.json gb_2026.caretaker_period and ajk_2026.postponed — verbatim",
  },
  {
    head: "Ticket changes, not party changes",
    body:
      "PTI contested KP 2024 on independent tickets after the bat-symbol ruling, and boycotted AJK 2026 outright; GB 2026 seats include one PTI-backed independent. Cross-cycle party charts here group such records as the PTI family — the normalization is labelled on the chart, not part of party registration data.",
    src: "elections.json meta.note; ajk_2026 PTI boycott note; gb_2026 parties",
  },
  {
    head: "District-level layer exists only for KP 2024",
    body:
      "District aggregates are ECP district-of-constituency aggregations, not official district-wise gazette totals; GB/AJK district seat mapping was not published on file this session (only government-alignment notes for four districts). The heat grid is therefore KP-only and marked schematic.",
    src: "elections.json meta.note; district_deep.json whoRules basis fields",
  },
  {
    head: "Governing status can diverge from seat records",
    body:
      "KP: Governor's Rule imposed 11 Oct 2026 (extended 8 Dec 2026 to 11 Feb 2027) removes the executive but not the recorded 93/115 seat distribution; GB: PPP governs with 15/33, below the 17-seat majority line, against a declared PML(N)+IPP bloc of 31. Status fields are rendered verbatim in each dossier.",
    src: "elections.json status_dec2026 fields (kp_2024_general, gb_2026)",
  },
];

function CaveatsPanel() {
  return (
    <div className="space-y-2.5">
      <p className="text-[11px] leading-snug text-[var(--cv-ink-soft)]">
        These cycles differ in boundary versions, assembly compositions, turnout definitions and continuity breaks. Read before
        any cross-cycle comparison on this page.
      </p>
      <div className="grid gap-2 lg:grid-cols-2">
        {CAVEATS.map((c) => (
          <div key={c.head} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
            <h4 className="text-[12px] font-bold leading-snug text-[var(--cv-ink)]">{c.head}</h4>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--cv-ink-soft)]">{c.body}</p>
            <p className="mt-1.5 border-t border-[var(--cv-line)] pt-1.5 font-data text-[9px] leading-snug text-[var(--cv-grey)]">
              source · {c.src}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- main component */

export default function ElectionsModule() {
  const [electionsFile, setElectionsFile] = useState<Record<string, unknown> | null>(null);
  const [forecast, setForecast] = useState<ForecastFile | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [regionTab, setRegionTab] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  /* supplementary registers — non-fatal: their panels degrade honestly */
  const [watch, setWatch] = useState<WatchFile | null>(null);
  const [watchFailed, setWatchFailed] = useState(false);
  const [districtDeep, setDistrictDeep] = useState<DistrictDeepFile | null>(null);
  const [districtDeepFailed, setDistrictDeepFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [e, f] = await Promise.all([
          fetchJson<Record<string, unknown>>("/data/elections.json"),
          fetchJson<ForecastFile>("/data/forecast.json"),
        ]);
        if (cancelled) return;
        setElectionsFile(e);
        setForecast(f);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    fetchJson<WatchFile>("/data/watch.json")
      .then((d) => {
        if (!cancelled) setWatch(d);
      })
      .catch(() => {
        if (!cancelled) setWatchFailed(true);
      });
    fetchJson<DistrictDeepFile>("/data/district_deep.json")
      .then((d) => {
        if (!cancelled) setDistrictDeep(d);
      })
      .catch(() => {
        if (!cancelled) setDistrictDeepFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---- task 9-b: lazy backtest view — fetched only when toggled visible ---- */
  const [btOpen, setBtOpen] = useState(false);
  const [btData, setBtData] = useState<BacktestFile | null>(null);
  const [btLoading, setBtLoading] = useState(false);
  const [btError, setBtError] = useState(false);

  useEffect(() => {
    if (!btOpen || btData || btLoading) return;
    let cancelled = false;
    const t = setTimeout(() => {
      setBtLoading(true);
      fetchJson<BacktestFile>("/api/civitas/backtest")
        .then((d) => {
          if (!cancelled) setBtData(d);
        })
        .catch(() => {
          if (!cancelled) setBtError(true);
        })
        .finally(() => {
          if (!cancelled) setBtLoading(false);
        });
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [btOpen, btData, btLoading]);

  /* district-tile selection — falls back to the largest district when the election changes */
  const [selDistrict, setSelDistrict] = useState<string | null>(null);

  if (failed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="elections.json / forecast.json could not be loaded — the elections engine is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!electionsFile || !forecast) return <Loading what="elections & forecast engine" />;

  const eMeta = (electionsFile.meta ?? {}) as { retrieved?: string; retrieval_method?: string; note?: string };
  /* kp_governors_rule_2026 is a constitutional-status record, not an election —
     it renders in the timeline and Intel Map tenure windows instead (a HELD chip
     here would misrepresent it). */
  const ids = Object.keys(electionsFile).filter((k) => k !== "meta" && k !== "kp_governors_rule_2026");
  const records = ids
    .map((id) => ({ id, e: (electionsFile[id] ?? {}) as Election }))
    .sort((a, b) => tsOf(a.e.date ?? undefined) - tsOf(b.e.date ?? undefined));
  const preferred = ids.includes("kp_2024_general") ? "kp_2024_general" : ids[0];
  const activeId = sel && ids.includes(sel) ? sel : preferred;
  const activeRec = records.find((r) => r.id === activeId);
  const active = activeRec?.e;
  const activeRegion = activeId ? regionOfId(activeId) : "—";

  /* ---- district layer (KP 2024 primary; district_deep fallback) ---- */
  const rawDistricts = active?.districts ?? [];
  let districtRows = rawDistricts
    .map(coerceRow)
    .filter((r): r is DistrictRow => r !== null && r.district !== "Total");
  const totalRowRaw = rawDistricts.map(coerceRow).find((r) => r !== null && r.district === "Total") ?? null;
  const totalRow: DistrictRow | null =
    totalRowRaw ??
    (districtRows.length === 0
      ? null
      : ({
          division: "register total row (computed)",
          district: "Total",
          seats: districtRows.reduce((s, r) => s + r.seats, 0),
          PTI: districtRows.reduce((s, r) => s + r.PTI, 0),
          JUI_F: districtRows.reduce((s, r) => s + r.JUI_F, 0),
          PML_N: districtRows.reduce((s, r) => s + r.PML_N, 0),
          PPP: districtRows.reduce((s, r) => s + r.PPP, 0),
          PTI_P: districtRows.reduce((s, r) => s + r.PTI_P, 0),
          ANP: districtRows.reduce((s, r) => s + r.ANP, 0),
          IND: districtRows.reduce((s, r) => s + r.IND, 0),
          Others: districtRows.reduce((s, r) => s + r.Others, 0),
        } as DistrictRow));
  if (districtRows.length === 0 && districtDeep && activeRegion === "KP") {
    districtRows = (districtDeep.districts ?? [])
      .filter((d) => d.region === "KP")
      .map(deepRow)
      .filter((r): r is DistrictRow => r !== null);
  }
  districtRows = [...districtRows].sort((a, b) => b.seats - a.seats || a.district.localeCompare(b.district));
  const focusDistrict =
    districtRows.find((r) => r.district === selDistrict) ?? districtRows[0] ?? null;

  /* ---- GB/AJK district-level hints from district_deep.json (whoRules) ---- */
  const districtHints = (districtDeep?.districts ?? []).filter(
    (d) => d.region === activeRegion && d.whoRules?.party
  );

  /* ---- watch register: electoral-type events ---- */
  const electoralRecords = (watch?.records ?? []).filter(
    (r) => r.eventType === "electoral" && typeof r.date === "string" && parseEventDate(r.date) !== null
  );
  const regionalEvents = electoralRecords.filter((r) => eventMatchesRegion(r, activeRegion));
  const targetIdx = monthIdxOf(active?.date ?? undefined);
  const nearWindowEvents = regionalEvents
    .filter((r) => {
      const idx = monthIdxOf(r.date);
      return targetIdx !== null && idx !== null && Math.abs(idx - targetIdx) <= 6;
    })
    .sort((a, b) => tsOf(b.date) - tsOf(a.date));
  const priorContext = regionalEvents
    .filter((r) => tsOf(r.date) < tsOf(active?.date ?? undefined))
    .sort((a, b) => tsOf(b.date) - tsOf(a.date))
    .slice(0, 2);
  const fullRegister = [...regionalEvents].sort((a, b) => tsOf(b.date) - tsOf(a.date));

  /* ---- cross-cycle analytics data ---- */
  const timelineData = records
    .filter((r) => Array.isArray(r.e.parties) && r.e.parties.length > 0)
    .map((r) => {
      const row: Record<string, string | number> = { name: `${regionOfId(r.id)} ${yearOf(r.e.date) ?? "—"}` };
      for (const f of TIMELINE_FAMILIES) row[f.key] = 0;
      for (const p of r.e.parties ?? []) {
        const fam = familyOf(p.party);
        row[fam] = (typeof row[fam] === "number" ? row[fam] : 0) + (p.seats_won ?? 0);
      }
      return row;
    });
  const turnoutRows = records
    .filter((r) => typeof r.e.turnout_pct === "number")
    .map((r) => ({ label: `${regionOfId(r.id)} ${yearOf(r.e.date) ?? "—"} — ${r.e.assembly ?? ""}`, pct: r.e.turnout_pct as number }));
  const turnoutGaps = records
    .filter((r) => typeof r.e.turnout_pct !== "number")
    .map((r) => ({ label: `${regionOfId(r.id)} ${yearOf(r.e.date) ?? "—"} — ${r.e.assembly ?? ""}`, note: r.e.registered_turnout_note }));

  /* ---- forecast region state (preserved) ---- */
  const regionKeys = forecast.regions ? Object.keys(forecast.regions) : [];
  const activeRegionKey = regionTab && regionKeys.includes(regionTab) ? regionTab : regionKeys[0];
  const region = forecast.regions && activeRegionKey ? forecast.regions[activeRegionKey] : undefined;
  const entries = region?.forecast ?? [];
  const maxPct = Math.max(1, ...entries.map((e) => probPctOf(e) ?? 0));

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="MODULE 04-EXT — ELECTORAL HISTORY REGISTER"
        title="Elections — Complete Electoral History"
        right={
          <div className="flex items-center gap-3">
            <ElectionMark />
            <MonoTag>retrieved {eMeta.retrieved ?? "unknown"}</MonoTag>
          </div>
        }
      />

      {/* (1) §11.1 — overview grid */}
      <Panel className="p-4 sm:p-5">
        <Sub>ELECTION RECORDS — {records.length} CYCLES ON FILE · SELECT TO OPEN THE DOSSIER</Sub>
        {eMeta.note && <p className="mt-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{eMeta.note}</p>}
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {records.map((r) => (
            <OverviewCard
              key={r.id}
              id={r.id}
              e={r.e}
              selected={r.id === activeId}
              onSelect={() => setSel(r.id)}
            />
          ))}
        </div>
      </Panel>

      {/* (2) §11.2 — selected dossier */}
      {active ? (
        <>
          <Panel className="p-4 sm:p-5">
            <Sub>SELECTED DOSSIER — {(activeId ?? "").replace(/_/g, " ").toUpperCase()}</Sub>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-[15px] font-bold leading-snug text-[var(--cv-ink)]">
                {active.assembly ?? <UnknownChip label="assembly unknown" />}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {typeof active.postponed === "string" && active.postponed.length > 0 ? (
                  <span title={active.postponed}>
                    <StatusChip tone="hazard">POSTPONED</StatusChip>
                  </span>
                ) : (
                  <StatusChip tone="verified">HELD</StatusChip>
                )}
                {confidenceChip(active.confidence)}
                <MonoTag>{activeRegion} · {recordType(active)}</MonoTag>
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              <Stat label="date" value={active.date ?? null} />
              <Stat
                label="turnout"
                value={active.turnout_pct === undefined ? null : `${active.turnout_pct}`}
                unit={active.turnout_pct === undefined ? undefined : "%"}
              />
              <Stat
                label="registered voters"
                value={active.registered_voters === undefined ? null : fmtNum(active.registered_voters)}
              />
              <Stat
                label="seats contested"
                value={
                  active.contested_seats === undefined && active.total_seats === undefined
                    ? null
                    : active.contested_seats === undefined
                      ? `total ${active.total_seats}`
                      : `${active.contested_seats} of ${active.total_seats}`
                }
              />
              <Stat
                label="majority needed"
                value={active.majority_needed === undefined ? null : `${active.majority_needed}`}
                tone="gold"
              />
            </div>

            <div className="mt-3">
              <Sub>POLITICAL ENVIRONMENT — STATUS FIELDS VERBATIM</Sub>
              {[
                active.status_dec2026 ? { label: "status (dec 2026)", text: active.status_dec2026 } : null,
                active.caretaker_period ? { label: "caretaker period", text: active.caretaker_period } : null,
                active.government_formed ? { label: "government formed", text: active.government_formed } : null,
                active.postponed ? { label: "postponed", text: active.postponed } : null,
                active.key_change ? { label: "key change", text: active.key_change } : null,
                active.registered_turnout_note ? { label: "turnout record", text: active.registered_turnout_note } : null,
              ]
                .filter((x): x is { label: string; text: string } => x !== null)
                .map((x) => (
                  <div key={x.label} className="mb-1.5 last:mb-0">
                    <EnvRow label={x.label} text={x.text} />
                  </div>
                ))}
              {!active.status_dec2026 &&
                !active.caretaker_period &&
                !active.government_formed &&
                !active.postponed &&
                !active.key_change && <UnknownChip label="political environment fields not on file" />}
            </div>

            {active.source && (
              <p className="mt-3 border-t border-[var(--cv-line)] pt-2 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
                record source: {active.source}
              </p>
            )}
          </Panel>

          <Panel className="p-4 sm:p-5">
            <Sub>VERIFIED RESULTS — PARTY TABLE & MAJORITY LINE</Sub>
            <ResultsTable e={active} />
            <MajorityMeter e={active} />
          </Panel>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel className="p-4 sm:p-5">
              <TurnoutVisual e={active} />
            </Panel>
            <Panel className="p-4 sm:p-5">
              <Sub>PROPORTIONALITY — VOTE SHARE vs SEAT SHARE (FPTP GAP)</Sub>
              <VoteSeatGap e={active} />
            </Panel>
          </div>

          <Panel className="p-4 sm:p-5">
            <Sub>REGIONAL RESULTS — DISTRICT LAYER</Sub>
            {districtRows.length > 0 ? (
              <>
                <HeatGrid rows={districtRows} crossCheckRow={totalRowRaw} selected={selDistrict} onSelect={setSelDistrict} />
                {focusDistrict && (
                  <div className="mt-3">
                    <DistrictBreakdown row={focusDistrict} />
                  </div>
                )}
                <DistrictsTable rows={districtRows} totalRow={totalRow} />
                <p className="mt-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
                  <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">aggregation note&nbsp;</span>
                  district-level seats are aggregated by ECP district of constituency (elections.json meta.note) — not official
                  district-wise gazette totals.
                </p>
              </>
            ) : (
              <HonestEmpty
                what="No district-level seat results on file for this cycle."
                why="district-of-constituency aggregates exist only for the KP 2024 record"
                how="GB/AJK district seat mapping would need an official district-wise gazette"
              />
            )}
            {districtRows.length === 0 && districtDeepFailed && (
              <p className="mt-2 font-data text-[9.5px] leading-snug text-[var(--cv-grey)]">
                note · district_deep.json could not be loaded this cycle — cross-register district hints unavailable.
              </p>
            )}
            {districtRows.length === 0 && districtHints.length > 0 && (
              <div className="mt-3">
                <Sub>DISTRICT-LEVEL NOTES ON FILE — GOVERNMENT ALIGNMENT ONLY</Sub>
                <div className="space-y-1.5">
                  {districtHints.map((d) => (
                    <div key={d.district} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[12px] font-bold text-[var(--cv-ink)]">{d.district}</span>
                        <span className="font-data text-[10px] font-bold text-[var(--cv-gold-ink)]">{d.whoRules?.party}</span>
                      </div>
                      {d.whoRules?.basis && (
                        <p className="mt-0.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{d.whoRules.basis}</p>
                      )}
                    </div>
                  ))}
                </div>
                <p className="mt-2 font-data text-[9px] leading-snug text-[var(--cv-grey)]">
                  source · district_deep.json whoRules — party-level district seat mapping not published this session
                </p>
              </div>
            )}
          </Panel>
        </>
      ) : (
        <Panel className="p-4">
          <HonestEmpty what="No election record selected." why="election ids missing from elections.json" />
        </Panel>
      )}

      {/* (3) §11.3 — cross-cycle analytics */}
      <Panel className="p-4 sm:p-5">
        <Sub>CROSS-CYCLE ANALYTICS — PARTY PERFORMANCE & TURNOUT</Sub>
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-2 font-data text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--cv-ink)]">
              party performance timeline — seats won per cycle
            </div>
            <PartyTimelineChart data={timelineData} />
          </div>
          <div>
            <div className="mb-2 font-data text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--cv-ink)]">
              turnout comparison across cycles
            </div>
            <TurnoutCompare rows={turnoutRows} gaps={turnoutGaps} />
            <p className="mt-2.5 font-data text-[9px] leading-snug text-[var(--cv-grey)]">
              source · elections.json turnout_pct / registered_turnout_note — only cycles with an on-file turnout_pct render a bar
            </p>
          </div>
        </div>
      </Panel>

      {/* (4) §11.2 — electoral event timeline */}
      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Sub>ELECTORAL EVENT FILE — {activeRegion === "—" ? "REGISTER" : activeRegion} THEATRE</Sub>
          <MonoTag>{electoralRecords.length} electoral-type records on register</MonoTag>
        </div>
        {watchFailed && (
          <div className="mb-3">
            <HonestEmpty
              what="watch.json could not be loaded — the event file is unavailable this cycle."
              why="network or dataset failure"
              how="retry on the next 57-minute CIVITAS cycle"
            />
          </div>
        )}
        {!watchFailed && (
          <>
            <div className="mt-1">
              <Sub>PRIOR-CYCLE CONTEXT — MOST RECENT REGIONAL RECORDS BEFORE THIS POLL</Sub>
              {priorContext.length > 0 ? (
                <div className="space-y-1.5">
                  {priorContext.map((r) => (
                    <div key={r.id ?? r.title} className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-1.5">
                      <span className="flex min-w-0 flex-wrap items-baseline gap-2">
                        <span className="font-data text-[10.5px] font-bold text-[var(--cv-gold-ink)]">{r.date}</span>
                        <span className="text-[11.5px] text-[var(--cv-ink)]">{r.title}</span>
                      </span>
                      {confidenceChip(r.confidence)}
                    </div>
                  ))}
                </div>
              ) : (
                <UnknownChip label="no prior regional electoral records on file" />
              )}
            </div>

            <div className="mt-4">
              <Sub>EVENTS WITHIN ±6 MONTHS OF THE POLL — EACH RECORD DETAILED</Sub>
              {nearWindowEvents.length > 0 ? (
                <div className="space-y-2.5">
                  {nearWindowEvents.map((r) => (
                    <EventCard key={r.id ?? `${r.date}-${r.title}`} r={r} near />
                  ))}
                </div>
              ) : (
                <HonestEmpty
                  what="No electoral-type events within the ±6 month window of this poll date."
                  why="the public register holds no dated records for this cycle window"
                />
              )}
            </div>

            <div className="mt-4">
              <Sub>REGIONAL ELECTORAL REGISTER — ALL CYCLES (EXPAND A ROW FOR FULL DETAIL)</Sub>
              {fullRegister.length > 0 ? (
                <div className="space-y-1.5">
                  {fullRegister.map((r, i) => (
                    <EventRegisterRow key={`${r.id ?? "rec"}-${i}`} r={r} />
                  ))}
                </div>
              ) : (
                <HonestEmpty
                  what="No electoral-type records on file for this region."
                  why="watch.json register has no matching province / location entries"
                />
              )}
              <p className="mt-2 font-data text-[9px] leading-snug text-[var(--cv-grey)]">
                source · watch.json records with eventType &quot;electoral&quot; (public-source only; federal-context events included)
              </p>
            </div>
          </>
        )}
      </Panel>

      {/* (5) §11.4 — forecast panel (weights + regions) */}
      <Panel className="p-4 sm:p-5">
        <Sub>NEXT-GOVERNMENT FORECAST — MODEL OUTPUT</Sub>
        <ModelWeights />
        <div className="mt-3 mb-3 flex flex-wrap gap-1.5">
          {regionKeys.map((k) => (
            <SelectorChip
              key={k}
              label={k.toUpperCase()}
              selected={k === activeRegionKey}
              onClick={() => setRegionTab(k)}
              title={forecast.regions?.[k]?.label}
            />
          ))}
        </div>

        {region ? (
          <>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[14px] font-bold text-[var(--cv-ink)]">{region.label ?? (activeRegionKey ?? "").toUpperCase()}</h3>
              <MonoTag>{entries.length} scenario entries · confidence: {forecast.meta?.confidence ?? "unknown"}</MonoTag>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {entries.map((e, i) => (
                <ForecastCard key={typeof e.party === "string" ? e.party : i} entry={e} maxPct={maxPct} />
              ))}
            </div>
          </>
        ) : (
          <HonestEmpty what="No forecast region available." why="forecast.json regions object empty" />
        )}

        <div className="mt-4 rounded-[8px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/[0.06] px-3 py-2.5">
          <span className="font-data text-[10px] uppercase tracking-wider text-[var(--cv-gold-ink)]">disclaimer&nbsp;</span>
          <span className="text-[11.5px] text-[var(--cv-ink)]">
            {forecast.meta?.disclaimer ?? "Analytical model output. Not a prediction guarantee."}
          </span>
        </div>
        <div className="mt-3">
          <MonoTag>model weights & methodology — verbatim</MonoTag>
          <p className="mt-1 font-data text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
            {forecast.meta?.methodology ?? "weights unknown — model text not on file"}
          </p>
        </div>
      </Panel>

      {/* (6) §11.4 — historical comparison caveats */}
      <Panel className="p-4 sm:p-5">
        <Sub>HISTORICAL COMPARISON CAVEATS — READ BEFORE CROSS-CYCLE ANALYSIS</Sub>
        <CaveatsPanel />
      </Panel>

      {/* (7) task 9-b — forecast backtesting, lazy toggle (fetch only when visible) */}
      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Sub>FORECAST BACKTESTING — MODEL vs VERIFIED RESULTS</Sub>
          <button
            type="button"
            onClick={() => setBtOpen((v) => !v)}
            aria-pressed={btOpen}
            className="rounded-full border border-[var(--cv-gold)]/50 bg-[var(--cv-gold)]/10 px-3 py-1 font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold-ink)] transition-colors hover:border-[var(--cv-gold)]"
          >
            {btOpen ? "Hide backtest view" : "Run backtest view"}
          </button>
        </div>

        {!btOpen ? (
          <p className="mt-2 text-[11.5px] leading-snug text-[var(--cv-ink-soft)]">
            The backtest evaluates the rule-based seat-share model on historical election layers using only pre-election information.
            The fetch runs on demand — toggle to load the run.
          </p>
        ) : btLoading ? (
          <div className="mt-2">
            <Loading what="backtest run" />
          </div>
        ) : btError ? (
          <div className="mt-2">
            <HonestEmpty
              what="/api/civitas/backtest could not be reached — backtest unavailable this cycle."
              why="network or route failure"
              how="re-toggle the view on the next 57-minute CIVITAS cycle"
            />
          </div>
        ) : btData ? (
          <>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[14px] font-bold text-[var(--cv-ink)]">{btData.model ?? "model unnamed"}</h3>
              <MonoTag>{btData.testsRun ?? 0} transitions tested</MonoTag>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              <Stat label="tests run" value={btData.testsRun ?? null} tone="ink" />
              <Stat
                label="mean abs error — seat share"
                value={btData.meanAbsoluteErrorSeatSharePts ?? null}
                unit={btData.meanAbsoluteErrorSeatSharePts == null ? undefined : "pts"}
                tone={btData.meanAbsoluteErrorSeatSharePts != null && btData.meanAbsoluteErrorSeatSharePts > 20 ? "hazard" : "blue"}
              />
            </div>
            {btData.calibrationNote && (
              <p className="mt-2.5 text-[11.5px] leading-snug text-[var(--cv-ink-soft)]">{btData.calibrationNote}</p>
            )}
            {btData.uncertainty && (
              <p className="mt-1.5 text-[11.5px] leading-snug text-[var(--cv-ink)]">
                <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">uncertainty&nbsp;</span>
                {btData.uncertainty}
              </p>
            )}
            {(btData.tests?.length ?? 0) > 0 ? (
              <div className="mt-3 space-y-3">
                {(btData.tests ?? []).map((t, i) => (
                  <BacktestCard key={t.targetElection ?? `bt-${i}`} test={t} />
                ))}
              </div>
            ) : (
              <div className="mt-3">
                <HonestEmpty
                  what="No backtestable election transitions on file."
                  why="elections.json needs at least two chronological layers of the same assembly"
                />
              </div>
            )}
            {(btData.honesty || btData.sources) && (
              <SourceNote>
                {btData.honesty ?? "honesty statement not on file"} Sources: {btData.sources ?? "not on file"}.
              </SourceNote>
            )}
          </>
        ) : null}
      </Panel>

      <SourceNote>
        ECP aggregates via Wikipedia retrieval — {eMeta.retrieval_method ?? "method unknown"} ({eMeta.retrieved ?? "date unknown"}).
        Forecast basis: {forecast.meta?.basis ?? "basis not on file"}. Event file: watch.json (public-source only, every record carries
        its original source and confidence grade). District layer: elections.json kp_2024_general districts + district_deep.json
        politics2024 ({"60"}-district merged register). Unknown fields render as unknown chips — no invented percentages or winners.
      </SourceNote>
    </div>
  );
}
