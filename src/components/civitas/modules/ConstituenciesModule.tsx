"use client";

/**
 * CIVITAS MODULE 02 / FILE 7c — CONSTITUENCY INTELLIGENCE
 * Electoral geography, representation and tenure growth.
 *
 * Sections (directive §10):
 *  1. §10.1 Assembly register — KP / GB / AJK structures, kpGeneralSeatsRange
 *     honesty panel, explicit missing-fields registry (§10.2 — never fabricated).
 *  2. KP 2024 seat geography — verified district-sweep register × district_deep
 *     politics2024 aggregates: sortable table, bar viz, computed party donut.
 *  3. §10.2 Form-45 pipeline — stages, implementation, rule, honest status.
 *  4. Tenure growth explorer — 19 executive windows × indicator observations;
 *     deltas ONLY where two same-family observations exist (both years + sources
 *     labelled, never interpolated); otherwise a single point at grade U.
 *  5. Tenure windows × observations chart — ComposedChart with ReferenceArea
 *     bands per executive window. Observations, not causal attribution.
 *  6. Law & policy register — Election Act 2017, Art. 160 NFC, 18th Amendment
 *     and the wider statutory frame. AI summaries are never legal authority.
 *
 * Data: /data/constituencies.json · tenure_performance.json · district_deep.json
 *       · law_policy.json · elections.json (context strip only).
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ResponsiveContainer, ComposedChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceArea, LabelList, PieChart, Pie, Cell,
} from "recharts";
import {
  Vote, Landmark, TrendingUp, Scale, ExternalLink, AlertTriangle, ArrowRight,
} from "lucide-react";
import { fetchJson, fmtNum, PARTY_META } from "@/lib/civitas";
import {
  Panel, SectionTitle, StatusChip, UnknownChip, SourceNote, HonestEmpty,
  Loading, MonoTag, GradeChip, Stat,
} from "@/components/civitas/ui/primitives";

/* ================================ types ================================ */

type Assembly = {
  id: string;
  name: string;
  totalSeats: number;
  generalSeats: number | null;
  reservedNote?: string;
  validFrom?: string;
  status: string;
  confidence: string;
};

type Sweep = {
  district: string;
  seats: number;
  winner: string;
  note?: string;
};

type ConstituencyData = {
  meta: { title: string; retrieved: string; honesty: string; sources: string[] };
  assemblies: Assembly[];
  verified2024KPDistrictSweeps: Sweep[];
  missing: { field: string; status: string; reason: string }[];
  form45Pipeline: { stages: string[]; implementation: string; rule: string; status: string };
  kpGeneralSeatsRange: { note: string; grade: string };
};

type Observation = {
  year: number;
  indicator: string;
  value: number | null;
  unit: string;
  scope: string;
  source: string;
  confidence: string;
};

type Tenure = {
  id: string;
  scope: string;
  executive: string;
  from: string;
  until: string | null;
  status: string;
  confidence: string;
  note: string | null;
  indicatorsObservedInWindow: Observation[];
  indicatorCount?: number;
  methodologyNote: string;
};

type TenureData = {
  meta: { title: string; updated: string; tenureCount: number; observationCount: number; rule: string };
  tenures: Tenure[];
};

type Politics = { seats: number } & Partial<Record<PartyKey, number>>;

type DistrictRow = {
  district: string;
  region: string;
  politics2024?: Politics | null;
  winnerParty2024?: string | null;
};

type DistrictDeep = {
  meta: { title: string; updated: string; provenance: string };
  districts: DistrictRow[];
};

type Law = {
  id: string;
  title: string;
  year: number;
  type: string;
  jurisdiction: string;
  issuingInstitution: string;
  status: string;
  summary: string;
  relevance: string;
  source: string;
  confidence: string;
  grade: string;
  retrieved: string;
  amendments?: string;
};

type LawData = {
  meta: { title: string; updated: string; recordCount: number; rule: string };
  laws: Law[];
};

type KpElection = {
  turnout_pct: number;
  registered_voters: number;
  contested_seats: number;
  majority_needed: number;
  status_dec2026: string;
  confidence: string;
  source: string;
};

type ElectionsData = { kp_2024_general: KpElection };

type Payload = {
  con: ConstituencyData;
  ten: TenureData;
  dd: DistrictDeep;
  law: LawData;
  elec: ElectionsData;
};

/* ============================== constants ============================== */

const PARTY_KEYS = ["PTI", "JUI_F", "PML_N", "PPP", "PTI_P", "ANP", "IND"] as const;
type PartyKey = (typeof PARTY_KEYS)[number];

const PARTY_FALLBACK: Record<PartyKey, string> = {
  PTI: "PTI", JUI_F: "JUI-F", PML_N: "PML-N", PPP: "PPP", PTI_P: "PTI-P", ANP: "ANP", IND: "IND",
};

type Direction = "higher" | "lower" | "neutral";

const GROUPS: { id: string; label: string; test: RegExp; dir: Direction }[] = [
  { id: "pop", label: "POPULATION GROWTH", test: /population growth/i, dir: "neutral" },
  { id: "emp", label: "EMPLOYMENT", test: /employed labour force/i, dir: "higher" },
  { id: "unemp", label: "UNEMPLOYMENT", test: /unemploy/i, dir: "lower" },
  { id: "inf", label: "INFORMAL EMPLOYMENT", test: /informal employment/i, dir: "lower" },
  { id: "edu", label: "EDUCATION / LITERACY", test: /literacy/i, dir: "higher" },
  { id: "bud", label: "PUBLIC BUDGET", test: /^public budget/i, dir: "neutral" },
];

function groupOf(indicator: string): { label: string; dir: Direction; order: number } {
  const idx = GROUPS.findIndex((g) => g.test.test(indicator));
  if (idx === -1) return { label: "OTHER REGISTER", dir: "neutral", order: GROUPS.length };
  const g = GROUPS[idx];
  return { label: g.label, dir: g.dir, order: idx };
}

/**
 * Indicator family keys — region-aware where the register records regional
 * vintages. Deltas are computed ONLY within one family + scope key.
 */
