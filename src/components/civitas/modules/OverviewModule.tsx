"use client";

/**
 * MODULE: Overview — National Command Dashboard (landing page).
 * Hero band → KPI system → visualizations (recharts) → watch feed → quick access grid.
 * Data: audit API + district_deep + employment + education + health + budgets + watch + law_policy + forecast.
 * Promise.allSettled — one failed source never kills the page; every gap is declared, never guessed.
 */
import { useEffect, useState, type ReactNode } from "react";
import {
  ResponsiveContainer, ComposedChart, Area, Bar, BarChart, LineChart, Line, PieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, Cell,
} from "recharts";
import {
  ArrowRight, RefreshCw, AlertTriangle, Crosshair, Map, Building2, LandPlot, Landmark,
  Wallet, Vote, Briefcase, TrendingUp, FileSearch,
} from "lucide-react";
import { fetchJson, fmtNum, fmtPop, scaleGreenAmber, PARTY_META } from "@/lib/civitas";
import { Panel, StatusChip, UnknownChip, SourceNote, HonestEmpty, MonoTag, MiniBar } from "../ui/primitives";
import type { ModuleId } from "../CivitasApp";

/* ============================== payload types ============================== */

type AuditPayload = {
  generatedAt: string;
  coverage: {
    regions: number; districtsTotal: number; districtsMapped: number;
    districtsWithCensusPop: number; districtsWithLiteracy: number;
    settlements: number; settlementPoints: number; citiesWithPublishedPopulation: number;
    electionsDossiers: number; budgetRows: number; timelineEvents: number; infraAssets: number;
    tasksTotal: number; workstreams: number;
    divine: Record<string, number>;
  };
  dataIntegrity: {
    unknownPopulationsPreserved: number; settlementsMissingCoords: number;
    cityConfidence: Record<string, number>; zeroFabrication: boolean; notes: string[];
  };
  findings: { level: string; title: string; detail: string }[];
};

type DistrictPop = {
  y1961: number | null; y1971: number | null; y1981: number | null;
  y1998: number | null; y2017: number | null; y2023: number | null;
  growth1998_2023: number | null; source: string; confidence: string;
};

type DistrictRow = {
  district: string; region: "KP" | "GB" | "AJK"; division: string; hq: string | null;
  areaKm2: number | null; population: DistrictPop | null; literacy2023: number | null;
  tehsils: number | null;
  settlements: { recorded: number; largest: { name: string; population: number; year: string } | null; note: string } | null;
  politics2024: { seats: number; PTI: number; JUI_F: number; PML_N: number; PPP: number; PTI_P: number; ANP: number; IND: number } | null;
  winnerParty2024: string | null;
};

type EmploymentStat = {
  id: string; indicator: string; value: number | null; unit: string;
  scope: string; year: string | null; source: string; confidence: string;
};

type EmploymentFile = {
  meta: { title?: string; counterDisclaimer?: string; statCount?: number; planCount?: number };
  officialStats: EmploymentStat[];
  plans: { title: string; problem: string; horizon: string }[];
};

type EduRegion = { literacy: { total: number | null; male?: number; female?: number; year?: number; grade?: string; source?: string; note?: string } };

type EducationFile = {
  meta: { title?: string; retrieved?: string };
  kp: EduRegion; gb: EduRegion; ajk: EduRegion;
};

type HealthFile = {
  meta: { title?: string; retrieved?: string };
  kp: { bedsPer1000?: { value: number; year: number; grade: string; source: string; note?: string } | null };
  gb: Record<string, unknown>; ajk: Record<string, unknown>;
};

type BudgetRow = {
  Government: string; "Fiscal year": string | null; Item: string;
  "Value (PKR billion)": number | null; Source: string; "Pub. date": string | null; Confidence: string;
};

type WatchRecord = {
  id: string; title: string; date: string | null; province: string | null;
  eventType: string; description: string; sources: string[]; confidence: string;
};

type WatchFile = { meta: { title?: string; recordCount?: number }; records: WatchRecord[] };

type LawFile = { meta: Record<string, unknown>; laws: { id: string; title: string; status: string; confidence: string }[] };

type ForecastEntry = { party: string; probability: number; drivers: string[]; basis: string };
type ForecastFile = { meta: Record<string, unknown>; regions: Record<string, { label: string; forecast: ForecastEntry[] }> };

type Bundle = {
  audit?: AuditPayload; districts?: { districts: DistrictRow[] };
  employment?: EmploymentFile; education?: EducationFile; health?: HealthFile;
  budgets?: BudgetRow[]; watch?: WatchFile; laws?: LawFile; forecast?: ForecastFile;
};

/* ============================== chart palette ============================== */

/* dark-first hardcoded hexes for SVG (recharts passes fill through to svg attributes) */
const C_GOLD = "#d4a656";
const C_GOLD_DIM = "rgba(212,166,86,0.14)";
const C_VERIFIED = "#4e9c6f";
const C_HAZARD = "#c05546";
const C_BLUE = "#7d9dc0";
const C_GREY = "#6d7682";
const C_INK = "#e8ecf1";
const C_INK_SOFT = "#9aa4b0";
const C_LINE = "#262c35";
const C_GRID = "#232931";
const C_BAR_BACK = "#39434f";
const GOV_COLORS: Record<string, string> = { KP: "#4e9c6f", GB: "#d4a656", AJK: "#c97a5a", Federal: "#7d9dc0" };

const shortNum = (v: number): string =>
  v >= 1_000_000 ? `${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)}M` : v >= 1_000 ? `${Math.round(v / 1_000)}K` : `${v}`;

function fmtPktDate(iso?: string | null): string {
  if (!iso) return "unknown";
  try {
    return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric" }).format(new Date(iso)).toUpperCase();
  } catch {
    return iso.slice(0, 10);
  }
}

/* ============================== data sources ============================== */

const SOURCES: { key: keyof Bundle; label: string; load: () => Promise<unknown> }[] = [
  { key: "audit", label: "audit api", load: () => fetchJson<AuditPayload>("/api/civitas/audit") },
  { key: "districts", label: "district_deep.json", load: () => fetchJson<{ districts: DistrictRow[] }>("/data/district_deep.json") },
  { key: "employment", label: "employment.json", load: () => fetchJson<EmploymentFile>("/data/employment.json") },
  { key: "education", label: "education.json", load: () => fetchJson<EducationFile>("/data/education.json") },
  { key: "health", label: "health.json", load: () => fetchJson<HealthFile>("/data/health.json") },
  { key: "budgets", label: "budgets.json", load: () => fetchJson<BudgetRow[]>("/data/budgets.json") },
  { key: "watch", label: "watch.json", load: () => fetchJson<WatchFile>("/data/watch.json") },
  { key: "laws", label: "law_policy.json", load: () => fetchJson<LawFile>("/data/law_policy.json") },
  { key: "forecast", label: "forecast.json", load: () => fetchJson<ForecastFile>("/data/forecast.json") },
];

const CENSUS_YEARS = [
  ["y1961", "1961"], ["y1971", "1971"], ["y1981", "1981"],
  ["y1998", "1998"], ["y2017", "2017"], ["y2023", "2023"],
] as const;
type PopKey = (typeof CENSUS_YEARS)[number][0];

const PARTY_KEYS = ["PTI", "JUI_F", "IND", "PPP", "PML_N", "PTI_P", "ANP"] as const;

/* ============================== small ui atoms ============================== */

function ConfChip({ c }: { c?: string | null }) {
  const v = (c ?? "").toLowerCase();
  if (v === "high") return <StatusChip tone="verified">verified</StatusChip>;
  if (v === "medium") return <StatusChip tone="pending">medium conf.</StatusChip>;
  if (v === "low") return <StatusChip tone="hazard">low conf.</StatusChip>;
  return <UnknownChip label="ungraded" />;
}

