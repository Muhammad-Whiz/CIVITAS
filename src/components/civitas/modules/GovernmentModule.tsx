"use client";

/**
 * CIVITAS MODULE 8-b / FILE 1 — GOVERNMENT — TENURE AND INSTITUTIONAL PERFORMANCE
 * Directive §12.1  swimlane tenure timeline 1998→2026 (Federal / KP / GB / AJK lanes)
 * Directive §12.2  selected-tenure dossier: observed indicators, office holders, shocks
 * Directive §12.3  documented strategy & tactics (documented public record only —
 *                  model interpretation, never psychiatric or personality claims)
 * Directive §12.4  who-holds-which-power institutional explainer (law_policy.json)
 * Sources: government.json · tenure_performance.json · figure_profiles.json ·
 *          watch.json · law_policy.json — nothing invented, all numbers sourced.
 */
import { useEffect, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { FolderOpen, History, Scale, Table2 } from "lucide-react";
import { fetchJson } from "@/lib/civitas";
import {
  GradeChip,
  HonestEmpty,
  Loading,
  MiniBar,
  MonoTag,
  Panel,
  SectionTitle,
  SourceNote,
  Stat,
  StatusChip,
  UnknownChip,
} from "@/components/civitas/ui/primitives";

/* ------------------------------------------------------------------ types */

type Administration = {
  id: string;
  scope: string;
  executive: string;
  from: string;
  until: string | null;
  status: string;
  confidence: string;
  note?: string | null;
};

type PolicyRecord = {
  id: string;
  level: string;
  instrument: string;
  status: string;
  date: string;
  confidence: string;
  source: string;
};

type GovernmentData = {
  meta: { title: string; coverage: string; retrieved: string; honesty: string; sources: string[] };
  administrations: Administration[];
  policyTracking: { note: string; records: PolicyRecord[] };
};

type IndicatorObs = {
  year: number;
  indicator: string;
  value: number;
  unit: string;
  scope: string;
  source: string;
  confidence: string;
};

type TenurePerf = {
  id: string;
  scope: string;
  executive: string;
  from: string;
  until: string | null;
  status: string;
  confidence: string;
  note: string | null;
  indicatorsObservedInWindow: IndicatorObs[];
  indicatorCount: number;
  methodologyNote: string;
};

type TenurePerfData = {
  meta: { title: string; updated: string; tenureCount: number; observationCount: number; rule: string };
  tenures: TenurePerf[];
};

type FigureRole = { role: string; from: string | null; to: string | null };

type FigureProfile = {
  id: string;
  name: string;
  party: string;
  province: string;
  roles: FigureRole[];
  careerMetrics?: {
    documentedRoles?: number;
    cumulativeYearsInOffice?: number;
    earliestRole?: string;
    latestRole?: string;
  };
};

type FigureData = { meta: { title: string; updated: string; figureCount: number }; figures: FigureProfile[] };

type WatchRecord = {
  id: string;
  title: string;
  date: string;
  province: string | null;
  location?: string | null;
  eventType: string | null;
  description?: string | null;
  sourceCount?: number | null;
  confidence?: string | null;
};

type WatchData = { meta: { title: string; recordCount: number; principle: string }; records: WatchRecord[] };

type LawRecord = {
  id: string;
  title: string;
  year: number;
  jurisdiction: string;
  status: string;
  summary: string;
  relevance: string;
  source: string;
  grade?: string;
  confidence?: string;
};

type LawData = { meta?: { title?: string }; laws: LawRecord[] };

/** Normalized documented event (WATCH register + government.json policy tracking) */
type DocEvent = {
  key: string;
  date: string;
  title: string;
  kind: string;
  srcN: number | null;
  srcLabel: string | null;
  conf: string | null;
  removal: boolean;
  security: boolean;
};

/* -------------------------------------------------------------- constants */

const SCOPE_ORDER = ["federal", "kp", "gb", "ajk"] as const;

const SCOPE_SHORT: Record<string, string> = {
  federal: "FEDERAL",
  kp: "KP",
  gb: "GB",
  ajk: "AJK",
};

/** Keyword hints let national (province=null) WATCH records attach to a scope. */
const SCOPE_HINT_RX: Record<string, RegExp> = {
  federal: /federal|pakistan|parliament|torkham|census|national|monsoon/i,
  kp: /\bkp\b|khyber|peshawar|swat|dir\b|merged|chitral|hazara|malakand|gandapur/i,
  gb: /\bgb\b|gilgit|baltistan|hunza|khunjerab|\bkkh\b|skardu|diamer|shishper|attabad/i,
  ajk: /\bajk\b|kashmir|muzaffarabad|jaac|neelum|bagh\b|poonch/i,
};

const REMOVAL_RX = /no-confidence|disqualif|remov|governor.?s\s?rule|caretaker|coup|resign|term expir/i;
const SECURITY_RX =
  /flood|earthquake|massacre|blast|attack|shot\b|violence|clashes|tragedy|plunge|glof|taliban|operation\s|insurgen|militan|siege/i;

/* timeline window: 1998 → end of 2026 (monthly resolution) */
const TL_START_M = 1998 * 12;
const TL_END_M = (2026 + 1) * 12; // exclusive right edge
const YEAR_LABELS = [1998, 2002, 2006, 2010, 2014, 2018, 2022, 2026];
const GRID_YEARS: number[] = [];
for (let y = 1998; y <= 2026; y += 2) GRID_YEARS.push(y);

type Tone = "verified" | "pending" | "hazard" | "unknown" | "blue" | "gold";

const STATUS_META: Record<
  string,
  { label: string; tone: Tone; barCls: string; dot: string; axis: "elected" | "caretaker" | "administrator" }
> = {
  completed: {
    label: "elected · completed",
    tone: "unknown",
    barCls: "bg-[var(--cv-surface-2)] border-[var(--cv-line-strong)] text-[var(--cv-ink-soft)] hover:border-[var(--cv-gold)]/60",
    dot: "var(--cv-line-strong)",
    axis: "elected",
  },
  active: {
    label: "elected · ongoing",
    tone: "gold",
    barCls: "bg-[var(--cv-gold)]/12 border-[var(--cv-gold)]/50 text-[var(--cv-gold-bright)]",
    dot: "var(--cv-gold-bright)",
    axis: "elected",
  },
  caretaker: {
    label: "caretaker",
    tone: "blue",
    barCls: "bg-[var(--cv-blue-soft)] border-[var(--cv-blue)]/45 text-[var(--cv-blue)]",
    dot: "var(--cv-blue)",
    axis: "caretaker",
  },
  "governor-rule": {
    label: "governor's rule",
    tone: "hazard",
    barCls: "bg-[var(--cv-hazard)]/12 border-[var(--cv-hazard)]/45 text-[var(--cv-hazard)]",
    dot: "var(--cv-hazard)",
    axis: "administrator",
  },
};

function statusMetaOf(status: string) {
  return (
    STATUS_META[status] ?? {
      label: status,
      tone: "unknown" as Tone,
      barCls: "bg-[var(--cv-surface-2)] border-[var(--cv-line-strong)] text-[var(--cv-ink-soft)]",
      dot: "var(--cv-unknown)",
      axis: "elected" as const,
    }
  );
}

const POWER_DOMAINS: { id: string; label: string; body: string; laws: string[] }[] = [
  {
    id: "funds",
    label: "Who funds",
    body: "The federation raises the bulk of revenue and redistributes it to provinces through constitutionally mandated NFC awards — the money pipeline behind every provincial development budget observed in this dossier.",
    laws: ["article-160-nfc", "constitution-1973"],
  },
  {
    id: "implements",
    label: "Who devolves & implements",
    body: "Provincial governments own and run devolved sectors (education, health, social protection) through their departments and local-government tiers; the FATA merger added a ten-year implementation duty inside KP.",
    laws: ["amendment-18", "amendment-25"],
  },
  {
    id: "audits",
    label: "Who audits & prosecutes",
    body: "Accountability of public-office holders runs through audit observation, inquiry and prosecution — legally distinct stages. An audit para or allegation is not a confirmed legal finding.",
    laws: ["nab-1999"],
  },
  {
    id: "apex",
    label: "Federal apex over GB & AJK",
    body: "Gilgit-Baltistan and Azad Jammu & Kashmir sit under federal instruments: an executive order and an interim constitution define their assemblies, councils and the Islamabad relationship.",
    laws: ["gb-order-2018", "ajk-interim-1974"],
  },
];

/* --------------------------------------------------------------- helpers */

/** "2013-06" | "2026-10-11" | "1996" → absolute month index */
function toMonth(raw?: string | null): number {
  if (!raw) return TL_END_M;
  const parts = raw.split("-").map((p) => Number.parseInt(p, 10));
  const y = Number.isFinite(parts[0]) ? parts[0] : 2026;
  const m = Number.isFinite(parts[1]) ? parts[1] : 1;
  return y * 12 + (m - 1);
}

function pct(month: number): number {
  return ((month - TL_START_M) / (TL_END_M - TL_START_M)) * 100;
}

function spanMonths(from: string, until: string | null): number {
  const end = until ? toMonth(until) : TL_END_M;
  return Math.max(1, end - toMonth(from));
}

function inWin(m: number, from: number, to: number): boolean {
  return m >= from && m <= to;
}

function fmtVal(v: number): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  return Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

/** Split "Name (Party/tail)" into bold name + soft tail; whole string bold if no parens. */
function splitExecutive(exec: string): { name: string; tail: string | null } {
  const idx = exec.indexOf(" (");
  if (idx === -1 || !exec.endsWith(")")) return { name: exec, tail: null };
  return { name: exec.slice(0, idx), tail: exec.slice(idx + 2, exec.length - 1) };
}

function words(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
}

/** near-duplicate detection for WATCH register double-entries (same event, two rows) */
function similar(a: string, b: string): boolean {
  const A = words(a);
  const B = words(b);
  if (A.size === 0 || B.size === 0) return false;
  let inter = 0;
  A.forEach((w) => {
    if (B.has(w)) inter += 1;
  });
  return inter / Math.min(A.size, B.size) >= 0.6;
}

function dedupeEvents(evs: WatchRecord[]): WatchRecord[] {
  const out: WatchRecord[] = [];
  for (const e of evs) {
    const dup = out.some((o) => o.date === e.date && similar(o.title, e.title));
    if (!dup) out.push(e);
  }
  return out;
}

/** best-effort: is this figure named in the tenure's executive record? */
function nameMatch(executive: string, name: string): boolean {
  const e = executive.split(" (")[0].toLowerCase();
  const n = name.toLowerCase();
  return e.includes(n) || n.includes(e);
}

function roleOverlap(role: FigureRole, winStart: number, winEnd: number): boolean {
  if (!role.from) return false;
  const f = toMonth(role.from);
  const t = role.to ? toMonth(role.to) : TL_END_M;
  return f <= winEnd && t >= winStart;
}

type LaneRow = { end: number; items: Administration[] };

function stackLane(items: Administration[]): LaneRow[] {
  const rows: LaneRow[] = [];
  for (const a of items) {
    const start = toMonth(a.from);
    const end = a.until ? toMonth(a.until) : TL_END_M;
    const row = rows.find((r) => r.end <= start);
    if (row) {
      row.items.push(a);
      row.end = Math.max(row.end, end);
    } else {
      rows.push({ end, items: [a] });
    }
  }
  return rows;
}

/* ------------------------------------------------------- small components */

function Sub({ children, icon: Icon }: { children: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      {Icon ? (
        <Icon size={12} className="shrink-0 text-[var(--cv-gold)]" aria-hidden />
      ) : (
        <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" aria-hidden />
      )}
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
      <span className="h-px flex-1 bg-[var(--cv-line)]" aria-hidden />
    </div>
  );
}

/** confidence strings arrive as "high"/"medium"/"low" or evidence letters A–U */
function ConfChip({ conf }: { conf?: string | null }) {
  const c = (conf ?? "").trim();
  const u = c.toUpperCase();
  if (/^[A-DU]$/.test(u)) return <GradeChip grade={u} />;
  if (c === "high") return <StatusChip tone="verified">conf: high</StatusChip>;
  if (c === "medium") return <StatusChip tone="pending">conf: medium</StatusChip>;
  if (c === "low") return <StatusChip tone="hazard">conf: low</StatusChip>;
  return <UnknownChip label="conf: unknown" />;
}

function ScopeChip({ scope }: { scope: string }) {
  return <MonoTag>{SCOPE_SHORT[scope] ?? scope.toUpperCase()}</MonoTag>;
}

/* ------------------------------------------------------------ timeline ui */

function TimelineBar({
  a,
  rowTop,
  selected,
  onSelect,
}: {
  a: Administration;
  rowTop: number;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const meta = statusMetaOf(a.status);
  const start = toMonth(a.from);
  const end = a.until ? toMonth(a.until) : TL_END_M;
  const left = Math.max(0, pct(start));
  const width = Math.min(Math.max(pct(end) - left, 0.8), 100 - left);
  const ongoing = a.until === null;
  const span = Math.max(1, end - start);
  const { name } = splitExecutive(a.executive);
  const showText = width >= 9;
  return (
    <button
      type="button"
      onClick={() => onSelect(a.id)}
      aria-pressed={selected}
      title={`${a.executive} — ${a.from} → ${a.until ?? "ongoing"} · ${span} mo · ${meta.label}`}
      className={`absolute flex h-[26px] items-center gap-1.5 overflow-hidden rounded-[5px] border px-2 text-left transition-[filter,border-color] ${meta.barCls} ${
        selected ? "z-[2] ring-1 ring-[var(--cv-gold-bright)]" : "hover:brightness-110"
      }`}
      style={{ left: `${left}%`, width: `${width}%`, top: rowTop }}
    >
      <span
        aria-hidden
        className={`h-[7px] w-[7px] shrink-0 rounded-full ${ongoing ? "animate-pulse" : ""}`}
        style={{ background: meta.dot }}
      />
      {showText ? (
        <>
          <span className="truncate font-data text-[10px] font-semibold tracking-tight">{name}</span>
          <span className="ml-auto shrink-0 font-data text-[9px] opacity-80">{span}mo</span>
        </>
      ) : null}
    </button>
  );
}

function LegendSwatch({ barCls, dot, pulse, label }: { barCls: string; dot: string; pulse?: boolean; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden
        className={`inline-block h-[10px] w-[16px] rounded-[3px] border ${barCls}`}
        style={{ borderColor: dot }}
      >
        <span aria-hidden className="mx-auto mt-[3px] block h-[3px] w-[3px] rounded-full" style={{ background: dot }} />
      </span>
      <span className={`font-data text-[9px] uppercase tracking-[0.1em] ${pulse ? "animate-pulse" : ""} text-[var(--cv-ink-soft)]`}>
        {label}
      </span>
    </span>
  );
}

/* -------------------------------------------------------------- main view */

type SortKey = "exec" | "span" | "ind";

export default function GovernmentModule() {
  const [gov, setGov] = useState<GovernmentData | null>(null);
  const [perf, setPerf] = useState<TenurePerfData | null>(null);
  const [figures, setFigures] = useState<FigureProfile[] | null>(null);
  const [watch, setWatch] = useState<WatchData | null>(null);
  const [laws, setLaws] = useState<LawRecord[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("span");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);

  useEffect(() => {
    let alive = true;
    // core pair — both required for the tenure model
    Promise.all([fetchJson<GovernmentData>("/data/government.json"), fetchJson<TenurePerfData>("/data/tenure_performance.json")])
      .then(([g, p]) => {
        if (!alive) return;
        setGov(g);
        setPerf(p);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    // supporting datasets degrade to honest-empty, never fail the module
    fetchJson<FigureData>("/data/figure_profiles.json")
      .then((d) => alive && setFigures(d.figures))
      .catch(() => {});
    fetchJson<WatchData>("/data/watch.json")
      .then((d) => alive && setWatch(d))
      .catch(() => {});
    fetchJson<LawData>("/data/law_policy.json")
      .then((d) => alive && setLaws(d.laws))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (failed) {
    return (
      <div className="space-y-5">
        <SectionTitle kicker="DEPARTMENT 03" title="GOVERNMENT — TENURE AND INSTITUTIONAL PERFORMANCE" />
        <Panel className="p-4">
          <HonestEmpty
            what="Core government datasets (government.json / tenure_performance.json) could not be loaded — the tenure timeline and dossiers are unavailable."
            why="network or dataset failure"
            how="retry on the next CIVITAS refresh cycle"
          />
        </Panel>
      </div>
    );
  }

  if (!gov || !perf) return <Loading what="government tenure intelligence" />;

  const tenures = perf.tenures ?? [];
  const admins = gov.administrations ?? [];
  const selId = selectedId || tenures.find((t) => t.id === "federal-shahbaz2")?.id || tenures[0]?.id || "";
  const sel = tenures.find((t) => t.id === selId) ?? null;
  const selAdmin = sel ? admins.find((a) => a.id === sel.id) ?? null : null;

  /* ---- derived dossier facts (all computed from the loaded records) ---- */

  const winStart = sel ? toMonth(sel.from) : 0;
  const winEnd = sel ? (sel.until ? toMonth(sel.until) : TL_END_M) : 0;
  const scopeToken = sel ? sel.scope.toUpperCase() : "";
  const hintRx = sel ? SCOPE_HINT_RX[sel.scope] : null;

  const scopedWatch = sel
    ? dedupeEvents(
        (watch?.records ?? []).filter((r) => {
          if (r.province) return r.province.toUpperCase() === scopeToken;
          return hintRx ? hintRx.test(`${r.title} ${r.location ?? ""}`) : false;
        }),
      )
    : [];

  const allEvents: DocEvent[] = scopedWatch.map((r) => ({
    key: r.id,
    date: r.date,
    title: r.title,
    kind: r.eventType ?? "event",
    srcN: typeof r.sourceCount === "number" ? r.sourceCount : null,
    srcLabel: null,
    conf: r.confidence ?? null,
    removal: REMOVAL_RX.test(r.title),
    security: SECURITY_RX.test(r.title),
  }));

  const policyEvents: DocEvent[] = sel
    ? (gov.policyTracking?.records ?? [])
        .filter((p) => p.level === sel.scope && inWin(toMonth(p.date), winStart, winEnd))
        .map((p) => ({
          key: p.id,
          date: p.date,
          title: p.instrument,
          kind: "policy",
          srcN: null,
          srcLabel: p.source,
          conf: p.confidence,
          removal: false,
          security: false,
        }))
    : [];

  const axis = sel ? statusMetaOf(sel.status).axis : "elected";
  const byDate = (a: DocEvent, b: DocEvent) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title);

  /** documented rise path — electoral mandate records around window entry */
  const riseEvents = allEvents
    .filter((e) => e.kind === "electoral" && !e.security && inWin(toMonth(e.date), winStart - 4, winStart + 2))
    .sort(byDate);

  /** documented shocks — disaster/security register rows + removal-type records in window */
  const shockEvents = allEvents
    .filter(
      (e) =>
        (e.kind === "disaster" || e.kind === "security" || e.security || e.removal) &&
        inWin(toMonth(e.date), winStart, winEnd),
    )
    .sort(byDate);

  /** documented moves — governance/policy register rows minus shock-routed records */
  const moveEvents = [
    ...allEvents.filter(
      (e) =>
        !e.security &&
        !e.removal &&
        (e.kind === "governance" || e.kind === "documented-event" || e.kind === "public-gathering" || e.kind === "public-visit") &&
        inWin(toMonth(e.date), winStart, winEnd),
    ),
    ...policyEvents,
  ].sort(byDate);

  /** office holders — figure profiles overlapping the window inside the matching scope */
  type FigMatch = { fig: FigureProfile; roles: FigureRole[]; named: boolean };
  const figMatches: FigMatch[] = sel
    ? (figures ?? [])
        .filter((f) => (f.province ?? "").toUpperCase() === scopeToken)
        .map((f) => {
          const roles = f.roles.filter((r) => roleOverlap(r, winStart, winEnd));
          return roles.length > 0 ? { fig: f, roles, named: nameMatch(sel.executive, f.name) } : null;
        })
        .filter((x): x is FigMatch => x !== null)
        .sort((a, b) => Number(b.named) - Number(a.named) || a.fig.name.localeCompare(b.fig.name))
    : [];

  const nextAdmin = sel
    ? admins
        .filter((a) => a.scope === sel.scope && a.from > sel.from)
        .sort((x, y) => x.from.localeCompare(y.from))[0]
    : undefined;

  /** observable strategy patterns — computed from the documented record only */
  const patterns: string[] = [];
  if (sel && axis === "elected" && riseEvents.length > 0) {
    const first = riseEvents[0];
    patterns.push(
      `Electoral mandate at entry: ${riseEvents.length} documented election/appointment record(s) within four months before to two months after window start — earliest: "${first.title}" (${first.date}).`,
    );
  }
  if (sel && axis !== "elected") {
    patterns.push(
      axis === "caretaker"
        ? "Caretaker arrangement: office assumed by constitutional mechanism rather than direct electoral mandate (documented tenure status)."
        : "Constitutional administrator arrangement: executive authority held under governor's rule rather than by an elected government (documented tenure status).",
    );
  }
  if (sel && shockEvents.length > 0) {
    const top = shockEvents.slice().sort((a, b) => (b.srcN ?? 0) - (a.srcN ?? 0))[0];
    patterns.push(
      `Shock exposure inside the window: ${shockEvents.length} documented disaster/security/removal record(s); most corroborated: "${top.title}" (${top.srcN ?? 1} source${(top.srcN ?? 1) === 1 ? "" : "s"}).`,
    );
  }
  if (sel && moveEvents.length > 0) {
    const top = moveEvents.slice().sort((a, b) => (b.srcN ?? 0) - (a.srcN ?? 0))[0];
    patterns.push(
      `Institutional actions inside the window: ${moveEvents.length} governance/policy record(s); most corroborated: "${top.title}" (${top.srcN ?? 1} source${(top.srcN ?? 1) === 1 ? "" : "s"}).`,
    );
  }
  if (sel && sel.until && nextAdmin && toMonth(nextAdmin.from) - toMonth(sel.until) <= 1) {
    patterns.push(
      `Rapid succession: authority passed to ${nextAdmin.executive} within one month of window end — consistent with the documented removal record rather than a scheduled electoral cycle.`,
    );
  }
  const shownPatterns = patterns.slice(0, 4);

  /* ---- comparison matrix ---- */
  const matrixRows = tenures
    .map((t) => ({ t, span: spanMonths(t.from, t.until) }))
    .sort((a, b) => {
      const d = sortDir;
      if (sortKey === "exec") return a.t.executive.localeCompare(b.t.executive) * d;
      if (sortKey === "span") return (a.span - b.span) * d;
      return (a.t.indicatorCount - b.t.indicatorCount) * d;
    });
  const maxInd = Math.max(1, ...tenures.map((t) => t.indicatorCount));

  function toggleSort(k: SortKey) {
    if (k === sortKey) setSortDir((d) => (d === 1 ? -1 : 1));
    else {
      setSortKey(k);
      setSortDir(k === "exec" ? 1 : -1);
    }
  }

  /* ---- headline counts (sourced from dataset meta) ---- */
  const caretakerCount = tenures.filter((t) => statusMetaOf(t.status).axis === "caretaker").length;
  const ongoingCount = tenures.filter((t) => t.until === null).length;
  const totalObs = perf.meta.observationCount ?? tenures.reduce((s, t) => s + t.indicatorCount, 0);
  const lawById = new Map((laws ?? []).map((l) => [l.id, l]));

  const govSources = gov.meta.sources.join(" · ");
  const tenureSrc = `Tenure performance windows: ${perf.meta.title} (updated ${perf.meta.updated})`;
  const watchSrc = watch ? `${watch.meta.title} — ${watch.meta.recordCount} records (public-source only)` : "WATCH register unavailable";
  const lawSrc = laws ? `${laws.length} legal instruments (law_policy.json)` : "law_policy.json unavailable";

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="DEPARTMENT 03"
        title="GOVERNMENT — TENURE AND INSTITUTIONAL PERFORMANCE"
        right={<MonoTag>coverage {gov.meta.coverage} · retrieved {gov.meta.retrieved}</MonoTag>}
      />
      <p className="-mt-2 text-[12px] leading-snug text-[var(--cv-ink-soft)]">
        Every administration, its observed indicators, its documented strategy and its institutional powers.
      </p>

      {/* ================= §12.1 — TENURE TIMELINE (swimlane) ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub icon={History}>TENURE TIMELINE — 1998 → 2026 · CLICK A BAR FOR ITS DOSSIER</Sub>

        <div className="overflow-x-auto scroll-slim pb-1">
          <div className="min-w-[1060px]">
            {/* year axis */}
            <div className="grid grid-cols-[74px_1fr]">
              <div />
              <div className="relative h-[16px]">
                {YEAR_LABELS.map((y) => (
                  <span
                    key={y}
                    className="absolute -translate-x-1/2 font-data text-[9px] text-[var(--cv-grey)]"
                    style={{ left: `${pct(y * 12)}%` }}
                  >
                    {y}
                  </span>
                ))}
              </div>
            </div>

            {SCOPE_ORDER.map((scope) => {
              const items = admins
                .filter((a) => a.scope === scope)
                .sort((x, y) => x.from.localeCompare(y.from));
              const lanes = stackLane(items);
              const h = lanes.length * 32 + 8;
              return (
                <div key={scope} className="grid grid-cols-[74px_1fr] border-t border-[var(--cv-line)]/70">
                  <div className="flex flex-col justify-center pr-2">
                    <span className="font-data text-[10px] font-semibold tracking-[0.12em] text-[var(--cv-ink-soft)]">
                      {SCOPE_SHORT[scope] ?? scope.toUpperCase()}
                    </span>
                    <span className="font-data text-[8.5px] text-[var(--cv-grey)]">{items.length} tenures</span>
                  </div>
                  <div className="relative" style={{ height: h }}>
                    {GRID_YEARS.map((y) => (
                      <span
                        key={y}
                        aria-hidden
                        className="absolute bottom-0 top-0 w-px bg-[var(--cv-line)]/45"
                        style={{ left: `${pct(y * 12)}%` }}
                      />
                    ))}
                    {lanes.map((row, ri) =>
                      row.items.map((a) => (
                        <TimelineBar key={a.id} a={a} rowTop={ri * 32 + 5} selected={a.id === selId} onSelect={setSelectedId} />
                      )),
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* legend — caretaker vs elected axis */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--cv-line)]/70 pt-3">
          <LegendSwatch
            barCls="bg-[var(--cv-surface-2)]"
            dot="var(--cv-line-strong)"
            label="elected · completed"
          />
          <LegendSwatch barCls="bg-[var(--cv-gold)]/15" dot="var(--cv-gold-bright)" pulse label="elected · ongoing" />
          <LegendSwatch barCls="bg-[var(--cv-blue-soft)]" dot="var(--cv-blue)" label="caretaker" />
          <LegendSwatch barCls="bg-[var(--cv-hazard)]/15" dot="var(--cv-hazard)" label="governor's rule" />
          <span className="ml-auto font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
            bar width = tenure span in months
          </span>
        </div>
        <p className="mt-2 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{perf.meta.rule}</p>
      </Panel>

      {/* headline counts */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="tenures on record" value={perf.meta.tenureCount ?? tenures.length} sub="government.json × tenure_performance.json" />
        <Stat label="indicator observations" value={totalObs} tone="gold" sub="sourced observations inside tenure windows" />
        <Stat label="caretaker windows" value={caretakerCount} tone="blue" sub="constitutional bridge arrangements" />
        <Stat label="ongoing at 2026-12" value={ongoingCount} tone="verified" sub="window open at dataset retrieval" />
      </div>

      {/* ================= §12.2-12.3 — SELECTED TENURE DOSSIER ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub icon={FolderOpen}>SELECTED TENURE DOSSIER</Sub>
        {!sel ? (
          <HonestEmpty what="No tenure records available to build a dossier." why="dataset empty" />
        ) : (
          <div className="space-y-5">
            {/* header */}
            <div>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <h3 className="text-[15.5px] font-bold leading-tight text-[var(--cv-ink)]">
                  {splitExecutive(sel.executive).name}
                </h3>
                {splitExecutive(sel.executive).tail && (
                  <span className="text-[11.5px] text-[var(--cv-ink-soft)]">({splitExecutive(sel.executive).tail})</span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="font-data text-[11px] text-[var(--cv-ink-soft)]">
                  {sel.from} <span className="text-[var(--cv-line-strong)]">→</span>{" "}
                  {sel.until ? sel.until : <span className="font-semibold text-[var(--cv-gold)]">ongoing</span>}
                </span>
                <StatusChip tone="gold">{spanMonths(sel.from, sel.until)} mo</StatusChip>
                <StatusChip tone={statusMetaOf(sel.status).tone}>{statusMetaOf(sel.status).label}</StatusChip>
                <ConfChip conf={sel.confidence} />
                <ScopeChip scope={sel.scope} />
              </div>
              {(selAdmin?.note ?? sel.note) && (
                <p className="mt-2 border-l-2 border-[var(--cv-gold)]/60 pl-2.5 text-[11.5px] leading-snug text-[var(--cv-ink-soft)]">
                  <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">tenure record&nbsp;</span>
                  {selAdmin?.note ?? sel.note}
                </p>
              )}
            </div>

            {/* --- indicators observed in window --- */}
            <div>
              <Sub>INDICATORS OBSERVED IN WINDOW — {sel.indicatorCount} SOURCED OBSERVATION(S)</Sub>
              {sel.indicatorCount === 0 || sel.indicatorsObservedInWindow.length === 0 ? (
                <HonestEmpty
                  what="No sourced indicator observations fall inside this tenure window (grade U)."
                  why="no observation with a reporting year inside the window exists in the verified datasets"
                  how="observations attach automatically when a reporting year lands in the window"
                />
              ) : (
                <>
                  <div className="rounded-[8px] border border-[var(--cv-line)] border-l-[3px] border-l-[var(--cv-gold)] bg-[var(--cv-navy-2)]/40 px-3 py-2">
                    <MonoTag>methodology — verbatim</MonoTag>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--cv-ink)]">{sel.methodologyNote}</p>
                  </div>
                  <div className="mt-2.5 max-h-[420px] overflow-y-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
                    <table className="w-full border-collapse text-left">
                      <thead className="sticky top-0 z-[1] bg-[var(--cv-surface)]">
                        <tr>
                          {["year", "indicator", "observed value", "scope", "source", "conf"].map((h) => (
                            <th
                              key={h}
                              className="border-b border-[var(--cv-line)] px-2.5 py-1.5 font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sel.indicatorsObservedInWindow
                          .slice()
                          .sort((a, b) => a.year - b.year || a.indicator.localeCompare(b.indicator))
                          .map((o, i) => (
                            <tr key={`${o.year}-${o.indicator}-${i}`} className="border-b border-[var(--cv-line)]/60 last:border-0">
                              <td className="px-2.5 py-1.5 font-data text-[10px] text-[var(--cv-grey)]">{o.year}</td>
                              <td className="max-w-[210px] truncate px-2.5 py-1.5 text-[11px] font-medium text-[var(--cv-ink)]" title={o.indicator}>
                                {o.indicator}
                              </td>
                              <td className="whitespace-nowrap px-2.5 py-1.5 font-data text-[11.5px] font-semibold text-[var(--cv-gold-bright)]">
                                {fmtVal(o.value)} <span className="text-[9.5px] font-normal text-[var(--cv-ink-soft)]">{o.unit}</span>
                              </td>
                              <td className="px-2.5 py-1.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">{o.scope}</td>
                              <td className="max-w-[220px] truncate px-2.5 py-1.5 text-[9.5px] leading-snug text-[var(--cv-ink-soft)]" title={o.source}>
                                {o.source}
                              </td>
                              <td className="px-2.5 py-1.5">
                                <ConfChip conf={o.confidence} />
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            {/* --- office holders & figures --- */}
            <div>
              <Sub>OFFICE HOLDERS &amp; FIGURES — OVERLAP-BASED ASSOCIATION, NOT COMMAND ATTRIBUTION</Sub>
              <p className="mb-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
                Do not automatically attribute the entire performance of an institution to one individual. Figures below held
                documented offices whose spans overlap this window and scope.
              </p>
              {figMatches.length === 0 ? (
                <HonestEmpty
                  what={
                    figures
                      ? "No figure profile with a documented role overlapping this window matches this scope."
                      : "figure_profiles.json could not be loaded — office-holder cross-reference is unavailable."
                  }
                  why={figures ? "role spans do not intersect the tenure window" : "network or dataset failure"}
                />
              ) : (
                <ul className="space-y-2">
                  {figMatches.map((m) => (
                    <li
                      key={m.fig.id}
                      className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-[12.5px] font-semibold text-[var(--cv-ink)]">{m.fig.name}</span>
                        <span className="text-[10.5px] text-[var(--cv-ink-soft)]">{m.fig.party}</span>
                        {m.named ? (
                          <StatusChip tone="gold">named in tenure record</StatusChip>
                        ) : (
                          <UnknownChip label="overlap association" />
                        )}
                      </div>
                      <div className="mt-1 space-y-0.5">
                        {m.roles.map((r, i) => (
                          <div key={`${r.role}-${i}`} className="font-data text-[10px] leading-snug text-[var(--cv-ink-soft)]">
                            · {r.role} — {r.from} → {r.to ?? "open"}
                          </div>
                        ))}
                      </div>
                      {m.fig.careerMetrics?.cumulativeYearsInOffice !== undefined && (
                        <div className="mt-1 font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
                          career: {m.fig.careerMetrics.documentedRoles ?? "?"} documented roles ·{" "}
                          {m.fig.careerMetrics.cumulativeYearsInOffice} yrs in office
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* --- documented strategy & tactics --- */}
            <div>
              <Sub>DOCUMENTED STRATEGY &amp; TACTICS — MOVES FROM THE PUBLIC REGISTER</Sub>
              {moveEvents.length === 0 ? (
                <HonestEmpty
                  what="No governance-type documented moves are recorded inside this window in the WATCH register."
                  why="no governance / policy record with a date inside the window"
                  how="moves attach automatically when dated register entries land in the window"
                />
              ) : (
                <ul className="space-y-2">
                  {moveEvents.map((e) => (
                    <li
                      key={e.key}
                      title={e.kind === "policy" ? e.srcLabel ?? undefined : undefined}
                      className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-data text-[10px] font-semibold text-[var(--cv-gold)]">{e.date}</span>
                        <span className="text-[11.5px] font-medium text-[var(--cv-ink)]">{e.title}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <MonoTag>{e.kind}</MonoTag>
                        <span className="font-data text-[9px] text-[var(--cv-ink-soft)]">
                          {e.srcN !== null ? `${e.srcN} src` : e.srcLabel ? e.srcLabel.slice(0, 48) : "src n/a"}
                        </span>
                        <ConfChip conf={e.conf} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* analysis box — model interpretation, never psychiatric claims */}
              <div className="mt-3 rounded-[8px] border border-[var(--cv-line)] border-l-[3px] border-l-[var(--cv-gold)] bg-[var(--cv-navy-2)]/40 px-3 py-2.5">
                <MonoTag>analysis — model interpretation, not fact</MonoTag>
                <p className="mt-1 text-[11.5px] font-semibold text-[var(--cv-ink)]">Observable strategy patterns</p>
                {shownPatterns.length === 0 ? (
                  <p className="mt-1 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                    No strategy-relevant documented events fall inside this window; no pattern is asserted.
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1.5">
                    {shownPatterns.map((p, i) => (
                      <li key={i} className="flex gap-2 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                        <span aria-hidden className="mt-[5px] h-[4px] w-[4px] shrink-0 rounded-full bg-[var(--cv-gold)]" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-2 border-t border-[var(--cv-line)]/70 pt-1.5 font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
                  No personality or psychiatric diagnosis is asserted; only documented public actions are analyzed.
                </p>
              </div>
            </div>

            {/* --- how they won / what hit them --- */}
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Sub>HOW THEY WON — DOCUMENTED RISE PATH</Sub>
                {axis !== "elected" ? (
                  <HonestEmpty
                    what={
                      axis === "caretaker"
                        ? "Office assumed under a constitutional caretaker arrangement, not via electoral mandate (documented status)."
                        : "Executive authority assumed under governor's rule — a constitutional administrator, not an electoral mandate (documented status)."
                    }
                  />
                ) : riseEvents.length === 0 ? (
                  <HonestEmpty
                    what="No documented electoral mandate event within four months preceding or two months after window start (grade U)."
                    why="no electoral register record matches the entry phase"
                  />
                ) : (
                  <ul className="space-y-1.5">
                    {riseEvents.map((e) => (
                      <li key={e.key} className="flex gap-2 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2.5 py-1.5">
                        <span className="shrink-0 font-data text-[9.5px] text-[var(--cv-gold)]">{e.date}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] leading-snug text-[var(--cv-ink)]">{e.title}</span>
                          <span className="mt-0.5 block font-data text-[9px] text-[var(--cv-ink-soft)]">
                            {e.srcN ?? 1} src · {e.kind}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <Sub>WHAT HIT THEM — DOCUMENTED SHOCKS</Sub>
                {shockEvents.length === 0 ? (
                  <HonestEmpty
                    what="No disaster, security or removal record inside this window in the WATCH register (grade U)."
                    why="no register entry matches the window and scope"
                  />
                ) : (
                  <ul className="space-y-1.5">
                    {shockEvents.map((e) => (
                      <li key={e.key} className="flex gap-2 rounded-[6px] border border-[var(--cv-hazard)]/30 bg-[var(--cv-hazard)]/[0.06] px-2.5 py-1.5">
                        <span className="shrink-0 font-data text-[9.5px] text-[var(--cv-hazard)]">{e.date}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] leading-snug text-[var(--cv-ink)]">{e.title}</span>
                          <span className="mt-0.5 block font-data text-[9px] text-[var(--cv-ink-soft)]">
                            {e.srcN ?? 1} src · {e.kind}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </Panel>

      {/* ================= — TENURE COMPARISON MATRIX ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub icon={Table2}>TENURE COMPARISON MATRIX — ALL {tenures.length} ADMINISTRATIONS · SORTABLE</Sub>
        <div className="max-h-96 overflow-y-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-[1] bg-[var(--cv-surface)]">
              <tr>
                <th className="border-b border-[var(--cv-line)] px-2.5 py-2 font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">#</th>
                <th className="border-b border-[var(--cv-line)] px-2.5 py-2">
                  <button type="button" onClick={() => toggleSort("exec")} className="font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)] hover:text-[var(--cv-gold-bright)]">
                    executive {sortKey === "exec" ? (sortDir === 1 ? "▲" : "▼") : ""}
                  </button>
                </th>
                <th className="border-b border-[var(--cv-line)] px-2.5 py-2 font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">scope</th>
                <th className="border-b border-[var(--cv-line)] px-2.5 py-2">
                  <button type="button" onClick={() => toggleSort("span")} className="font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)] hover:text-[var(--cv-gold-bright)]">
                    span mo {sortKey === "span" ? (sortDir === 1 ? "▲" : "▼") : ""}
                  </button>
                </th>
                <th className="border-b border-[var(--cv-line)] px-2.5 py-2 font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">status</th>
                <th className="border-b border-[var(--cv-line)] px-2.5 py-2">
                  <button type="button" onClick={() => toggleSort("ind")} className="font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)] hover:text-[var(--cv-gold-bright)]">
                    indicators observed {sortKey === "ind" ? (sortDir === 1 ? "▲" : "▼") : ""}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {matrixRows.map(({ t, span }, i) => {
                const meta = statusMetaOf(t.status);
                const selected = t.id === selId;
                return (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedId(t.id)}
                    className={`cursor-pointer border-b border-[var(--cv-line)]/60 transition-colors last:border-0 ${
                      selected ? "bg-[var(--cv-gold)]/[0.07]" : "hover:bg-[var(--cv-surface-2)]/50"
                    }`}
                  >
                    <td className="px-2.5 py-1.5 font-data text-[9.5px] text-[var(--cv-grey)]">{i + 1}</td>
                    <td className={`max-w-[220px] truncate px-2.5 py-1.5 text-[11.5px] font-medium ${selected ? "text-[var(--cv-gold-bright)]" : "text-[var(--cv-ink)]"}`} title={t.executive}>
                      {t.executive}
                    </td>
                    <td className="px-2.5 py-1.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">{SCOPE_SHORT[t.scope] ?? t.scope}</td>
                    <td className="whitespace-nowrap px-2.5 py-1.5 font-data text-[10.5px] text-[var(--cv-ink-soft)]">
                      {span}
                      {t.until === null ? <span className="ml-1 text-[9px] text-[var(--cv-gold)]">ongoing</span> : null}
                    </td>
                    <td className="px-2.5 py-1.5">
                      <StatusChip tone={meta.tone}>{meta.label}</StatusChip>
                    </td>
                    <td className="px-2.5 py-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-data text-[10.5px] text-[var(--cv-ink)]">{t.indicatorCount}</span>
                        <MiniBar value={t.indicatorCount} max={maxInd} tone={t.indicatorCount === 0 ? "blue" : "gold"} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
          click any row to load its dossier · indicator count = sourced observations with reporting year inside the window
        </p>
      </Panel>

      {/* ================= §12.4 — INSTITUTIONAL ANALYSIS ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub icon={Scale}>INSTITUTIONAL ANALYSIS — WHO HOLDS WHICH POWER</Sub>
        {/* flow strip */}
        <div className="mb-4 grid gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
          {[
            { step: "FUNDS", text: "NFC awards move federal revenue to provinces", lawId: "article-160-nfc" },
            { step: "DEVOLVES / IMPLEMENTS", text: "provinces execute devolved sectors via departments", lawId: "amendment-18" },
            { step: "AUDITS / PROSECUTES", text: "accountability of public-office holders", lawId: "nab-1999" },
          ].map((n, i) => (
            <div key={n.step} className="contents">
              {i > 0 && (
                <div aria-hidden className="hidden items-center justify-center font-data text-[14px] text-[var(--cv-gold)] md:flex">
                  →
                </div>
              )}
              <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)]/40 px-3 py-2">
                <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">{n.step}</div>
                <div className="mt-0.5 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{n.text}</div>
                {lawById.get(n.lawId) && (
                  <div className="mt-1">
                    <LawChip law={lawById.get(n.lawId) as LawRecord} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        {laws === null ? (
          <HonestEmpty
            what="law_policy.json could not be loaded — the institutional-powers explainer is unavailable."
            why="network or dataset failure"
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {POWER_DOMAINS.map((d) => (
              <div key={d.id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                <div className="font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">{d.label}</div>
                <p className="mt-1 text-[11px] leading-snug text-[var(--cv-ink-soft)]">{d.body}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {d.laws
                    .map((id) => lawById.get(id))
                    .filter((l): l is LawRecord => l !== undefined)
                    .map((l) => (
                      <LawChip key={l.id} law={l} />
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
          {gov.policyTracking?.note} Enacted instruments are also attached to the matching tenure dossier&apos;s documented-moves list.
        </p>
      </Panel>

      {/* accountability rule strip */}
      <Panel className="border-l-[3px] border-l-[var(--cv-gold)] p-4 sm:p-5">
        <MonoTag>accountability distinction</MonoTag>
        <p className="mt-1.5 text-[13px] font-semibold text-[var(--cv-ink)]">Officeholder ≠ personal credit for institutional performance</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{gov.meta.honesty}</p>
      </Panel>

      <SourceNote>
        {govSources} · {tenureSrc} · {watchSrc} · {lawSrc}
      </SourceNote>
      <div className="pb-1">
        <UnknownChip label="observation-in-window only — causality never asserted" />
      </div>
    </div>
  );
}

function LawChip({ law }: { law: LawRecord }) {
  return (
    <a
      href={law.source}
      target="_blank"
      rel="noopener noreferrer"
      title={law.summary}
      className="inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-1 text-[10px] font-semibold text-[var(--cv-ink)] transition-colors hover:border-[var(--cv-gold)]/60"
    >
      <span className="max-w-[240px] truncate">{law.title}</span>
      {law.year ? <span className="font-data text-[9px] text-[var(--cv-grey)]">{law.year}</span> : null}
      <GradeChip grade={law.grade} />
    </a>
  );
}