function familyOf(raw: string): string {
  const s = raw.toLowerCase();
  if (s.startsWith("public budget")) {
    const sub = raw
      .slice("Public budget".length)
      .replace(/^[\s—-]+/, "")
      .replace(/\s*\(.*?\)\s*$/, "")
      .replace(/\s*-\s*CONFLICT[\s\S]*$/i, "")
      .trim()
      .toLowerCase();
    return `budget:${sub}`;
  }
  if (s.includes("youth unemployment")) return "unemp:youth";
  if (s.includes("unemployment rate")) {
    if (s.includes("khyber pakhtunkhwa") || /\(kp\b/.test(s)) return "unemp:kp";
    if (s.includes("punjab")) return "unemp:punjab";
    if (s.includes("sindh")) return "unemp:sindh";
    if (s.includes("balochistan")) return "unemp:balochistan";
    return "unemp:national";
  }
  if (s.includes("unemployed persons")) return "unemp:persons";
  if (s.includes("employed labour force")) return "employed";
  if (s.includes("informal employment")) return "informal";
  if (s.includes("population growth")) return "popgrowth";
  if (s.includes("literacy")) {
    if (s.includes("ajk")) return "literacy:ajk";
    if (s.includes("kp") || s.includes("khyber")) return "literacy:kp";
    return `literacy:${s}`;
  }
  return `other:${s}`;
}

function partyKeyFromText(text: string): PartyKey | null {
  const s = text.toUpperCase();
  if (s.includes("PTI-P") || s.includes("PTI_P") || s.includes("PTI PARLIAMENTARIANS")) return "PTI_P";
  if (s.includes("JUI")) return "JUI_F";
  if (s.includes("PML")) return "PML_N";
  if (s.includes("PPP")) return "PPP";
  if (s.includes("ANP")) return "ANP";
  if (/\bIND\b/.test(s)) return "IND";
  if (s.includes("PTI")) return "PTI";
  return null;
}

/** Calendar date (YYYY-MM or YYYY-MM-DD) → decimal year for chart banding. */
function decYear(iso: string): number {
  const parts = iso.split("-").map((p) => parseInt(p, 10));
  const y = parts[0] || 2026;
  const m = (parts[1] || 1) - 1;
  const d = (parts[2] || 1) - 1;
  return y + m / 12 + d / 365;
}

const EXEC_SHORT: Record<string, string> = {
  "federal-sharif2": "Nawaz Sharif-II (PML-N)",
  "federal-abbasi": "Abbasi (PML-N)",
  "federal-caretaker-2018": "Caretaker — Mulk",
  "federal-pti-khan": "Imran Khan (PTI)",
  "federal-pdm-shahbaz1": "Shehbaz-I (PDM)",
  "federal-caretaker-2023": "Caretaker — Kakar",
  "federal-shahbaz2": "Shehbaz-II (PML-N)",
  "kp-mma-durrani": "Durrani (MMA)",
  "kp-anp-ppp-hoti": "Hoti (ANP-PPP)",
  "kp-pti-khattak": "Khattak (PTI)",
  "kp-pti-mahmood": "Mahmood (PTI)",
  "kp-pti-gandapur": "Gandapur (PTI)",
  "kp-pti-afridi": "Afridi (PTI)",
  "kp-governors-rule": "Governor’s Rule",
  "gb-ppp-2026": "GB — Amjad Hussain (PPP)",
  "gb-caretaker-2025": "GB Caretaker",
  "ajk-haq": "AJK — Anwarul Haq (PTI-aligned)",
  "ajk-rathore": "AJK Interim (PPP-backed)",
  "ajk-pmln-2026": "AJK — PML(N) 13th",
};

function execLabel(t: Tenure): string {
  return EXEC_SHORT[t.id] ?? t.executive;
}

function windowLabel(t: Tenure): string {
  return `${t.from} → ${t.until ?? "present"}`;
}

const SCOPE_LABEL: Record<string, string> = {
  federal: "FEDERAL",
  kp: "KHYBER PAKHTUNKHWA",
  gb: "GILGIT-BALTISTAN",
  ajk: "AZAD JAMMU & KASHMIR",
};

const CHART_SERIES: { id: string; label: string; family: string; obsScope: string; bandScope: string }[] = [
  { id: "unemp-nat", label: "Unemployment rate — national", family: "unemp:national", obsScope: "Pakistan", bandScope: "federal" },
  { id: "unemp-kp", label: "Unemployment rate — KP", family: "unemp:kp", obsScope: "KP", bandScope: "kp" },
  { id: "unemp-youth", label: "Youth unemployment (15-24)", family: "unemp:youth", obsScope: "Pakistan", bandScope: "federal" },
  { id: "employed", label: "Employed labour force", family: "employed", obsScope: "Pakistan", bandScope: "federal" },
  { id: "popgrowth", label: "Population growth rate", family: "popgrowth", obsScope: "Pakistan", bandScope: "federal" },
  { id: "lit-ajk", label: "Literacy — AJK (census)", family: "literacy:ajk", obsScope: "AJK", bandScope: "ajk" },
  { id: "lit-kp", label: "Literacy — KP (census)", family: "literacy:kp", obsScope: "KP", bandScope: "kp" },
];

/** Obtainment phrasing derived verbatim from the reason's named source. */
const TO_OBTAIN: { match: RegExp; text: string }[] = [
  { match: /boundary polygons|delimitation GIS/i, text: "ingest ECP delimitation GIS records" },
  { match: /voter rolls/i, text: "ingest the ECP voter-roll publication" },
  { match: /turnout|Form-45/i, text: "obtain Form-45 / Form-D aggregates from the ECP" },
];

function toObtain(reason: string): string {
  const hit = TO_OBTAIN.find((t) => t.match.test(reason));
  return hit ? hit.text : reason;
}

/* ============================ small helpers ============================ */

function Sub({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

function fmtValue(v: number): string {
  return fmtNum(v);
}

function fmtDelta(v: number): string {
  const s = Math.abs(v).toFixed(3).replace(/\.?0+$/, "");
  return `${v > 0 ? "+" : v < 0 ? "\u2212" : "\u00b1"}${s}`;
}

function unitShort(unit: string): string {
  if (unit.startsWith("%")) return " pp";
  return ` ${unit.replace("million persons", "m persons").replace("PKR billion", "PKR bn")}`;
}

function deltaTone(dir: Direction, d: number): "verified" | "hazard" | "gold" {
  if (d === 0) return "gold";
  const good = dir === "higher" ? d > 0 : dir === "lower" ? d < 0 : null;
  if (good === null) return "gold";
  return good ? "verified" : "hazard";
}

function confChip(conf: string): ReactNode {
  const s = conf.toLowerCase();
  if (s.startsWith("conflict")) return <StatusChip tone="hazard">conflict — verify</StatusChip>;
  if (/^[abcd]$/.test(s)) return <GradeChip grade={conf.toUpperCase()} />;
  if (s === "high") return <StatusChip tone="verified">conf: high</StatusChip>;
  if (s === "medium") return <StatusChip tone="pending">conf: medium</StatusChip>;
  return <UnknownChip label="conf: unknown" />;
}

function statusTone(status: string): "verified" | "pending" | "hazard" | "unknown" | "blue" | "gold" {
  const s = status.toLowerCase();
  if (s.includes("in-force")) return "verified";
  if (s.includes("repealed") || s.includes("superseded")) return "pending";
  if (s.includes("context-record")) return "unknown";
  return "pending";
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/** Renders a verbatim string with every NEVER emphasised (text unchanged). */
function EmphNever({ text }: { text: string }) {
  const parts = text.split("NEVER");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className="font-semibold text-[var(--cv-gold)]">NEVER</span>}
        </span>
      ))}
    </>
  );
}