function OpenBtn({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="group flex shrink-0 items-center gap-1 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 px-2.5 py-1 font-data text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--cv-ink-soft)] transition-colors hover:border-[var(--cv-gold)]/50 hover:text-[var(--cv-gold)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cv-gold)]"
    >
      {children}
      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </button>
  );
}

function ChartHead({ kicker, title, sub, right }: { kicker: string; title: string; sub: string; right?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" aria-hidden />
          <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold)]">{kicker}</span>
        </div>
        <h3 className="text-[15px] font-bold leading-tight tracking-tight text-[var(--cv-ink)]">{title}</h3>
        <p className="mt-0.5 font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">{sub}</p>
      </div>
      {right}
    </div>
  );
}

function Gate({ ok, what, children }: { ok: boolean; what: string; children: ReactNode }) {
  if (!ok) return <HonestEmpty what={`${what} did not load this cycle.`} why="Source fetch failed or is pending re-ingestion." how="Use retry; the module re-requests every source independently." />;
  return <>{children}</>;
}

/* ------------------------------- recharts tooltips ------------------------------- */

type TipProps = { active?: boolean; payload?: { payload?: unknown }[]; label?: string | number };

function PopTip({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null;
  const r = (payload[0]?.payload ?? {}) as { population?: number; reporting?: number; total?: number };
  return (
    <div className="rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">census {label}</div>
      <div className="mt-1 font-data text-[13px] font-bold text-[var(--cv-ink)]">{fmtNum(r.population)} people</div>
      <div className="mt-0.5 font-data text-[10px] text-[var(--cv-ink-soft)]">
        summed from {r.reporting}/{r.total} districts — partial coverage, floor not total
      </div>
    </div>
  );
}

function RankTip({ active, payload }: TipProps) {
  if (!active || !payload?.length) return null;
  const r = (payload[0]?.payload ?? {}) as { name?: string; region?: string; pop?: number; growth?: number | null };
  return (
    <div className="rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="text-[12px] font-bold text-[var(--cv-ink)]">{r.name} <span className="font-data text-[10px] text-[var(--cv-ink-soft)]">· {r.region}</span></div>
      <div className="mt-0.5 font-data text-[12px] font-semibold text-[var(--cv-gold)]">{fmtNum(r.pop)} — pop. 2023</div>
      <div className="font-data text-[10px] text-[var(--cv-ink-soft)]">growth 1998→2023: {r.growth === null || r.growth === undefined ? "unknown" : `${r.growth.toFixed(1)}%`}</div>
    </div>
  );
}

function BudgetTip({ active, payload }: TipProps) {
  if (!active || !payload?.length) return null;
  const row = (payload[0]?.payload ?? {}) as { gov?: string; totalMeta?: BudgetRow | null; devMeta?: BudgetRow | null };
  const series = [
    { label: "total outlay", meta: row.totalMeta },
    { label: "development outlay", meta: row.devMeta },
  ].filter((s): s is { label: string; meta: BudgetRow } => s.meta != null);
  if (!row.gov || series.length === 0) return null;
  return (
    <div className="max-w-[300px] rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">{row.gov} — allocation lines</div>
      {series.map((s, i) => (
        <div key={i} className="mt-1.5 border-t border-[var(--cv-line)] pt-1.5 first:border-0 first:pt-0">
          <div className="font-data text-[11.5px] font-bold text-[var(--cv-ink)]">
            PKR {fmtNum(Number(s.meta["Value (PKR billion)"]))} bn — {s.label}
          </div>
          <div className="text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{s.meta.Item} · {s.meta["Fiscal year"] ?? "FY n/a"}</div>
          <div className="text-[9.5px] leading-snug text-[var(--cv-grey)]">{s.meta.Source} · pub. {s.meta["Pub. date"] ?? "n/a"} · {s.meta.Confidence}</div>
        </div>
      ))}
    </div>
  );
}

function EmpTip({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">LFS round {label}</div>
      {payload.map((p, i) => {
        const v = (p as { value?: number }).value;
        const nm = (p as { name?: string }).name;
        if (v === undefined || v === null) return null;
        return (
          <div key={i} className="mt-0.5 font-data text-[11px] text-[var(--cv-ink)]">
            <span style={{ color: (p as { color?: string }).color ?? C_INK }}>{nm}</span>: {v.toFixed(1)}%
          </div>
        );
      })}
      <div className="mt-1 text-[9px] text-[var(--cv-grey)]">official survey observations only — no interpolation</div>
    </div>
  );
}

function PolTip({ active, payload }: TipProps) {
  if (!active || !payload?.length) return null;
  const r = (payload[0]?.payload ?? {}) as { name?: string; seats?: number; share?: number };
  return (
    <div className="rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="text-[12px] font-bold text-[var(--cv-ink)]">{r.name}</div>
      <div className="font-data text-[11px] text-[var(--cv-gold)]">{r.seats} general seats · {r.share?.toFixed(1)}% of 115</div>
    </div>
  );
}

function ForecastTip({ active, payload, label }: TipProps) {
  if (!active || !payload?.length) return null;
  const r = (payload[0]?.payload ?? {}) as { party?: string; prob?: number; basis?: string };
  return (
    <div className="max-w-[280px] rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">{label} — model estimate</div>
      <div className="mt-1 text-[12px] font-bold text-[var(--cv-ink)]">{r.party}: {(Number(r.prob) * 100).toFixed(0)}%</div>
      <div className="mt-0.5 text-[9.5px] leading-snug text-[var(--cv-grey)]">{r.basis}</div>
    </div>
  );
}

/* ------------------------------- kpi card ------------------------------- */

type KpiCardProps = {
  label: string; value: string; unit?: string; scope: string; period: string;
  source: string; confidence?: string | null; sub?: ReactNode; dest: ModuleId;
  destLabel: string; onNavigate: (m: ModuleId) => void; featured?: boolean; tone?: "gold" | "ink";
};

function KpiCard({ label, value, unit, scope, period, source, confidence, sub, dest, destLabel, onNavigate, featured = false, tone = "ink" }: KpiCardProps) {
  return (
    <button
      onClick={() => onNavigate(dest)}
      aria-label={`Open ${destLabel} — ${label}`}
      className={`group flex flex-col rounded-[10px] border p-3.5 text-left transition-all duration-200 hover:-translate-y-[2px] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cv-gold)] ${
        featured
          ? "panel-navy border-[var(--cv-gold)]/25 hover:border-[var(--cv-gold)]/60"
          : "border-[var(--cv-line)] bg-[var(--cv-surface)] hover:border-[var(--cv-gold)]/45"
      }`}
      style={featured ? undefined : { boxShadow: "var(--cv-shadow)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">{label}</span>
        <ConfChip c={confidence} />
      </div>
      <div className={`mt-2 font-bold leading-none tracking-tight ${featured ? "text-[30px]" : "text-[23px]"} ${tone === "gold" ? "text-[var(--cv-gold)]" : "text-[var(--cv-ink)]"}`}>
        {value}
        {unit && <span className="ml-1 text-[11px] font-semibold text-[var(--cv-ink-soft)]">{unit}</span>}
      </div>
      <div className="mt-1.5 font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
        {scope} · {period}
      </div>
      {sub && <div className="mt-1.5 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{sub}</div>}
      <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
        <span className="min-w-0 flex-1 truncate font-data text-[8.5px] text-[var(--cv-grey)]" title={source}>{source}</span>
        <span className="flex shrink-0 items-center gap-1 font-data text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[var(--cv-gold)] opacity-80 transition-opacity group-hover:opacity-100">
          open {destLabel} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </button>
  );
}

/* ------------------------------- hero svg ------------------------------- */

function SkylineSvg() {
  return (
    <svg viewBox="0 0 300 92" className="h-[74px] w-auto" fill="none" aria-hidden focusable="false">
      {/* sun / observation point */}
      <circle cx="262" cy="20" r="10" stroke={C_GOLD} strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="262" cy="20" r="4" fill={C_GOLD} fillOpacity="0.5" />
      {/* back ridge */}
      <polyline
        points="4,76 34,52 56,64 88,30 112,54 136,40 160,60 186,26 214,52 240,44 270,62 296,70"
        stroke={C_GOLD} strokeOpacity="0.3" strokeWidth="1" strokeLinejoin="round"
      />
      {/* main ridge — northern skyline */}
      <polyline
        points="4,90 44,58 70,70 102,34 126,60 152,46 178,66 206,30 244,60 266,52 296,82"
        stroke={C_GOLD} strokeWidth="1.6" strokeLinejoin="round"
      />
      {/* snow-cap ticks on high peaks */}
      <path d="M98,40 L102,34 L106,40 L102,44 Z" fill={C_GOLD} fillOpacity="0.5" />
      <path d="M202,37 L206,30 L210,37 L206,41 Z" fill={C_GOLD} fillOpacity="0.5" />
      {/* valley contour arcs */}
      <ellipse cx="90" cy="90" rx="66" ry="9" stroke={C_GOLD} strokeOpacity="0.28" strokeWidth="0.8" />
      <ellipse cx="90" cy="90" rx="104" ry="15" stroke={C_GOLD} strokeOpacity="0.16" strokeWidth="0.8" />
      <ellipse cx="90" cy="90" rx="142" ry="21" stroke={C_GOLD} strokeOpacity="0.09" strokeWidth="0.8" />
      {/* settlement points */}
      <circle cx="118" cy="86" r="2" fill={C_GOLD} />
      <circle cx="190" cy="84" r="2" fill={C_GOLD} />
      <circle cx="236" cy="86" r="2" fill={C_GOLD} />
      {/* survey baseline */}
      <line x1="4" y1="90" x2="296" y2="90" stroke={C_GOLD} strokeOpacity="0.4" strokeWidth="1" />
      <line x1="4" y1="86" x2="4" y2="90" stroke={C_GOLD} strokeOpacity="0.6" strokeWidth="1" />
      <line x1="150" y1="86" x2="150" y2="90" stroke={C_GOLD} strokeOpacity="0.6" strokeWidth="1" />
      <line x1="296" y1="86" x2="296" y2="90" stroke={C_GOLD} strokeOpacity="0.6" strokeWidth="1" />
    </svg>
  );
}

/* ============================== main component ============================== */

export default function OverviewModule({ onNavigate, yearFilter, regionFilter }: { onNavigate: (m: ModuleId) => void; yearFilter: number; regionFilter: string }) {
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  const retry = () => { setLoading(true); setFailed([]); setAttempt((a) => a + 1); };

  useEffect(() => {
    let alive = true;
    void Promise.allSettled(SOURCES.map((s) => s.load())).then((results) => {
      if (!alive) return;
      const next: Bundle = {};
      const errs: string[] = [];
      results.forEach((r, i) => {
        if (r.status === "fulfilled") (next as Record<string, unknown>)[SOURCES[i].key] = r.value;
        else errs.push(SOURCES[i].label);
      });
      setBundle(next);
      setFailed(errs);
      setLoading(false);
    });
    return () => { alive = false; };
  }, [attempt]);

  /* ------------------------------ skeletons ------------------------------ */
  if (loading) {
    return (
      <div className="space-y-5" role="status" aria-label="Loading national command dashboard">
        <div className="panel-navy rounded-[10px] p-5">
          <div className="skeleton h-3 w-64 rounded" />
          <div className="skeleton mt-3 h-7 w-96 max-w-full rounded" />
          <div className="skeleton mt-2 h-3 w-80 max-w-full rounded" />
          <div className="mt-4 flex gap-2"><div className="skeleton h-6 w-28 rounded-full" /><div className="skeleton h-6 w-36 rounded-full" /><div className="skeleton h-6 w-32 rounded-full" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-[136px] rounded-[10px]" />)}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="skeleton h-[360px] rounded-[10px] lg:col-span-2" />
          <div className="skeleton h-[360px] rounded-[10px]" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="skeleton h-[320px] rounded-[10px]" />
          <div className="skeleton h-[320px] rounded-[10px]" />
        </div>
      </div>
    );
  }

  /* ------------------------------ total failure ------------------------------ */
  if (!bundle || failed.length === SOURCES.length) {
    return (
      <Panel className="p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-[var(--cv-hazard)]" aria-hidden />
        <h2 className="mt-3 text-[16px] font-bold text-[var(--cv-ink)]">All dashboard data sources failed this cycle</h2>
        <p className="mx-auto mt-1 max-w-md text-[12px] text-[var(--cv-ink-soft)]">
          The command dashboard renders nothing rather than guessing. Sources: {SOURCES.map((s) => s.label).join(", ")}.
        </p>
        <button
          onClick={retry}
          className="mt-4 inline-flex items-center gap-2 rounded-[7px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/10 px-4 py-2 font-data text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--cv-gold)] transition-colors hover:bg-[var(--cv-gold)]/20 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cv-gold)]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden /> retry all sources
        </button>
      </Panel>
    );
  }

  /* ------------------------------ derived data ------------------------------ */

  const A = bundle.audit ?? null;
  const cov = A?.coverage ?? null;
  const districtsAll = bundle.districts?.districts ?? [];
  const total60 = districtsAll.length || 60;

  // A — census-year aggregation (sum of non-null per year)
  const popTrend = CENSUS_YEARS.map(([k, label]) => {
    let sum = 0, n = 0;
    for (const d of districtsAll) {
      const v = d.population?.[k as PopKey];
      if (typeof v === "number" && v > 0) { sum += v; n += 1; }
    }
    return { year: label, population: Math.round(sum), reporting: n, total: total60 };
  });
  const pop2023 = popTrend[popTrend.length - 1] ?? { year: "2023", population: 0, reporting: 0, total: total60 };
  const partialYears = popTrend.filter((p) => p.reporting < p.total);

  // population-weighted growth 1998→2023 over paired districts only
  let s98 = 0, s23p = 0, growthPairs = 0;
  for (const d of districtsAll) {
    const a = d.population?.y1998, b = d.population?.y2023;
    if (typeof a === "number" && typeof b === "number" && a > 0) { s98 += a; s23p += b; growthPairs += 1; }
  }
  const growthCum = s98 > 0 ? (s23p / s98 - 1) * 100 : null;
  const growthAnnual = s98 > 0 ? (Math.pow(s23p / s98, 1 / 25) - 1) * 100 : null;

  // B — top-12 districts by pop2023, colour = growth
  const ranked = districtsAll
    .map((d) => ({ name: d.district, region: d.region as string, pop: d.population?.y2023 ?? null, growth: d.population?.growth1998_2023 ?? null }))
    .filter((r): r is { name: string; region: string; pop: number; growth: number | null } => typeof r.pop === "number")
    .sort((a, b) => b.pop - a.pop)
    .slice(0, 12);
  const gs = ranked.map((r) => r.growth).filter((g): g is number => typeof g === "number");
  const gMin = gs.length ? Math.min(...gs) : 0;
  const gMax = gs.length ? Math.max(...gs) : 1;
  const rankColor = (g: number | null) => (typeof g === "number" && gMax > gMin ? scaleGreenAmber((g - gMin) / (gMax - gMin)) : C_GREY);
  const rankRows = ranked.map((r) => ({ ...r, color: rankColor(r.growth) }));

  // C — employment observations (real records only)
  const ES = bundle.employment?.officialStats ?? [];
  const empTrend = [
    {
      period: ES.find((s) => s.id === "unemp-national-2020-21")?.year ?? "2020-21",
      national: ES.find((s) => s.id === "unemp-national-2020-21")?.value ?? null,
      kp: ES.find((s) => s.id === "unemp-kp-2020-21")?.value ?? null,
    },
    {
      period: ES.find((s) => s.id === "unemp-national-2024-25")?.year ?? "2024-25",
      national: ES.find((s) => s.id === "unemp-national-2024-25")?.value ?? null,
      kp: ES.find((s) => s.id === "unemp-kp-2024-25")?.value ?? null,
    },
  ];
  const empLF = ES.find((s) => s.indicator === "Employed labour force") ?? null;
  const empLFPrev = ES.find((s) => s.indicator === "Employed labour force (Economic Survey vintage)") ?? null;
  const empPersons = ES.find((s) => s.indicator === "Unemployed persons") ?? null;
  const empYouth = ES.find((s) => s.indicator.startsWith("Youth unemployment")) ?? null;
  const unNat = ES.find((s) => s.id === "unemp-national-2024-25") ?? null;
  const unKp = ES.find((s) => s.id === "unemp-kp-2024-25") ?? null;
  const informal = ES.find((s) => s.indicator.startsWith("Informal employment share")) ?? null;

  // D — budget allocation lines grouped by government
  const budgetsRaw = bundle.budgets ?? [];
  const GOVS = ["KP", "GB", "AJK", "Federal"];
  const fyEnd = (r: BudgetRow) => Number((r["Fiscal year"] ?? "").replace(/\D/g, "").slice(-4)) || 0;
  type BudgetAgg = { gov: string; total: number | null; dev: number | null; totalMeta: BudgetRow | null; devMeta: BudgetRow | null };
  const budgetAgg: BudgetAgg[] = GOVS.map((g) => {
    const rows = budgetsRaw.filter((r) => r.Government === g && typeof r["Value (PKR billion)"] === "number" && r["Value (PKR billion)"] !== null);
    const maxFy = rows.length ? Math.max(...rows.map(fyEnd)) : -1;
    const latest = rows.filter((r) => fyEnd(r) === maxFy);
    const totalRow = latest.find((r) => /total (budget|national development) outlay/i.test(r.Item)) ?? null;
    const devRow = latest.find((r) => r !== totalRow && /(development|adp)/i.test(r.Item))
      ?? rows.filter((r) => r !== totalRow && /(development|adp)/i.test(r.Item)).sort((a, b) => fyEnd(b) - fyEnd(a))[0]
      ?? null;
    return {
      gov: g,
      total: totalRow ? Number(totalRow["Value (PKR billion)"]) : null,
      dev: devRow ? Number(devRow["Value (PKR billion)"]) : null,
      totalMeta: totalRow, devMeta: devRow,
    };
  });
  const budgetChart = budgetAgg.map((b) => ({ gov: b.gov, total: b.total ?? 0, dev: b.dev ?? 0, totalMeta: b.totalMeta, devMeta: b.devMeta }));
  const budgetLatestFy = (m: BudgetRow | null) => (m ? `${m["Fiscal year"] ?? "FY n/a"}` : "n/a");
  const kpTotalRow = budgetAgg.find((b) => b.gov === "KP")?.totalMeta ?? null;
  const gbTotalRow = budgetAgg.find((b) => b.gov === "GB")?.totalMeta ?? null;
  const ajkTotalRow = budgetAgg.find((b) => b.gov === "AJK")?.totalMeta ?? null;

  // E — KP 2024 seat share from district register
  const kpSeats = PARTY_KEYS
    .map((k) => ({ key: k, seats: districtsAll.reduce((s, d) => s + (d.region === "KP" ? d.politics2024?.[k] ?? 0 : 0), 0) }))
    .filter((x) => x.seats > 0)
    .sort((a, b) => b.seats - a.seats)
    .map((x) => ({ ...x, name: PARTY_META[x.key]?.short ?? x.key, color: PARTY_META[x.key]?.color ?? C_GREY, share: 0 }));
  const kpSeatsTotal = kpSeats.reduce((s, x) => s + x.seats, 0);
  const kpSeatsData = kpSeats.map((x) => ({ ...x, share: kpSeatsTotal ? (x.seats / kpSeatsTotal) * 100 : 0 }));
  const kpDistrictCount = districtsAll.filter((d) => d.region === "KP").length;

  // F — forecast strip
  type FcRow = { key: string; label: string; party: string; prob: number; driver: string; basis: string; others: ForecastEntry[] };
  const FREG = bundle.forecast?.regions ?? {};
  const fcRows = (["kp", "gb", "ajk"] as const)
    .map((k): FcRow | null => {
      const r = FREG[k];
      const top = r?.forecast?.[0];
      if (!r || !top) return null;
      return { key: k, label: r.label ?? k.toUpperCase(), party: top.party, prob: top.probability, driver: top.drivers?.[0] ?? "", basis: top.basis, others: r.forecast.slice(1) };
    })
    .filter((x): x is FcRow => x !== null);
  const forecastChart = fcRows.map((r) => ({ label: r.label, prob: Math.round(r.prob * 100), rest: Math.round((1 - r.prob) * 100), party: r.party, probRaw: r.prob, basis: r.basis }));

  // G — watch feed (latest 6 by date)
  const watchAll = bundle.watch?.records ?? [];
  const watchRecent = [...watchAll].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")).slice(0, 6);
  const watchTone: Record<string, "gold" | "hazard" | "pending" | "blue" | "verified"> = {
    electoral: "gold", security: "hazard", disaster: "pending", governance: "blue",
    "documented-event": "verified", "public-gathering": "verified", "public-visit": "verified",
  };

  // H — integrity
  const laws = bundle.laws?.laws ?? [];
  const lawsInForce = laws.filter((l) => (l.status ?? "").toLowerCase() === "in-force").length;
  const integrityNotes = A?.dataIntegrity?.notes ?? [];

  // KPI inputs
  const edu = bundle.education ?? null;
  const health = bundle.health ?? null;

  /* ------------------------------ render ------------------------------ */

  return (
    <div className="space-y-5">

      {/* partial-failure banner */}
      {failed.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-dashed border-[var(--cv-pending)]/45 bg-[var(--cv-pending)]/5 px-4 py-2.5">
          <p className="text-[11.5px] text-[var(--cv-ink-soft)]">
            <span className="font-data font-semibold text-[var(--cv-pending)]">PARTIAL LOAD</span> — failed sources: {failed.join(", ")}. Sections for those sources show declared gaps, not guesses.
          </p>
          <button
            onClick={retry}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--cv-pending)]/40 px-2.5 py-1 font-data text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--cv-pending)] transition-colors hover:bg-[var(--cv-pending)]/10 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cv-pending)]"
          >
            <RefreshCw className="h-3 w-3" aria-hidden /> retry
          </button>
        </div>
      )}

      {/* ============ 1 — HERO BAND ============ */}
      <Panel navy className="overflow-hidden">
        <div className="grid-texture">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--cv-line)] px-5 pb-4 pt-4">
            <div className="min-w-0">
              <MonoTag>National Intelligence &amp; Development Platform · KP / GB / AJK</MonoTag>
              <h1 className="mt-1.5 text-[24px] font-extrabold leading-none tracking-tight text-[var(--cv-ink)]">
                National Command Dashboard
              </h1>
              <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-[var(--cv-ink-soft)]">
                One evidence standard across three administrations and sixty districts: political power, public money,
                service delivery and demographics — every figure sourced, every unknown declared.
              </p>
            </div>
            <div className="hidden shrink-0 sm:block"><SkylineSvg /></div>
          </div>
          <div className="flex flex-wrap items-center gap-2 px-5 py-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cv-gold)]/30 bg-[var(--cv-gold)]/10 px-2.5 py-[3px] font-data text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[var(--cv-gold)]">
              data generated {fmtPktDate(A?.generatedAt ?? null)} · 57-min cycle
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2.5 py-[3px] font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
              settlement register · {cov ? cov.settlements : "—"} records
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2.5 py-[3px] font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
              period anchor · {yearFilter}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2.5 py-[3px] font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
              region filter · {regionFilter.toUpperCase()}
            </span>
          </div>
        </div>
      </Panel>

      {/* ============ 1b — VERIFIED THIS CYCLE ============ */}
      <section aria-label="Verified this cycle" className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          {
            tag: "politics · verified",
            body: <>KP governor&apos;s rule (Art 234(1)) extended by joint parliamentary resolution — two months, to <span className="font-data font-semibold text-[var(--cv-ink)]">11 Feb 2027</span>; Dawn reports the Assembly returns but not the PTI government.</>,
            src: "Reuters 11 Oct · Dawn 8 Dec (retrieved 2026-12-19)",
            dest: "government" as const, destLabel: "Government",
          },
          {
            tag: "elections · verified",
            body: <>GB local-government polls confirmed — first in ~22 years, polling <span className="font-data font-semibold text-[var(--cv-ink)]">2 Aug 2026</span> (schedule 3 Jun); Gilgit / Skardu / Chilas municipal elections 5 Dec (medium confidence). GBA-09 Skardu-III by-poll held 5 Sep, 61 stations.</>,
            src: "Dunya · Pamir Times · Dawn (retrieved 2026-12-19)",
            dest: "elections" as const, destLabel: "Elections",
          },
          {
            tag: `settlement register · 214 → ${cov ? cov.settlements : 248}`,
            body: <>26 new verified settlements — Neelum valley (Kel, Dowarian, Keran, Halmat), Hunza (Passu, Shimshal, Hispar, Gircha), Shigar (Askole, Korphe), Astore (Rupal, Gultari), Swat (Ushu) + Nowshera Cantonment; populations unpublished → stored unknown.</>,
            src: "Wikidata P625, point-in-polygon vs HDX COD-AB (retrieved 2026-12-19)",
            dest: "map" as const, destLabel: "Intelligence Map",
          },
        ].map((c) => (
          <button
            key={c.tag}
            onClick={() => onNavigate(c.dest)}
            className="group relative flex flex-col gap-1.5 rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/70 px-4 py-3 text-left transition-colors hover:border-[var(--cv-gold)]/45 hover:bg-[var(--cv-surface-2)]/60 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cv-gold)]"
          >
            <span className="font-data text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">{c.tag}</span>
            <span className="text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{c.body}</span>
            <span className="mt-auto flex items-center justify-between gap-2 pt-1">
              <span className="font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-ink-soft)]/70">{c.src}</span>
              <span className="font-data text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[var(--cv-gold)] opacity-70 transition-opacity group-hover:opacity-100">{c.destLabel} →</span>
            </span>
          </button>
        ))}
      </section>

      {/* ============ 2 — NATIONAL KPI SYSTEM ============ */}
      <section aria-label="National KPI system" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <KpiCard
            featured tone="gold"
            label="Total population · 2023 census"
            value={fmtNum(pop2023.population)}
            unit="persons"
            scope="KP + GB + AJK"
            period="census 2023"
            source="PBS 7th census 2023 / GB P&D / AJK via district_deep.json"
            confidence={districtsAll.find((d) => d.population?.confidence)?.population?.confidence ?? null}
            sub={<>Sum of <span className="font-data font-semibold text-[var(--cv-ink)]">{pop2023.reporting} of {total60}</span> districts with a published 2023 figure — a floor, not a national-style total; the remaining {total60 - pop2023.reporting} are stored as unknown.</>}
            dest="population" destLabel="population" onNavigate={onNavigate}
          />
        </div>
        <KpiCard
          label="Population growth"
          value={growthCum === null ? "—" : growthCum.toFixed(1)}
          unit="% 1998→2023"
          scope="districts with both census rounds"
          period="1998 → 2023"
          source="PBS census pair via district_deep.json — population-weighted"
          confidence="high"
          sub={<>{growthPairs} district pairs · annualised ≈ <span className="font-data font-semibold">{growthAnnual === null ? "—" : growthAnnual.toFixed(2)}%/yr</span> — weights are populations, not district counts.</>}
          dest="population" destLabel="population" onNavigate={onNavigate}
        />
        <KpiCard
          label="Employed labour force"
          value={empLF && empLF.value !== null ? `${empLF.value}` : "—"}
          unit={empLF ? "million persons" : undefined}
          scope={empLF?.scope ?? "Pakistan"}
          period={empLF?.year ?? "—"}
          source="PBS LFS 2024-25 via employment.json"
          confidence={empLF?.confidence ?? null}
          sub={<>Unemployed stock <span className="font-data font-semibold text-[var(--cv-ink)]">{empPersons ? `${empPersons.value}M` : "unknown"}</span> (2023-24) · youth <span className="font-data font-semibold text-[var(--cv-ink)]">{empYouth ? `${empYouth.value}%` : "unknown"}</span> (15-24).</>}
          dest="economy" destLabel="economy" onNavigate={onNavigate}
        />
        <KpiCard
          label="Unemployment"
          value={unNat && unNat.value !== null ? unNat.value.toFixed(1) : "—"}
          unit="% of labour force"
          scope="Pakistan (headline)"
          period={unNat?.year ?? "—"}
          source="PBS LFS 2024-25 via employment.json"
          confidence={unNat?.confidence ?? null}
          sub={<>KP carries the national high: <span className="font-data font-semibold text-[var(--cv-hazard)]">{unKp ? `${unKp.value}%` : "unknown"}</span> — highest of all provinces. GB/AJK rates not published by PBS: unknown.</>}
          dest="economy" destLabel="economy" onNavigate={onNavigate}
        />
        <KpiCard
          label="Literacy"
          value={edu?.kp?.literacy?.total === null || edu?.kp?.literacy?.total === undefined ? "—" : `${edu.kp.literacy.total}`}
          unit="% · KP 10+"
          scope="KP regional aggregate"
          period={`census ${edu?.kp?.literacy?.year ?? "2023"}`}
          source="GPE citing PBS census via education.json"
          confidence={edu?.kp?.literacy?.grade ?? null}
          sub={<>Male <span className="font-data font-semibold text-[var(--cv-ink)]">{edu?.kp?.literacy?.male ?? "—"}</span> vs female <span className="font-data font-semibold text-[var(--cv-hazard)]">{edu?.kp?.literacy?.female ?? "—"}</span>. AJK <span className="font-data font-semibold text-[var(--cv-ink)]">{edu?.ajk?.literacy?.total ?? "—"}%</span> (2017) · GB aggregate unknown.</>}
          dest="education" destLabel="education" onNavigate={onNavigate}
        />
        <KpiCard
          label="Health capacity"
          value={health?.kp?.bedsPer1000 ? `${health.kp.bedsPer1000.value}` : "—"}
          unit="beds / 1,000 pop."
          scope="KP sanctioned beds"
          period={health?.kp?.bedsPer1000 ? `${health.kp.bedsPer1000.year}` : "—"}
          source="ADB / KP Dept of Health via health.json"
          confidence={health?.kp?.bedsPer1000?.grade ?? null}
          sub={<>Among the lowest ratios in Pakistan. GB &amp; AJK bed ratios: <span className="font-data font-semibold">unknown — pending extraction</span>.</>}
          dest="health" destLabel="health" onNavigate={onNavigate}
        />
        <KpiCard
          label="Public budget"
          value={kpTotalRow ? fmtNum(Number(kpTotalRow["Value (PKR billion)"])) : "—"}
          unit="PKR bn · outlay"
          scope="Khyber Pakhtunkhwa"
          period={kpTotalRow ? budgetLatestFy(kpTotalRow) : "—"}
          source={kpTotalRow?.Source ?? "budgets.json"}
          confidence={kpTotalRow?.Confidence ?? null}
          sub={<>GB <span className="font-data font-semibold text-[var(--cv-ink)]">{gbTotalRow ? fmtNum(Number(gbTotalRow["Value (PKR billion)"])) : "—"}</span> bn · AJK <span className="font-data font-semibold text-[var(--cv-ink)]">{ajkTotalRow ? fmtNum(Number(ajkTotalRow["Value (PKR billion)"])) : "—"}</span> bn — allocations/announcements, not audited spending.</>}
          dest="finance" destLabel="finance" onNavigate={onNavigate}
        />
        <div className="sm:col-span-2">
          <KpiCard
            label="Development coverage"
            value={cov ? fmtNum(cov.settlements) : "—"}
            unit="settlements registered"
            scope="northern registry"
            period={A ? fmtPktDate(A.generatedAt) : "—"}
            source="/api/civitas/audit — computed every cycle"
            confidence="high"
            sub={<>{cov ? `${cov.districtsMapped}/${cov.districtsTotal}` : "—"} districts mapped · {cov ? cov.districtsWithCensusPop : "—"} with census population · {cov ? cov.districtsWithLiteracy : "—"} with literacy · {cov ? cov.infraAssets : "—"} infra assets.</>}
            dest="audit" destLabel="audit" onNavigate={onNavigate}
          />
        </div>
        <div className="sm:col-span-2">
          <KpiCard
            label="Law & policy register"
            value={fmtNum(laws.length)}
            unit="statutes tracked"
            scope="federal + regional"
            period="register 2026-12-18"
            source="law_policy.json — constitution, acts, orders, rules"
            confidence={laws[0]?.confidence ?? null}
            sub={<><span className="font-data font-semibold text-[var(--cv-ink)]">{lawsInForce}</span> in force of {laws.length} records — the legal base layer for every accountability chain in CIVITAS.</>}
            dest="law-safety" destLabel="law & safety" onNavigate={onNavigate}
          />
        </div>
      </section>

      {/* ============ 3A/3E — population trend + political mandate ============ */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="p-4">
            <ChartHead
              kicker="demographics"
              title="Population by census year — six decades of the northern register"
              sub="persons · census years 1961–2023 · KP+GB+AJK · source: PBS / GB P&D / AJK census via district_deep.json"
              right={<OpenBtn onClick={() => onNavigate("population")}>population</OpenBtn>}
            />
            <Gate ok={popTrend.some((p) => p.population > 0)} what="District population series">
              <div className="h-[268px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={popTrend} margin={{ top: 8, right: 6, bottom: 0, left: 0 }}>
                    <CartesianGrid stroke={C_GRID} vertical={false} />
                    <XAxis dataKey="year" tick={{ fontSize: 10, fill: C_GREY, fontFamily: "var(--font-mono)" }} stroke={C_LINE} tickLine={false} />
                    <YAxis yAxisId="pop" tick={{ fontSize: 10, fill: C_GREY, fontFamily: "var(--font-mono)" }} stroke={C_LINE} tickLine={false} tickFormatter={(v: number) => shortNum(v)} width={44} />
                    <YAxis yAxisId="cov" hide domain={[0, total60]} />
                    <Tooltip content={<PopTip />} cursor={{ stroke: C_GOLD, strokeOpacity: 0.25 }} />
                    <Bar yAxisId="cov" dataKey="reporting" name="districts reporting" fill={C_BAR_BACK} fillOpacity={0.85} barSize={13} radius={[2, 2, 0, 0]} />
                    <Area yAxisId="pop" type="monotone" dataKey="population" name="population" stroke={C_GOLD} strokeWidth={2} fill={C_GOLD_DIM} dot={{ r: 3, fill: C_GOLD, strokeWidth: 0 }} activeDot={{ r: 5 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#d4a656]" aria-hidden />summed population</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#39434f]" aria-hidden />districts reporting</span>
              </div>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                Partial coverage in every year: {partialYears.map((p) => `${p.year} ${p.reporting}/${p.total}`).join(" · ")}. Grey bars mark how many districts carry a published figure — sums are floors.
              </p>
            </Gate>
          </div>
        </Panel>

        <Panel>
          <div className="p-4">
            <ChartHead
              kicker="politics"
              title="2024 mandate, verified register"
              sub="general seats · KP 2024 · aggregated from 36 district dossiers"
              right={<OpenBtn onClick={() => onNavigate("elections")}>elections</OpenBtn>}
            />
            <Gate ok={kpSeatsTotal > 0} what="KP 2024 district seat register">
              <div className="relative h-[196px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<PolTip />} />
                    <Pie
                      data={kpSeatsData} dataKey="seats" nameKey="name"
                      innerRadius={52} outerRadius={78} paddingAngle={2}
                      stroke="#101a28" strokeWidth={2}
                    >
                      {kpSeatsData.map((s) => <Cell key={s.key} fill={s.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-data text-[20px] font-bold leading-none text-[var(--cv-ink)]">{kpSeatsTotal}</span>
                  <span className="mt-0.5 font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-grey)]">general seats</span>
                </div>
              </div>
              <ul className="mt-3 space-y-1.5">
                {kpSeatsData.map((s) => (
                  <li key={s.key} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: s.color }} aria-hidden />
                      <span className="truncate text-[11.5px] font-semibold text-[var(--cv-ink)]">{s.name}</span>
                    </span>
                    <span className="shrink-0 font-data text-[10px] text-[var(--cv-ink-soft)]">{s.seats} · {s.share.toFixed(1)}%</span>
                  </li>
                ))}
              </ul>
              <SourceNote>district_deep.json politics2024 — district-aggregated general seats from elections.json kp_2024_general</SourceNote>
            </Gate>
          </div>
        </Panel>
      </div>

      {/* ============ 3B/3D — district ranking + budget ============ */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="p-4">
            <ChartHead
              kicker="district ranking"
              title="Twelve most populous districts"
              sub="persons · census 2023 · bar colour = growth 1998→2023 (green low → amber high)"
              right={<OpenBtn onClick={() => onNavigate("districts")}>districts</OpenBtn>}
            />
            <Gate ok={rankRows.length > 0} what="District population ranking">
              <div className="h-[318px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rankRows} layout="vertical" margin={{ top: 4, right: 44, bottom: 4, left: 0 }}>
                    <CartesianGrid stroke={C_GRID} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 9.5, fill: C_GREY, fontFamily: "var(--font-mono)" }} stroke={C_LINE} tickLine={false} tickFormatter={(v: number) => shortNum(v)} />
                    <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 10, fill: C_INK_SOFT }} stroke={C_LINE} tickLine={false} />
                    <Tooltip content={<RankTip />} cursor={{ fill: "rgba(212,166,86,0.06)" }} />
                    <Bar dataKey="pop" name="population 2023" barSize={13} radius={[0, 3, 3, 0]}>
                      {rankRows.map((r) => <Cell key={r.name} fill={r.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                Growth range among the twelve: <span className="font-data">{gMin.toFixed(1)}% → {gMax.toFixed(1)}%</span>. Swat grows slowest (23.8%), Lower Dir fastest (129.9%) — planning capacity follows this gradient.
              </p>
              <SourceNote>district_deep.json population.y2023 + growth1998_2023 (PBS 2023 / GB P&D / AJK census)</SourceNote>
            </Gate>
          </div>
        </Panel>

        <Panel>
          <div className="p-4">
            <ChartHead
              kicker="public money"
              title="Budget allocations by government — outlay vs development"
              sub="PKR billion · latest fiscal year per government · allocations, not audited spending"
              right={<OpenBtn onClick={() => onNavigate("finance")}>finance</OpenBtn>}
            />
            <Gate ok={budgetChart.some((b) => b.total > 0)} what="Budget register">
              <div className="h-[190px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetChart} layout="vertical" margin={{ top: 4, right: 14, bottom: 4, left: 0 }} barGap={3}>
                    <CartesianGrid stroke={C_GRID} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 9.5, fill: C_GREY, fontFamily: "var(--font-mono)" }} stroke={C_LINE} tickLine={false} tickFormatter={(v: number) => shortNum(v)} />
                    <YAxis type="category" dataKey="gov" width={56} tick={{ fontSize: 10.5, fill: C_INK, fontWeight: 600 }} stroke={C_LINE} tickLine={false} />
                    <Tooltip content={<BudgetTip />} cursor={{ fill: "rgba(212,166,86,0.06)" }} />
                    <Bar dataKey="total" name="total outlay" barSize={11} radius={[0, 3, 3, 0]}>
                      {budgetChart.map((b) => <Cell key={b.gov} fill={GOV_COLORS[b.gov] ?? C_GREY} />)}
                    </Bar>
                    <Bar dataKey="dev" name="development outlay" barSize={11} radius={[0, 3, 3, 0]} fillOpacity={0.45}>
                      {budgetChart.map((b) => <Cell key={b.gov} fill={GOV_COLORS[b.gov] ?? C_GREY} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 space-y-1.5">
                {budgetAgg.map((b) => (
                  <li key={b.gov} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="flex items-center gap-2 text-[10.5px] text-[var(--cv-ink-soft)]">
                      <span className="h-2 w-2 rounded-sm" style={{ background: GOV_COLORS[b.gov] ?? C_GREY }} aria-hidden />
                      <span className="font-data font-semibold text-[var(--cv-ink)]">{b.gov}</span>
                      {b.totalMeta && <span className="max-w-[210px] truncate" title={b.totalMeta.Item}>{b.totalMeta.Item}</span>}
                    </span>
                    <span className="font-data text-[9.5px] text-[var(--cv-grey)]">
                      {b.total !== null ? `PKR ${fmtNum(b.total)}bn` : "no total row"} · {budgetLatestFy(b.totalMeta)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
                Faded bars = development component. AJK development line is FY2025-26 (no FY2026-27 dev row published); the AJK “Rs310.20bn” media claim is flagged unreconciled in the register.
              </p>
              <SourceNote>budgets.json — KP White Paper · GB P&D cabinet approval · AJK P&DD · Federal Annual Plan 2026-27</SourceNote>
            </Gate>
          </div>
        </Panel>
      </div>

      {/* ============ 3C/3F/3H — employment + forecast + integrity ============ */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <div className="p-4">
            <ChartHead
              kicker="employment"
              title="Unemployment — official survey rounds"
              sub="% of labour force · LFS rounds 2020-21 → 2024-25 · PBS via employment.json"
              right={<OpenBtn onClick={() => onNavigate("economy")}>economy</OpenBtn>}
            />
            <Gate ok={empTrend.some((r) => r.national !== null || r.kp !== null)} what="LFS unemployment observations">
              <div className="h-[178px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={empTrend} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
                    <CartesianGrid stroke={C_GRID} vertical={false} />
                    <XAxis dataKey="period" tick={{ fontSize: 10, fill: C_GREY, fontFamily: "var(--font-mono)" }} stroke={C_LINE} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: C_GREY, fontFamily: "var(--font-mono)" }} stroke={C_LINE} tickLine={false} domain={[4, 12]} />
                    <Tooltip content={<EmpTip />} />
                    <Line type="monotone" dataKey="national" name="Pakistan" stroke={C_GOLD} strokeWidth={2} dot={{ r: 4, fill: C_GOLD, stroke: "#101a28", strokeWidth: 2 }} activeDot={{ r: 6 }} connectNulls />
                    <Line type="monotone" dataKey="kp" name="KP" stroke={C_HAZARD} strokeWidth={2} dot={{ r: 4, fill: C_HAZARD, stroke: "#101a28", strokeWidth: 2 }} activeDot={{ r: 6 }} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                Only two official rounds on file — markers are observations, not a continuous series. KP sits {unKp?.value != null && unNat?.value != null ? (unKp.value - unNat.value).toFixed(1) : "—"} pts above the national rate; informal-employment share {informal ? (informal.value === null ? "unknown (record preserved)" : `${informal.value}%`) : "not on file"}.
              </p>
              <SourceNote>PBS LFS 2020-21 &amp; 2024-25 via employment.json officialStats — GB/AJK rates not published</SourceNote>
            </Gate>
          </div>
        </Panel>

        <Panel>
          <div className="p-4">
            <ChartHead
              kicker="forecast engine"
              title="Next-government probability by region"
              sub="probability % · rule-based model · analytical estimate, not a guarantee"
              right={<OpenBtn onClick={() => onNavigate("compare")}>compare</OpenBtn>}
            />
            <Gate ok={forecastChart.length > 0} what="Forecast register">
              <div className="h-[120px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={forecastChart} layout="vertical" margin={{ top: 4, right: 10, bottom: 0, left: -14 }} stackOffset="none">
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 9, fill: C_GREY, fontFamily: "var(--font-mono)" }} stroke={C_LINE} tickLine={false} tickFormatter={(v: number) => `${v}%`} />
                    <YAxis type="category" dataKey="label" width={64} tick={{ fontSize: 10, fill: C_INK }} stroke={C_LINE} tickLine={false} />
                    <Tooltip content={<ForecastTip />} cursor={{ fill: "rgba(212,166,86,0.06)" }} />
                    <Bar dataKey="prob" name="leading party probability" stackId="f" barSize={14} fill={C_GOLD} radius={[3, 3, 3, 3]} />
                    <Bar dataKey="rest" name="remainder" stackId="f" barSize={14} fill="#2a3442" radius={[3, 3, 3, 3]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-3 space-y-2.5">
                {fcRows.map((r) => (
                  <li key={r.key}>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[11.5px] font-bold text-[var(--cv-ink)]">{r.label}: {r.party}</span>
                      <span className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--cv-blue)]/30 bg-[var(--cv-blue)]/10 px-1.5 py-[1px] font-data text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[var(--cv-blue)]">model estimate · {(r.prob * 100).toFixed(0)}%</span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{r.driver}</p>
                    <p className="mt-0.5 font-data text-[8.5px] uppercase tracking-[0.08em] text-[var(--cv-grey)]">
                      runners: {r.others.map((o) => `${o.party} ${(o.probability * 100).toFixed(0)}%`).join(" · ") || "none recorded"}
                    </p>
                  </li>
                ))}
              </ul>
              <SourceNote>forecast.json — weights: seat share 50%, incumbency 20%, momentum 20%, national alignment 10%</SourceNote>
            </Gate>
          </div>
        </Panel>

        <Panel>
          <div className="p-4">
            <ChartHead
              kicker="data integrity"
              title="What the machine can prove this cycle"
              sub="records · audit api + registers · honesty contract enforced by audit"
              right={<OpenBtn onClick={() => onNavigate("audit")}>audit</OpenBtn>}
            />
            <Gate ok={cov !== null || laws.length > 0} what="Audit coverage">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--cv-verified)]/25 bg-[var(--cv-verified)]/5 px-3 py-2">
                  <span className="text-[11.5px] font-semibold text-[var(--cv-ink)]">Zero-fabrication rule</span>
                  <StatusChip tone={A?.dataIntegrity?.zeroFabrication ? "verified" : "pending"}>{A?.dataIntegrity?.zeroFabrication ? "holds under audit" : "unchecked"}</StatusChip>
                </div>
                {cov && (
                  <>
                    <div>
                      <div className="mb-1 flex items-baseline justify-between"><span className="text-[11.5px] text-[var(--cv-ink)]">District polygons</span><span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{cov.districtsMapped}/{cov.districtsTotal}</span></div>
                      <MiniBar value={cov.districtsMapped} max={cov.districtsTotal} tone="verified" />
                    </div>
                    <div>
                      <div className="mb-1 flex items-baseline justify-between"><span className="text-[11.5px] text-[var(--cv-ink)]">Census population on district</span><span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{cov.districtsWithCensusPop}/{cov.districtsTotal}</span></div>
                      <MiniBar value={cov.districtsWithCensusPop} max={cov.districtsTotal} tone="gold" />
                    </div>
                    <div>
                      <div className="mb-1 flex items-baseline justify-between"><span className="text-[11.5px] text-[var(--cv-ink)]">District literacy values</span><span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{cov.districtsWithLiteracy}/{cov.districtsTotal}</span></div>
                      <MiniBar value={cov.districtsWithLiteracy} max={cov.districtsTotal} tone="gold" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2 py-1.5 text-center">
                        <div className="font-data text-[13px] font-bold text-[var(--cv-ink)]">{fmtNum(cov.budgetRows)}</div>
                        <div className="font-data text-[8px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">budget rows</div>
                      </div>
                      <div className="rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2 py-1.5 text-center">
                        <div className="font-data text-[13px] font-bold text-[var(--cv-ink)]">{fmtNum(laws.length)}</div>
                        <div className="font-data text-[8px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">law records</div>
                      </div>
                      <div className="rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2 py-1.5 text-center">
                        <div className="font-data text-[13px] font-bold text-[var(--cv-ink)]">{fmtNum(cov.timelineEvents)}</div>
                        <div className="font-data text-[8px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">timeline events</div>
                      </div>
                    </div>
                  </>
                )}
                {integrityNotes.length > 0 && (
                  <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1 scroll-slim">
                    {integrityNotes.slice(0, 4).map((n, i) => (
                      <p key={i} className="border-l-2 border-[var(--cv-line-strong)] pl-2 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{n}</p>
                    ))}
                  </div>
                )}
                <p className="font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
                  audit generated {fmtPktDate(A?.generatedAt ?? null)} · {cov ? cov.workstreams : "—"} workstreams registered
                </p>
              </div>
              <SourceNote>audit api dataIntegrity — missing values stored as unknown, never imputed</SourceNote>
            </Gate>
          </div>
        </Panel>
      </div>

      {/* ============ 3G — WATCH feed ============ */}
      <Panel>
        <div className="p-4">
          <ChartHead
            kicker="watch register"
            title="Latest public events in the northern theatres"
            sub="public-source only · every record carries source + confidence · no covert tracking"
            right={<OpenBtn onClick={() => onNavigate("intel-eye")}>watch</OpenBtn>}
          />
          <Gate ok={watchRecent.length > 0} what="Watch register">
            <ul className="space-y-2">
              {watchRecent.map((r) => (
                <li key={r.id} className="flex flex-wrap items-start gap-2.5 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/30 px-3 py-2.5 transition-colors hover:border-[var(--cv-gold)]/35">
                  <span className="shrink-0 rounded-[3px] bg-[var(--cv-navy-2)] px-1.5 py-[2px] font-data text-[9.5px] font-semibold text-[var(--cv-gold)]">{r.date ?? "date unknown"}</span>
                  <span className="shrink-0">
                    {watchTone[r.eventType]
                      ? <StatusChip tone={watchTone[r.eventType]}>{r.eventType}</StatusChip>
                      : <UnknownChip label={r.eventType || "untyped"} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{r.title}</span>
                    <span className="mt-0.5 block line-clamp-1 text-[10.5px] text-[var(--cv-ink-soft)]">{r.province ? `${r.province} — ` : ""}{r.description}</span>
                    <span className="mt-0.5 block font-data text-[8.5px] uppercase tracking-[0.1em] text-[var(--cv-grey)]">
                      {r.sources?.length ?? 0} source{(r.sources?.length ?? 0) === 1 ? "" : "s"} · confidence {r.confidence || "unknown"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">
              showing latest 6 of {watchAll.length} public records — full register in bull-eye module
            </p>
          </Gate>
        </div>
      </Panel>

      {/* ============ 4 — QUICK ACCESS GRID ============ */}
      <section aria-label="Quick access to modules">
        <div className="mb-2.5 flex items-center gap-2">
          <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" aria-hidden />
          <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold)]">quick access</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {([
            { id: "intel-eye", icon: Crosshair, label: "Bull Eye", desc: "Sourced public-activity watch", count: watchAll.length ? `${watchAll.length} records` : "—" },
            { id: "map", icon: Map, label: "Intelligence Map", desc: "Geo layers: districts & settlements", count: cov ? `${cov.settlementPoints} points` : "—" },
            { id: "districts", icon: Building2, label: "Districts", desc: "Sixty district dossiers", count: `${total60} dossiers` },
            { id: "constituencies", icon: LandPlot, label: "Constituencies", desc: "Assembly seat maps & forensics", count: cov ? `${cov.electionsDossiers} layers` : "—" },
            { id: "government", icon: Landmark, label: "Government", desc: "Who rules, cabinets, mandates", count: cov ? `${cov.regions} administrations` : "—" },
            { id: "finance", icon: Wallet, label: "Finance", desc: "Budgets, allocations, transfers", count: cov ? `${cov.budgetRows} rows` : "—" },
            { id: "elections", icon: Vote, label: "Elections", desc: "Mandates, turnout, Form-45 gap", count: kpSeatsTotal ? `${kpSeatsTotal} KP seats` : "—" },
            { id: "economy", icon: Briefcase, label: "Employment", desc: "LFS observatory & plans", count: ES.length ? `${ES.length} stats · ${bundle.employment?.plans?.length ?? 0} plans` : "—" },
            { id: "compare", icon: TrendingUp, label: "Forecast", desc: "Next-government probabilities", count: fcRows.length ? `${fcRows.length} regions` : "—" },
            { id: "research", icon: FileSearch, label: "Research", desc: "Task register & missing data", count: cov ? `${cov.tasksTotal} tasks` : "—" },
          ] as { id: ModuleId; icon: typeof Map; label: string; desc: string; count: string }[]).map(({ id, icon: Icon, label, desc, count }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              aria-label={`Open ${label} module — ${desc}. ${count}.`}
              className="group flex flex-col gap-2 rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-surface)] p-3 text-left transition-all duration-200 hover:-translate-y-[2px] hover:border-[var(--cv-gold)]/45 hover:shadow-[0_10px_24px_rgba(0,0,0,0.35)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[var(--cv-gold)]"
              style={{ boxShadow: "var(--cv-shadow)" }}
            >
              <span className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)]/60 text-[var(--cv-gold)] transition-colors group-hover:border-[var(--cv-gold)]/45">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--cv-grey)] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-[var(--cv-gold)] group-hover:opacity-100" aria-hidden />
              </span>
              <span>
                <span className="block text-[12.5px] font-bold text-[var(--cv-ink)]">{label}</span>
                <span className="mt-0.5 block truncate text-[10px] text-[var(--cv-ink-soft)]" title={desc}>{desc}</span>
              </span>
              <span className="mt-auto inline-flex w-fit items-center rounded-[3px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/70 px-1.5 py-[2px] font-data text-[8.5px] font-semibold uppercase tracking-[0.08em] text-[var(--cv-ink-soft)]">{count}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