type TipProps = { active?: boolean; payload?: { payload?: unknown }[] };

function ObsTip({ active, payload }: TipProps) {
  if (!active || !payload?.length) return null;
  const r = (payload[0]?.payload ?? {}) as Partial<{
    x: number; y: number; vLabel: string; indicator: string; unit: string; source: string;
  }>;
  if (r.y === undefined) return null;
  return (
    <div className="max-w-[300px] rounded-[7px] border border-[var(--cv-line-strong)] bg-[var(--cv-navy)] px-3 py-2 shadow-lg">
      <div className="font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">
        observation — {r.x}
      </div>
      <div className="mt-1 font-data text-[13px] font-bold text-[var(--cv-ink)]">
        {r.vLabel} <span className="text-[10px] font-semibold text-[var(--cv-ink-soft)]">{r.unit}</span>
      </div>
      <div className="mt-0.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{r.indicator}</div>
      <div className="mt-1 text-[9px] leading-snug text-[var(--cv-ink-soft)]">{r.source}</div>
    </div>
  );
}

/* ============================== main module ============================== */

type TenureRow = {
  obs: Observation;
  groupLabel: string;
  dir: Direction;
  prior: { obs: Observation; tenure: Tenure } | null;
  sameYear: Tenure | null;
  delta: number | null;
  vintageMismatch: boolean;
};

type SeatRow = {
  district: string;
  seats: number;
  parties: Record<PartyKey, number>;
  others: number;
  sweepWinner: string | null;
  sweepParty: PartyKey | null;
  registerWinner: string | null;
  registerParty: PartyKey | null;
  conflict: boolean;
};

type SortKey = "district" | "seats" | "winner" | "others" | PartyKey;

const BAND_FILLS = ["rgba(214,173,88,0.07)", "rgba(125,133,144,0.07)"];
const BAND_EDGE = "rgba(214,173,88,0.22)";

export default function ConstituenciesModule() {
  const [payload, setPayload] = useState<Payload | null>(null);
  const [failed, setFailed] = useState(false);

  const [seatView, setSeatView] = useState<"sweeps" | "full">("sweeps");
  const [sortKey, setSortKey] = useState<SortKey>("seats");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);
  const [tenureId, setTenureId] = useState<string>("federal-caretaker-2023");
  const [seriesId, setSeriesId] = useState<string>("unemp-nat");

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchJson<ConstituencyData>("/data/constituencies.json"),
      fetchJson<TenureData>("/data/tenure_performance.json"),
      fetchJson<DistrictDeep>("/data/district_deep.json"),
      fetchJson<LawData>("/data/law_policy.json"),
      fetchJson<ElectionsData>("/data/elections.json"),
    ])
      .then(([con, ten, dd, law, elec]) => {
        if (alive) setPayload({ con, ten, dd, law, elec });
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const tenures = useMemo(() => payload?.ten.tenures ?? [], [payload]);
  const selected = useMemo(() => {
    if (tenures.length === 0) return null;
    return tenures.find((t) => t.id === tenureId)
      ?? tenures.find((t) => (t.indicatorsObservedInWindow?.length ?? 0) > 0)
      ?? tenures[0];
  }, [tenures, tenureId]);

  /* ---- tenure × indicator analysis (the delta engine) ---- */

  const tenureRows = useMemo<TenureRow[]>(() => {
    if (!selected) return [];
    const rows: TenureRow[] = (selected.indicatorsObservedInWindow ?? []).map((obs) => {
      const fam = familyOf(obs.indicator);
      let prior: { obs: Observation; tenure: Tenure } | null = null;
      let sameYear: Tenure | null = null;
      for (const t of tenures) {
        if (t.id === selected.id) continue;
        for (const o of t.indicatorsObservedInWindow ?? []) {
          if (o.value === null || o.value === undefined) continue;
          if (familyOf(o.indicator) !== fam || o.scope !== obs.scope) continue;
          if (o.year < obs.year) {
            if (!prior || o.year > prior.obs.year) prior = { obs: o, tenure: t };
          } else if (o.year === obs.year && !sameYear) {
            sameYear = t;
          }
        }
      }
      const g = groupOf(obs.indicator);
      return {
        obs,
        groupLabel: g.label,
        dir: g.dir,
        prior,
        sameYear,
        delta: prior && obs.value !== null && prior.obs.value !== null ? obs.value - prior.obs.value : null,
        vintageMismatch: !!prior && prior.obs.indicator !== obs.indicator,
      };
    });
    rows.sort(
      (a, b) =>
        groupOf(a.obs.indicator).order - groupOf(b.obs.indicator).order ||
        a.obs.year - b.obs.year ||
        a.obs.indicator.localeCompare(b.obs.indicator),
    );
    return rows;
  }, [selected, tenures]);

  const deltaCount = tenureRows.filter((r) => r.delta !== null).length;
  const nullValueCount = tenureRows.filter((r) => r.obs.value === null).length;

  /* ---- KP 2024 seat geography ---- */

  const kpRegister = useMemo(() => {
    const m = new Map<string, DistrictRow>();
    for (const d of payload?.dd.districts ?? []) {
      if (d.region === "KP" && d.politics2024) m.set(d.district, d);
    }
    return m;
  }, [payload]);

  const seatRows = useMemo<SeatRow[]>(() => {
    const out: SeatRow[] = [];
    const push = (name: string, sweep: Sweep | null) => {
      const d = kpRegister.get(name);
      const p = d?.politics2024 ?? null;
      const parties = {} as Record<PartyKey, number>;
      for (const k of PARTY_KEYS) parties[k] = p?.[k] ?? 0;
      const wpRaw = d?.winnerParty2024 ?? null;
      const wp = wpRaw && (PARTY_KEYS as readonly string[]).includes(wpRaw) ? (wpRaw as PartyKey) : null;
      const sp = sweep ? partyKeyFromText(sweep.winner) : null;
      out.push({
        district: name,
        seats: p?.seats ?? sweep?.seats ?? 0,
        parties,
        others: parties.ANP + parties.PTI_P + parties.IND,
        sweepWinner: sweep?.winner ?? null,
        sweepParty: sp,
        registerWinner: wpRaw,
        registerParty: wp,
        conflict: !!sweep && !!sp && !!wp && sp !== wp,
      });
    };
    if (seatView === "sweeps") {
      for (const s of payload?.con.verified2024KPDistrictSweeps ?? []) push(s.district, s);
    } else {
      kpRegister.forEach((_d, name) => push(name, null));
    }
    return out;
  }, [seatView, kpRegister, payload]);

  const partyTotals = useMemo(() => {
    const sums = new Map<PartyKey, number>();
    let total = 0;
    for (const r of seatRows) {
      for (const k of PARTY_KEYS) {
        sums.set(k, (sums.get(k) ?? 0) + r.parties[k]);
        total += r.parties[k];
      }
    }
    const list = PARTY_KEYS.map((k) => ({
      key: k,
      label: PARTY_META[k]?.short ?? PARTY_FALLBACK[k],
      color: PARTY_META[k]?.color ?? "#8a9188",
      seats: sums.get(k) ?? 0,
    }))
      .filter((x) => x.seats > 0)
      .sort((a, b) => b.seats - a.seats);
    return { list, total };
  }, [seatRows]);

  const sortedRows = useMemo(() => {
    const rows = [...seatRows];
    rows.sort((a, b) => {
      let c = 0;
      if (sortKey === "district") c = a.district.localeCompare(b.district);
      else if (sortKey === "winner") {
        c = (a.sweepWinner ?? a.registerWinner ?? "").localeCompare(b.sweepWinner ?? b.registerWinner ?? "");
      } else if (sortKey === "seats") c = a.seats - b.seats;
      else if (sortKey === "others") c = a.others - b.others;
      else c = a.parties[sortKey] - b.parties[sortKey];
      return c * sortDir;
    });
    return rows;
  }, [seatRows, sortKey, sortDir]);

  const maxSeats = seatRows.reduce((m, r) => Math.max(m, r.seats), 1);

  function clickSort(k: SortKey) {
    if (k === sortKey) setSortDir((d) => (d === 1 ? -1 : 1));
    else {
      setSortKey(k);
      setSortDir(k === "district" ? 1 : -1);
    }
  }

  /* ---- tenure windows × observations chart ---- */

  const series = CHART_SERIES.find((s) => s.id === seriesId) ?? CHART_SERIES[0];

  const chartPts = useMemo(() => {
    const m = new Map<number, { x: number; y: number; vLabel: string; indicator: string; unit: string; source: string }>();
    for (const t of tenures) {
      for (const o of t.indicatorsObservedInWindow ?? []) {
        if (o.value === null || o.value === undefined) continue;
        if (familyOf(o.indicator) !== series.family || o.scope !== series.obsScope) continue;
        if (!m.has(o.year)) {
          m.set(o.year, { x: o.year, y: o.value, vLabel: fmtValue(o.value), indicator: o.indicator, unit: o.unit, source: o.source });
        }
      }
    }
    return [...m.values()].sort((a, b) => a.x - b.x);
  }, [tenures, series]);

  const bands = useMemo(() => {
    const list = tenures
      .filter((t) => t.scope === series.bandScope)
      .slice()
      .sort((a, b) => a.from.localeCompare(b.from))
      .map((t, i) => ({
        id: t.id,
        label: execLabel(t),
        window: windowLabel(t),
        x1: decYear(t.from),
        x2: t.until ? decYear(t.until) : 2027.05,
        fill: BAND_FILLS[i % 2],
      }));
    const xs = [...list.flatMap((b) => [b.x1, b.x2]), ...chartPts.map((p) => p.x)];
    const ys = chartPts.map((p) => p.y);
    const xlo = xs.length ? Math.min(...xs) - 0.45 : 2012.5;
    const xhi = xs.length ? Math.max(...xs) + 0.45 : 2027.5;
    const yMin = ys.length ? Math.min(...ys) : 0;
    const yMax = ys.length ? Math.max(...ys) : 1;
    const yPad = yMin === yMax ? Math.max(Math.abs(yMax) * 0.18, 1) : (yMax - yMin) * 0.35;
    return { list, xlo, xhi, ylo: yMin - yPad, yhi: yMax + yPad };
  }, [tenures, series, chartPts]);

  const xTicks = useMemo(() => {
    const step = bands.xhi - bands.xlo > 9 ? 2 : 1;
    const out: number[] = [];
    for (let y = Math.ceil(bands.xlo); y <= Math.floor(bands.xhi); y += step) out.push(y);
    return out;
  }, [bands]);

  if (failed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="constituency / tenure / law datasets could not be loaded — constituency intelligence is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!payload) return <Loading what="constituency intelligence" />;

  const { con, ten, dd, law, elec } = payload;
  const assemblies = con.assemblies ?? [];
  const sweeps = con.verified2024KPDistrictSweeps ?? [];
  const missing = con.missing ?? [];
  const stages = con.form45Pipeline?.stages ?? [];
  const featuredLawIds = ["election-act-2017", "article-160-nfc", "amendment-18"];
  const featuredLaws = (law.laws ?? []).filter((l) => featuredLawIds.includes(l.id));
  const otherLaws = (law.laws ?? []).filter((l) => !featuredLawIds.includes(l.id));
  const kpElex = elec?.kp_2024_general ?? null;

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="MODULE 02"
        title="Constituency Intelligence — electoral geography, representation and tenure growth"
        right={
          <MonoTag>
            retrieved {con.meta.retrieved} · {ten.meta.tenureCount} tenure windows · {ten.meta.observationCount} observations
          </MonoTag>
        }
      />

      {/* ================= (1) §10.1 assembly register ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub>
          <Landmark size={11} className="text-[var(--cv-gold)]" aria-hidden />
          §10.1 ASSEMBLY REGISTER — RECORDED ONLY WHERE VERIFIED
        </Sub>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assemblies.map((a) => {
            const scope = a.id.startsWith("kp") ? "KP" : a.id.startsWith("gb") ? "GB" : "AJK";
            return (
              <div key={a.id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <MonoTag>{scope} · {a.id}</MonoTag>
                    <h3 className="mt-1 text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{a.name}</h3>
                  </div>
                  <StatusChip tone={a.confidence === "high" ? "verified" : "pending"}>conf: {a.confidence}</StatusChip>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/60 px-3 py-2">
                    <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">total seats</div>
                    <div className="font-data text-[20px] font-bold leading-tight text-[var(--cv-ink)]">{fmtNum(a.totalSeats)}</div>
                  </div>
                  <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/60 px-3 py-2">
                    <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">general seats</div>
                    {a.generalSeats === null || a.generalSeats === undefined ? (
                      <div className="mt-1.5"><UnknownChip label="unknown" /></div>
                    ) : (
                      <div className="font-data text-[20px] font-bold leading-tight text-[var(--cv-ink)]">{fmtNum(a.generalSeats)}</div>
                    )}
                  </div>
                </div>
                {a.reservedNote && (
                  <p className="mt-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{a.reservedNote}</p>
                )}
                {a.validFrom && (
                  <div className="mt-1.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                    boundary version valid from <span className="text-[var(--cv-gold)]">{a.validFrom}</span>
                  </div>
                )}
                <p className="mt-2 border-t border-[var(--cv-line)] pt-2 text-[11px] leading-snug text-[var(--cv-ink)]">{a.status}</p>
              </div>
            );
          })}
        </div>

        {/* kpGeneralSeatsRange honesty panel */}
        <div className="mt-3 rounded-[8px] border-l-[3px] border-l-[var(--cv-gold)] border-[var(--cv-line)] bg-[var(--cv-navy-2)]/40 px-3.5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <MonoTag>kp general seats range</MonoTag>
            <GradeChip grade={con.kpGeneralSeatsRange?.grade} />
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{con.kpGeneralSeatsRange?.note}</p>
        </div>
      </Panel>

      {/* ================= (2) missing registry (§10.2) ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub>§10.2 MISSING REGISTRY — NOT FABRICATED ({missing.length})</Sub>
        <div className="space-y-2">
          {missing.map((m) => (
            <HonestEmpty key={m.field} what={m.field} why={m.reason} how={toObtain(m.reason)} />
          ))}
        </div>
        <p className="mt-3 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
          Where documents are missing, the missing record is shown as-is. No Form-45 record is fabricated; unknown compositions stay null.
        </p>
      </Panel>

      {/* ================= (3) KP 2024 seat geography ================= */}
      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Sub>
            <Vote size={11} className="text-[var(--cv-gold)]" aria-hidden />
            KP 2024 SEAT GEOGRAPHY — VERIFIED REGISTER
          </Sub>
          <div className="flex overflow-hidden rounded-[7px] border border-[var(--cv-line)]">
            {(["sweeps", "full"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setSeatView(v)}
                className={`px-3 py-1.5 font-data text-[9.5px] uppercase tracking-[0.12em] transition-colors ${
                  seatView === v
                    ? "bg-[var(--cv-gold)]/15 text-[var(--cv-gold)]"
                    : "bg-transparent text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
                }`}
              >
                {v === "sweeps" ? `verified sweep register · ${sweeps.length}` : `full district register · ${kpRegister.size}`}
              </button>
            ))}
          </div>
        </div>

        {kpElex && (
          <>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label="turnout 2024" value={kpElex.turnout_pct} unit="%" tone="gold" />
              <Stat label="registered voters" value={fmtNum(kpElex.registered_voters)} />
              <Stat label="general seats contested" value={fmtNum(kpElex.contested_seats)} />
              <Stat label="majority needed" value={fmtNum(kpElex.majority_needed)} tone="blue" />
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
              <span className="font-data uppercase tracking-wider text-[var(--cv-pending)]">status dec 2026 </span>
              {kpElex.status_dec2026}
            </p>
          </>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
          {/* computed donut — aggregate party seats across reporting districts */}
          <div>
            <div className="text-center">
              <MonoTag>aggregate party seats</MonoTag>
              <div className="relative mx-auto mt-1 h-[190px] w-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={partyTotals.list.map((p) => ({ name: p.label, seats: p.seats, color: p.color }))}
                      dataKey="seats"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={84}
                      paddingAngle={2}
                      stroke="#101a28"
                      strokeWidth={2}
                    >
                      {partyTotals.list.map((p) => (
                        <Cell key={p.key} fill={p.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-data text-[20px] font-bold leading-none text-[var(--cv-ink)]">{fmtNum(partyTotals.total)}</span>
                  <span className="mt-0.5 font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-grey)]">
                    seats · {seatRows.length} districts
                  </span>
                </div>
              </div>
              <p className="mt-1 text-[9px] leading-snug text-[var(--cv-ink-soft)]">
                computed count over the {seatRows.length} districts on file — not the full 115-seat assembly
              </p>
            </div>
            <ul className="mx-auto mt-3 max-w-[220px] space-y-1.5">
              {partyTotals.list.map((p) => (
                <li key={p.key} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: p.color }} aria-hidden />
                    <span className="truncate font-data text-[10.5px] text-[var(--cv-ink)]">{p.label}</span>
                  </span>
                  <span className="shrink-0 font-data text-[10px] text-[var(--cv-ink-soft)]">
                    {p.seats} · {partyTotals.total > 0 ? ((p.seats / partyTotals.total) * 100).toFixed(1) : "0.0"}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* bar visualisation — seats by district, winner-tinted */}
          <div>
            <MonoTag>seats by district — bar length = general seats, fill = register winner</MonoTag>
            <div className="scroll-slim mt-2 max-h-[240px] space-y-1 overflow-y-auto rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/30 p-2">
              {[...seatRows].sort((a, b) => b.seats - a.seats).map((r) => {
                const color = PARTY_META[r.registerParty ?? r.sweepParty ?? "IND"]?.color ?? "#8a9188";
                return (
                  <div key={r.district} className="flex items-center gap-2">
                    <span className="w-[104px] shrink-0 truncate text-[10.5px] text-[var(--cv-ink)]" title={r.district}>
                      {r.district}
                    </span>
                    <div className="h-[9px] min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--cv-surface)]">
                      <div className="h-full rounded-full" style={{ width: `${Math.max(4, (r.seats / maxSeats) * 100)}%`, background: color }} />
                    </div>
                    <span className="w-6 shrink-0 text-right font-data text-[10px] text-[var(--cv-ink)]">{r.seats}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* sortable register table */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <MonoTag>
              {seatView === "sweeps"
                ? "verified sweep register — constituencies.json (ECP-gazette cross-check)"
                : "district register — district_deep.json politics2024 (2024 KP general aggregates)"}
            </MonoTag>
            {seatView === "sweeps" && (
              <span className="font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-verified)]">
                verified register · cross-checked against two registers
              </span>
            )}
          </div>
          <div className="scroll-slim mt-2 overflow-x-auto rounded-[8px] border border-[var(--cv-line)]">
            <table className="w-full min-w-[760px] text-[11.5px]">
              <thead>
                <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
                  {([
                    ["district", "district"],
                    ["seats", "seats"],
                    ["PTI", "PTI"],
                    ["JUI_F", "JUI-F"],
                    ["PML_N", "PML-N"],
                    ["PPP", "PPP"],
                    ["others", "other"],
                    ["winner", "winner (sweep / register)"],
                  ] as [SortKey, string][]).map(([k, label]) => (
                    <th
                      key={k}
                      aria-sort={sortKey === k ? (sortDir === 1 ? "ascending" : "descending") : "none"}
                      className={`px-3 py-2 ${k === "seats" || ["PTI", "JUI_F", "PML_N", "PPP", "others"].includes(k) ? "text-right" : "text-left"}`}
                    >
                      <button
                        type="button"
                        onClick={() => clickSort(k)}
                        className={`font-data text-[9.5px] uppercase tracking-[0.14em] transition-colors ${
                          sortKey === k ? "text-[var(--cv-gold)]" : "text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
                        }`}
                      >
                        {label}{sortKey === k ? (sortDir === 1 ? " ↑" : " ↓") : ""}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((r) => (
                  <tr
                    key={r.district}
                    className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40"
                  >
                    <td className="px-3 py-1.5 font-medium text-[var(--cv-ink)]">{r.district}</td>
                    <td className="px-3 py-1.5 text-right font-data text-[11px] text-[var(--cv-ink)]">{r.seats}</td>
                    <td className="px-3 py-1.5 text-right font-data text-[11px] text-[var(--cv-ink-soft)]">{r.parties.PTI || "·"}</td>
                    <td className="px-3 py-1.5 text-right font-data text-[11px] text-[var(--cv-ink-soft)]">{r.parties.JUI_F || "·"}</td>
                    <td className="px-3 py-1.5 text-right font-data text-[11px] text-[var(--cv-ink-soft)]">{r.parties.PML_N || "·"}</td>
                    <td className="px-3 py-1.5 text-right font-data text-[11px] text-[var(--cv-ink-soft)]">{r.parties.PPP || "·"}</td>
                    <td className="px-3 py-1.5 text-right font-data text-[11px] text-[var(--cv-ink-soft)]">{r.others || "·"}</td>
                    <td className="px-3 py-1.5">
                      {seatView === "sweeps" ? (
                        <span className="flex flex-wrap items-center gap-1.5">
                          {r.sweepWinner && (
                            <span
                              className="rounded-[3px] border px-1.5 py-[1px] font-data text-[9.5px]"
                              style={{
                                color: PARTY_META[r.sweepParty ?? "IND"]?.color ?? "var(--cv-ink)",
                                borderColor: `${PARTY_META[r.sweepParty ?? "IND"]?.color ?? "#8a9188"}55`,
                              }}
                            >
                              {r.sweepWinner}
                            </span>
                          )}
                          {r.registerWinner && (
                            <span className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                              reg: {PARTY_META[r.registerParty ?? "IND"]?.short ?? r.registerWinner}
                            </span>
                          )}
                          {r.conflict && <StatusChip tone="hazard">registers differ</StatusChip>}
                        </span>
                      ) : (
                        <span className="font-data text-[10.5px]" style={{ color: PARTY_META[r.registerParty ?? "IND"]?.color ?? "var(--cv-ink)" }}>
                          {PARTY_META[r.registerParty ?? "IND"]?.short ?? r.registerWinner ?? "—"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {seatView === "sweeps" && sweeps.some((s) => s.note) && (
            <p className="mt-2 text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
              Sweep notes carry the opposition split verbatim (e.g. Peshawar: PML-N 2, PPP 2, JUI-F 1, ANP 1, PTI-P 1, IND 1 — the most competitive district on file).
            </p>
          )}
          <p className="mt-2 text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
            Constituencies &ne; districts: district aggregates are seat pluralities by district, not constituency-level results. Where the sweep register and the
            district register disagree on the winning party, the conflict is flagged rather than resolved.
          </p>
        </div>
      </Panel>

      {/* ================= (4) §10.2 form-45 pipeline ================= */}
      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Sub>§10.2 FORM-45 PIPELINE — INFRASTRUCTURE STATE</Sub>
          <StatusChip tone="pending">{con.form45Pipeline?.status}</StatusChip>
        </div>
        <div className="scroll-slim mt-3 overflow-x-auto pb-1">
          <div className="flex min-w-max items-stretch">
            {stages.map((s, i) => (
              <div key={s} className="flex items-stretch">
                <div className="w-[96px] rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-2 text-center">
                  <div className="font-data text-[10px] font-bold tracking-wide text-[var(--cv-gold)]">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="mt-1 text-[9.5px] leading-tight text-[var(--cv-ink)]">{s}</div>
                  <div className="mt-1.5 flex justify-center">
                    <UnknownChip label="not ingested" />
                  </div>
                </div>
                {i < stages.length - 1 && (
                  <div className="flex w-7 shrink-0 items-center justify-center">
                    <ArrowRight size={13} className="text-[var(--cv-ink-soft)]" aria-hidden />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
          <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
            <MonoTag>implementation</MonoTag>
            <p className="mt-1 font-data text-[10.5px] leading-snug text-[var(--cv-ink)]">{con.form45Pipeline?.implementation}</p>
          </div>
          <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
            <MonoTag>status</MonoTag>
            <p className="mt-1 text-[11px] leading-snug text-[var(--cv-ink-soft)]">{con.form45Pipeline?.status}</p>
          </div>
        </div>
        <div className="mt-2 rounded-[8px] border-l-[3px] border-l-[var(--cv-gold)] border-[var(--cv-line)] bg-[var(--cv-navy-2)]/40 px-3.5 py-3">
          <MonoTag>pipeline rule — verbatim</MonoTag>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--cv-ink)]">
            <EmphNever text={con.form45Pipeline?.rule ?? ""} />
          </p>
        </div>
      </Panel>

      {/* ================= (5) tenure growth explorer ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub>
          <TrendingUp size={11} className="text-[var(--cv-gold)]" aria-hidden />
          TENURE GROWTH EXPLORER — WHAT THE REGISTER OBSERVED UNDER EACH EXECUTIVE
        </Sub>
        <p className="mb-3 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
          {ten.meta.rule} Population growth, employment and unemployment, literacy and public-budget lines are shown as
          observed in each window — never as a claimed achievement.
        </p>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
          <label className="block">
            <span className="mb-1 block font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
              select executive window — {tenures.length} on file
            </span>
            <select
              value={selected?.id ?? ""}
              onChange={(e) => setTenureId(e.target.value)}
              className="w-full rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-2 font-data text-[11px] text-[var(--cv-ink)] outline-none focus:border-[var(--cv-gold)]"
            >
              {(["federal", "kp", "gb", "ajk"] as const).map((scope) => {
                const group = tenures.filter((t) => t.scope === scope);
                if (group.length === 0) return null;
                return (
                  <optgroup key={scope} label={SCOPE_LABEL[scope] ?? scope.toUpperCase()}>
                    {group.map((t) => (
                      <option key={t.id} value={t.id}>
                        {execLabel(t)} — {windowLabel(t)} — {(t.indicatorsObservedInWindow ?? []).length} obs
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </label>
        </div>

        {selected && (
          <>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusChip tone={selected.status === "active" ? "gold" : selected.status === "governor-rule" ? "hazard" : selected.status === "caretaker" ? "blue" : "pending"}>
                {selected.status}
              </StatusChip>
              <MonoTag>{SCOPE_LABEL[selected.scope] ?? selected.scope} · window {windowLabel(selected)}</MonoTag>
              <span className="font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                {(selected.indicatorsObservedInWindow ?? []).length} observations on file
              </span>
            </div>
            {selected.note && (
              <p className="mt-2 rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                {selected.note}
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label="observations in window" value={fmtNum(tenureRows.length)} />
              <Stat label="delta pairs computed" value={fmtNum(deltaCount)} tone="gold" sub="two same-family observations only" />
              <Stat label="single-point (grade U)" value={fmtNum(tenureRows.length - deltaCount - nullValueCount)} tone="unknown" sub="no comparative observation" />
              <Stat label="value not recorded" value={fmtNum(nullValueCount)} tone="unknown" sub="null preserved, never imputed" />
            </div>

            <div className="mt-4 space-y-3">
              {tenureRows.length === 0 && (
                <HonestEmpty
                  what="no indicators were observed inside this window — the register holds 0 observations for it."
                  why="no reporting year of any register indicator falls inside the window"
                  how="future census / LFS / budget publications will be appended on their reporting year"
                />
              )}
              {tenureRows.map((r, idx) => {
                const val = r.obs.value;
                const priorVal = r.prior !== null ? r.prior.obs.value : null;
                const isNull = val === null || val === undefined;
                const tone = r.delta !== null ? deltaTone(r.dir, r.delta) : "unknown";
                return (
                  <div
                    key={`${r.obs.indicator}-${r.obs.year}-${idx}`}
                    className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <MonoTag>{r.groupLabel}</MonoTag>
                        <p className="mt-0.5 text-[12px] font-semibold leading-snug text-[var(--cv-ink)]">{r.obs.indicator}</p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <span className="font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">obs {r.obs.year}</span>
                        {confChip(r.obs.confidence)}
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      {r.prior !== null && priorVal !== null && val !== null && r.delta !== null && (
                        <>
                          <div className="rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/70 px-2.5 py-1.5">
                            <div className="font-data text-[8.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                              before · {r.prior.obs.year}
                            </div>
                            <div className="font-data text-[13px] font-bold text-[var(--cv-ink)]">
                              {fmtValue(priorVal)}
                              <span className="ml-1 text-[9px] font-semibold text-[var(--cv-ink-soft)]">{r.prior.obs.unit}</span>
                            </div>
                          </div>
                          <ArrowRight size={14} className="shrink-0 text-[var(--cv-gold)]" aria-hidden />
                        </>
                      )}
                      <div className="rounded-[7px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/5 px-2.5 py-1.5">
                        <div className="font-data text-[8.5px] uppercase tracking-[0.12em] text-[var(--cv-gold)]">
                          {r.prior && r.delta !== null ? `after · ${r.obs.year}` : `observed · ${r.obs.year}`}
                        </div>
                        {isNull ? (
                          <div className="mt-0.5"><UnknownChip label="value not recorded" /></div>
                        ) : (
                          <div className="font-data text-[15px] font-bold leading-tight text-[var(--cv-ink)]">
                            {fmtValue(val)}
                            <span className="ml-1 text-[9px] font-semibold text-[var(--cv-ink-soft)]">{r.obs.unit}</span>
                          </div>
                        )}
                      </div>
                      {r.delta !== null && val !== null && (
                        <StatusChip tone={tone === "unknown" ? "unknown" : tone}>
                          {fmtDelta(r.delta)}{unitShort(r.obs.unit)}
                        </StatusChip>
                      )}
                      {r.vintageMismatch && (
                        <StatusChip tone="pending">different series vintage — interpret with care</StatusChip>
                      )}
                    </div>

                    <div className="mt-2 border-t border-[var(--cv-line)] pt-2 text-[9.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                      {isNull ? (
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          indicator present in this window but recorded without a value — no delta possible
                          <GradeChip grade="U" title="value not recorded" />
                          single point, nothing imputed
                        </span>
                      ) : r.prior !== null && priorVal !== null && r.delta !== null ? (
                        <>
                          <div>
                            <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">prior obs </span>
                            {r.prior.obs.year} — {r.prior.obs.indicator} · {r.prior.obs.source}
                          </div>
                          <div className="mt-0.5">
                            <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">this obs </span>
                            {r.obs.year} — {r.obs.source}
                          </div>
                          <div className="mt-1 font-data uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                            delta pair: {execLabel(r.prior.tenure)} window [{windowLabel(r.prior.tenure)}] → {execLabel(selected)} window [{windowLabel(selected)}] · both endpoints are register observations — nothing interpolated
                          </div>
                        </>
                      ) : r.sameYear ? (
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          same reporting year already recorded in the {execLabel(r.sameYear)} window — no earlier observation exists
                          <GradeChip grade="U" title="no comparative observation in register" />
                          no comparative observation in register (grade U)
                        </span>
                      ) : (
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          no comparative observation in register
                          <GradeChip grade="U" title="no comparative observation in register" />
                          (grade U) — single point, no delta computed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* methodology note — verbatim */}
            <div className="mt-4 rounded-[8px] border-l-[3px] border-l-[var(--cv-gold)] border-[var(--cv-line)] bg-[var(--cv-navy-2)]/40 px-3.5 py-3">
              <MonoTag>methodology note — verbatim</MonoTag>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--cv-ink)]">{selected.methodologyNote}</p>
            </div>
          </>
        )}
      </Panel>

      {/* ================= (6) tenure windows × observations chart ================= */}
      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Sub>
            <TrendingUp size={11} className="text-[var(--cv-gold)]" aria-hidden />
            TENURE WINDOWS &times; OBSERVATIONS — REPRESENTATIVE SERIES
          </Sub>
          <select
            value={seriesId}
            onChange={(e) => setSeriesId(e.target.value)}
            aria-label="representative observation series"
            className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-1.5 font-data text-[10.5px] text-[var(--cv-ink)] outline-none focus:border-[var(--cv-gold)]"
          >
            {CHART_SERIES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>

        {chartPts.length === 0 ? (
          <div className="mt-3">
            <HonestEmpty
              what={`no observations of "${series.label}" exist in the register yet.`}
              why="the indicator family has no recorded reporting year"
              how="appended automatically when a census / LFS / survey observation is verified"
            />
          </div>
        ) : (
          <>
            <div className="mt-3 h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart margin={{ top: 14, right: 10, bottom: 4, left: -8 }}>
                  <CartesianGrid stroke="rgba(140,150,160,0.16)" vertical={false} />
                  <XAxis
                    type="number"
                    dataKey="x"
                    domain={[bands.xlo, bands.xhi]}
                    ticks={xTicks}
                    tick={{ fill: "#8a929c", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "rgba(140,150,160,0.3)" }}
                    tickMargin={6}
                  />
                  <YAxis
                    type="number"
                    domain={[bands.ylo, bands.yhi]}
                    tick={{ fill: "#8a929c", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                  />
                  <Tooltip content={<ObsTip />} cursor={{ stroke: "#d6ad58", strokeOpacity: 0.3 }} />
                  {bands.list.map((b) => (
                    <ReferenceArea
                      key={b.id}
                      x1={b.x1}
                      x2={b.x2}
                      fill={b.fill}
                      stroke={BAND_EDGE}
                      strokeWidth={1}
                    />
                  ))}
                  <Scatter data={chartPts} fill="#d6ad58" shape="circle">
                    <LabelList dataKey="vLabel" position="top" fontSize={10} fill="#b8bfc7" />
                  </Scatter>
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* band legend — one chip per executive window in scope */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {bands.list.map((b) => (
                <span
                  key={b.id}
                  title={b.window}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--cv-line)] px-1.5 py-[2px]"
                >
                  <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: b.fill, boxShadow: `inset 0 0 0 1px ${BAND_EDGE}` }} aria-hidden />
                  <span className="font-data text-[9px] text-[var(--cv-ink-soft)]">{b.label} · {b.window}</span>
                </span>
              ))}
            </div>

            <div className="mt-3 rounded-[8px] border-l-[3px] border-l-[var(--cv-blue)] border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3.5 py-3">
              <MonoTag>observations, not causal attribution</MonoTag>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--cv-ink-soft)]">
                Points are register observations of &ldquo;{series.label}&rdquo; (deduplicated by reporting year). Bands mark the
                {SCOPE_LABEL[series.bandScope] ?? series.bandScope} executive windows that contain each reporting year. Lines between observations are not drawn:
                the register forbids interpolation, and causality is never asserted between a window and its indicators.
              </p>
            </div>
          </>
        )}
      </Panel>

      {/* ================= (7) law & policy register ================= */}
      <Panel className="p-4 sm:p-5">
        <Sub>LAW &amp; POLICY REGISTER — CONSTITUTIONAL AND STATUTORY FRAME</Sub>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Scale size={13} className="text-[var(--cv-gold)]" aria-hidden />
          <span className="rounded-[4px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/10 px-2 py-[3px] font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">
            AI summaries are never treated as legal authority
          </span>
          <MonoTag>{law.meta.recordCount} instruments · {law.meta.updated}</MonoTag>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">{law.meta.rule}</p>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
          {featuredLaws.map((l) => (
            <div key={l.id} className="flex flex-col rounded-[8px] border border-[var(--cv-gold)]/30 bg-[var(--cv-navy-2)]/40 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{l.title}</h3>
                <span className="shrink-0 font-data text-[13px] font-bold text-[var(--cv-gold)]">{l.year}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <StatusChip tone={statusTone(l.status)}>{l.status}</StatusChip>
                <GradeChip grade={l.grade} />
                <span className="font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">{l.type}</span>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-[var(--cv-ink-soft)]">{l.summary}</p>
              <p className="mt-1.5 text-[11px] leading-snug text-[var(--cv-ink)]">
                <span className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">electoral / accountability relevance </span>
                {l.relevance}
              </p>
              <div className="mt-auto pt-2.5">
                <div className="border-t border-[var(--cv-line)] pt-2 font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                  {l.issuingInstitution} · {l.jurisdiction}
                  {l.amendments ? ` · ${l.amendments}` : ""}
                </div>
                <a
                  href={l.source}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 font-data text-[9.5px] text-[var(--cv-blue)] hover:underline"
                >
                  <ExternalLink size={10} aria-hidden /> {hostOf(l.source)}
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 overflow-hidden rounded-[8px] border border-[var(--cv-line)]">
          {otherLaws.map((l, i) => (
            <div
              key={l.id}
              className={`flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 ${i % 2 === 1 ? "bg-[var(--cv-surface-2)]/30" : ""}`}
            >
              <span className="min-w-[180px] flex-1 text-[11.5px] font-medium text-[var(--cv-ink)]">{l.title}</span>
              <span className="w-9 shrink-0 text-right font-data text-[10px] text-[var(--cv-ink-soft)]">{l.year}</span>
              <span className="w-[150px] shrink-0 truncate font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-ink-soft)]" title={l.issuingInstitution}>
                {l.issuingInstitution}
              </span>
              <StatusChip tone={statusTone(l.status)}>{l.status}</StatusChip>
              <GradeChip grade={l.grade} />
              <span className="hidden min-w-0 flex-[2] truncate text-[10px] text-[var(--cv-ink-soft)] sm:block" title={l.relevance}>
                {l.relevance}
              </span>
              <a
                href={l.source}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-data text-[9px] text-[var(--cv-blue)] hover:underline"
              >
                <ExternalLink size={9} aria-hidden /> {hostOf(l.source)}
              </a>
            </div>
          ))}
        </div>
      </Panel>

      {/* ================= (8) rule callout + sources ================= */}
      <Panel className="border-l-[3px] border-l-[var(--cv-gold)] p-4 sm:p-5">
        <MonoTag>electoral-geography rule</MonoTag>
        <p className="mt-1.5 text-[13px] font-semibold text-[var(--cv-ink)]">Constituencies &ne; districts</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{con.meta.honesty}</p>
        <div className="mt-2 flex items-center gap-1.5">
          <AlertTriangle size={11} className="text-[var(--cv-pending)]" aria-hidden />
          <span className="text-[10px] text-[var(--cv-ink-soft)]">
            Do not assign an entire district to one MNA/MPA — district aggregates on this page are seat pluralities, never constituency results.
          </span>
        </div>
      </Panel>

      <SourceNote>{con.meta.sources.join(" · ")} · District seat aggregates: {dd.meta.provenance} · Tenure windows: {ten.meta.title} ({ten.meta.updated})</SourceNote>
    </div>
  );
}
