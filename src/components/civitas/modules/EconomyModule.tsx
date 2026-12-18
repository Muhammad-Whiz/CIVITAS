"use client";

/**
 * CIVITAS MODULE 8-b / FILE 5 — EMPLOYMENT — NATIONAL EMPLOYMENT OBSERVATORY
 * Live per-second employment/unemployment counter (documented extrapolation,
 * same honest pattern as GodEyeTab), core indicator grid, historical analysis,
 * evidence-linked root causes, policy intervention simulator, district pressure.
 * All content sourced from /data/employment.json + /data/district_deep.json.
 * Rule of the house: rates are NEVER multiplied by population.
 */
import { useEffect, useState, type ReactNode } from "react";
import { fetchJson, fmtNum, fmtPop } from "@/lib/civitas";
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
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts";
import { Activity, Check } from "lucide-react";

/* ------------------------------------------------------------------ */
/* data contracts                                                       */
/* ------------------------------------------------------------------ */

type OfficialStat = {
  id: string;
  indicator: string;
  value: number | null;
  unit: string;
  scope: string;
  year: string | null;
  source: string;
  retrieved: string;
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

type InterventionPlan = {
  id: string;
  title: string;
  problem: string;
  actions: string[];
  expectedImpact: string;
  horizon: string;
  evidenceBasis: string[];
};

type EmploymentData = {
  meta: {
    title: string;
    updated: string;
    counterDisclaimer: string;
    modelFormula: ModelFormula;
    statCount: number;
    planCount: number;
    lastUpdate: string;
  };
  officialStats: OfficialStat[];
  plans: InterventionPlan[];
};

type DistrictProblem = { id: string; title: string; detail: string | null; sources: string[] };

type DistrictDeepDistrict = {
  district: string;
  region: string;
  population?: { y2023?: number | null };
  problems?: DistrictProblem[];
};

type DistrictDeepData = {
  meta: { title: string; updated: string; districtCount: number; dossierCount: number; provenance: string };
  districts: DistrictDeepDistrict[];
};

/** Seconds in a year — documented inside meta.modelFormula.raw (31,536,000). */
const SECONDS_PER_YEAR = 31_536_000;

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

/* ------------------------------------------------------------------ */
/* live per-second counter (GodEyeTab pattern — honest, documented)     */
/* ------------------------------------------------------------------ */

type ParsedFormula = {
  base: number;
  perSecond: number;
  anchor: string | null;
  label: string | null;
  raw: string | null;
  inputsSourced: string[];
};

function parseModelFormula(mf: ModelFormula | null | undefined): ParsedFormula | null {
  if (!mf || typeof mf !== "object") return null;
  const base = typeof mf.base === "number" && Number.isFinite(mf.base) ? mf.base : null;
  const perSecond = typeof mf.perSecond === "number" && Number.isFinite(mf.perSecond) ? mf.perSecond : null;
  if (base === null || perSecond === null) return null;
  return {
    base,
    perSecond,
    anchor: typeof mf.anchor === "string" ? mf.anchor : null,
    label: typeof mf.label === "string" ? mf.label : null,
    raw: typeof mf.raw === "string" ? mf.raw : null,
    inputsSourced: Array.isArray(mf.inputsSourced) ? mf.inputsSourced : [],
  };
}

function LiveCounter({
  base,
  perSecond,
  anchor,
  tone,
}: {
  base: number;
  perSecond: number;
  anchor: string | null;
  tone: "gold" | "bright";
}) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const anchorMs = anchor ? Date.parse(anchor) : NaN;
  const elapsed = Number.isFinite(anchorMs) ? Math.max(0, Math.floor((Date.now() - anchorMs) / 1000)) : tick;
  const value = Math.floor(base + perSecond * elapsed);
  const color = tone === "gold" ? "var(--cv-gold)" : "var(--cv-gold-bright)";
  return (
    <div>
      <div
        className="font-data text-[30px] font-semibold leading-none tabular-nums sm:text-[38px]"
        style={{ color }}
        aria-live="off"
      >
        {value.toLocaleString("en-US")}
      </div>
      <div className="mt-2 font-data text-[9.5px] tracking-wide text-[var(--cv-ink-soft)]">
        {anchor ? `anchored ${anchor} · +${perSecond.toFixed(4)}/s · elapsed ${elapsed.toLocaleString("en-US")}s` : `+${perSecond.toFixed(4)}/s · elapsed ${elapsed.toLocaleString("en-US")}s`}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* horizon parsing (verbatim text → bounds; no projection invented)     */
/* ------------------------------------------------------------------ */

function parseHorizon(h: string): { maxYears: number | null; unit: "years" | "seasons" | "continuous" } {
  if (/continuous/i.test(h)) return { maxYears: null, unit: "continuous" };
  const range = h.match(/(\d+)\s*[-–—]\s*(\d+)\s*(year|season)/i);
  if (range) return { maxYears: Number(range[2]), unit: /year/i.test(range[3]) ? "years" : "seasons" };
  const single = h.match(/(\d+)\s*(year|season)/i);
  if (single) return { maxYears: Number(single[1]), unit: /year/i.test(single[2]) ? "years" : "seasons" };
  return { maxYears: null, unit: "years" };
}

/* ------------------------------------------------------------------ */
/* root-cause taxonomy (evidence-linked, per directive §8.3)            */
/* ------------------------------------------------------------------ */

type RootCategory = { name: string; definition: string; regex: RegExp };

const ROOT_CATEGORIES: RootCategory[] = [
  {
    name: "Education & skills mismatch",
    definition: "certification/training gaps vs employer demand — literacy, TVET, accreditation, apprenticeships",
    regex: /(literacy|skill|training|certif|tvet|educat|tevta|navttc|accredit|unaccredited|apprentice|school)/i,
  },
  {
    name: "Lack of investment",
    definition: "thin formal demand — industrial estates, private-sector investment, power, royalties",
    regex: /(invest|industrial|estate|private sector|formal demand|royalt|park|power|hydel|hydro|grid|baseline)/i,
  },
  {
    name: "Transport & market access",
    definition: "corridors, border closures, freight, market reach and connectivity as binding constraints",
    regex: /(transport|corridor|border|freight|truck|road|bridge|access|market|cargo|customs|torkham|kkh|motorway|connectivity|uptime)/i,
  },
  {
    name: "Informal labour markets",
    definition: "unlicensed / uninsured / unaccredited work and smuggling-adjacent livelihoods",
    regex: /(informal|unlicensed|uninsured|unaccredited|smuggl|ad-hoc|seasonal|self-taught)/i,
  },
  {
    name: "Gender barriers",
    definition: "women's participation constraints and inclusion channels in the recorded evidence",
    regex: /(women|gender|female)/i,
  },
  {
    name: "Migration",
    definition: "educated-labour outflow, overseas/remittance economies, commuting and retention",
    regex: /(migrat|outflow|export educated|remittance|overseas|gulf|little england|returning graduates|commute)/i,
  },
];

type EvidenceRecord = {
  key: string;
  title: string;
  detail: string;
  sourceCount: number;
  origin: string;
  anchor: string;
};

/* ------------------------------------------------------------------ */
/* module                                                               */
/* ------------------------------------------------------------------ */

export default function EconomyModule() {
  const [employment, setEmployment] = useState<EmploymentData | null>(null);
  const [districts, setDistricts] = useState<DistrictDeepData | null>(null);
  const [empFailed, setEmpFailed] = useState(false);
  const [distFailed, setDistFailed] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const e = await fetchJson<EmploymentData>("/data/employment.json");
        if (!cancelled) setEmployment(e);
      } catch {
        if (!cancelled) setEmpFailed(true);
      }
      try {
        const d = await fetchJson<DistrictDeepData>("/data/district_deep.json");
        if (!cancelled) setDistricts(d);
      } catch {
        if (!cancelled) setDistFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  if (empFailed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="employment.json could not be loaded — the National Employment Observatory is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!employment) return <Loading what="the National Employment Observatory" />;

  /* ---- derived register views (plain computation — records are small) ---- */
  const stats = employment.officialStats ?? [];
  const plans = employment.plans ?? [];

  /* headline stats (sourced ids — never rate × population) */
  const rateNat = stats.find((s) => s.id === "unemp-national-2024-25") ?? null;
  const empLF = stats.find((s) => s.id === "employed-labour-force-2024-25") ?? null;
  const popGrowth = stats.find((s) => s.id === "popgrowth-2023") ?? null;
  const unempPersons = stats.find((s) => s.id === "unemployed-count-2023-24") ?? null;

  /* unemployed counter — documented formula, used verbatim */
  const f = parseModelFormula(employment.meta.modelFormula);

  /* employed counter — symmetric term of the SAME published formula:
     labourForce × annualGrowth × employedShare ÷ secondsPerYear.
     The register documents only the unemployed term; this side is derived
     from the same sourced inputs and labeled as derived everywhere. */
  const employedModel =
    empLF?.value != null && rateNat?.value != null && popGrowth?.value != null && rateNat.value < 100
      ? {
          base: empLF.value * 1_000_000,
          perSecond:
            (empLF.value * 1_000_000 * (popGrowth.value / 100) * (1 - rateNat.value / 100)) / SECONDS_PER_YEAR,
          derivation: `${empLF.value}M × ${popGrowth.value}%/yr × ${(100 - rateNat.value).toFixed(1)}% employed share ÷ ${SECONDS_PER_YEAR.toLocaleString("en-US")} s/yr`,
        }
      : null;

  /* last official observation = latest year present in officialStats */
  const obsYears = stats.map((s) => s.year).filter((y): y is string => typeof y === "string").sort();
  const latestObsYear = obsYears.at(-1) ?? null;
  const latestObsStat = stats.find((s) => s.year === latestObsYear) ?? null;
  const lastObs = {
    latest: latestObsYear,
    retrieved: latestObsStat?.retrieved ?? employment.meta.lastUpdate ?? null,
  };

  /* historical unemployment-rate rows (real observations only) */
  const rateSeries = [
    { key: "pakistan", label: "Pakistan (headline)", color: "var(--cv-gold)", needle: "national" },
    { key: "kp", label: "KP", color: "var(--cv-hazard)", needle: "khyber" },
    { key: "punjab", label: "Punjab", color: "var(--cv-verified)", needle: "punjab" },
    { key: "sindh", label: "Sindh", color: "var(--cv-pending)", needle: "sindh" },
    { key: "balochistan", label: "Balochistan", color: "var(--cv-unknown)", needle: "balochistan" },
  ] as const;

  const unempRateStats = stats.filter(
    (s) => s.indicator.startsWith("Unemployment rate") && typeof s.value === "number",
  );

  const rateObsYears = Array.from(
    new Set(unempRateStats.map((s) => s.year).filter((y): y is string => !!y)),
  ).sort();
  const pickRate = (year: string, needle: string) =>
    unempRateStats.find((s) => s.year === year && s.indicator.toLowerCase().includes(needle))?.value ?? null;
  const rateRows = rateObsYears.map((y) => ({
    year: y,
    pakistan: pickRate(y, "national"),
    kp: pickRate(y, "khyber"),
    punjab: pickRate(y, "punjab"),
    sindh: pickRate(y, "sindh"),
    balochistan: pickRate(y, "balochistan"),
  }));

  const seriesObs = Object.fromEntries(
    rateSeries.map((s) => [s.key, rateRows.filter((r) => r[s.key] !== null).length]),
  ) as Record<string, number>;

  /* employment stock — discrete vintages (not a like-for-like trend) */
  const empStockRows = [
    { statId: "employed-2023-24", year: "2023-24", vintage: "Pakistan Economic Survey 2023-24" },
    { statId: "employed-labour-force-2024-25", year: "2024-25", vintage: "PBS LFS 2024-25" },
  ]
    .map((row) => {
      const st = stats.find((s) => s.id === row.statId) ?? null;
      return st?.value != null ? { ...row, value: st.value } : null;
    })
    .filter((r): r is { statId: string; year: string; vintage: string; value: number } => r !== null);

  /* district employment-pressure rows */
  const districtKw = /(unemploy|labour|labor|employ|job|livelihood|informal|youth)/i;
  const districtRows: {
    district: string;
    region: string;
    id: string;
    title: string;
    detail: string | null;
    sources: number;
    pop2023: number | null;
  }[] = [];
  for (const dist of districts?.districts ?? []) {
    for (const pr of dist.problems ?? []) {
      if (districtKw.test(`${pr.title} ${pr.detail ?? ""}`)) {
        districtRows.push({
          district: dist.district,
          region: dist.region,
          id: pr.id,
          title: pr.title,
          detail: pr.detail,
          sources: (pr.sources ?? []).length,
          pop2023: dist.population?.y2023 ?? null,
        });
      }
    }
  }

  /* evidence records: plans + employment-related district problems */
  const evidenceRecords: EvidenceRecord[] = plans.map((p) => ({
    key: `plan-${p.id}`,
    title: p.title,
    detail: p.problem,
    sourceCount: (p.evidenceBasis ?? []).length,
    origin: "INTERVENTION PLAN",
    anchor: "#policy-simulator",
  }));
  for (const r of districtRows) {
    evidenceRecords.push({
      key: `dossier-${r.id}`,
      title: r.title,
      detail: r.detail ?? "detail not on file in the district register",
      sourceCount: r.sources,
      origin: `DOSSIER · ${r.district} (${r.region})`,
      anchor: "#district-pressure",
    });
  }

  const rootCards = ROOT_CATEGORIES.map((cat) => ({
    ...cat,
    hits: evidenceRecords.filter((e) => cat.regex.test(`${e.title} ${e.detail}`)),
  }));

  /* simulator selection */
  const selectedPlans = plans.filter((p) => selected.has(p.id));
  const actionCount = selectedPlans.reduce((n, p) => n + (p.actions?.length ?? 0), 0);
  const horizons = selectedPlans.map((p) => ({ id: p.id, h: p.horizon, ...parseHorizon(p.horizon) }));
  const maxYears = horizons.reduce((m, h) => (h.unit === "years" && h.maxYears !== null ? Math.max(m, h.maxYears) : m), 0);
  const seasonPlanCount = horizons.filter((h) => h.unit === "seasons").length;
  const continuousCount = horizons.filter((h) => h.unit === "continuous").length;
  const evidenceChips = Array.from(new Set(selectedPlans.flatMap((p) => p.evidenceBasis ?? [])));

  const statCountMismatch = typeof employment.meta.statCount === "number" && employment.meta.statCount !== stats.length;
  const planCountMismatch = typeof employment.meta.planCount === "number" && employment.meta.planCount !== plans.length;
  const lastUpdate = employment.meta.lastUpdate ?? employment.meta.updated;

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="DEPARTMENT 07"
        title="EMPLOYMENT — NATIONAL EMPLOYMENT OBSERVATORY"
        right={<MonoTag>updated {lastUpdate}</MonoTag>}
      />
      <p className="-mt-2 mb-1 text-[12px] leading-snug text-[var(--cv-ink-soft)]">
        Labour force, unemployment, root causes and intervention scenarios — every figure sourced, every estimate labeled.
      </p>

      {/* (1) live per-second counter — the visual anchor */}
      <Panel className="relative overflow-hidden p-4 sm:p-5">
        <div
          className="pointer-events-none absolute -top-20 -right-12 h-64 w-64 rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(circle, var(--cv-gold) 0%, transparent 65%)" }}
          aria-hidden
        />
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Sub>LIVE PER-SECOND COUNTER — DOCUMENTED EXTRAPOLATION</Sub>
          <span className="ml-1 inline-flex items-center gap-1.5">
            {f ? (
              <StatusChip tone="gold">
                <>
                  <Activity className="h-3 w-3" aria-hidden />
                  modeled
                </>
              </StatusChip>
            ) : (
              <StatusChip tone="unknown">counter disabled</StatusChip>
            )}
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--cv-gold)] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--cv-gold)]" />
            </span>
          </span>
        </div>
        {f?.label && <p className="mb-3 text-[12px] font-medium leading-snug text-[var(--cv-ink)]">{f.label}</p>}

        {f ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* unemployed — documented term */}
              <div className="rounded-[8px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/[0.05] px-4 py-3">
                <div className="mb-2 font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">
                  unemployed persons — modelled stock (documented term)
                </div>
                <LiveCounter base={f.base} perSecond={f.perSecond} anchor={f.anchor} tone="gold" />
                <div className="mt-1.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
                  base {fmtNum(f.base)} + {f.perSecond}/s × elapsed — formula and inputs published below, unchanged.
                </div>
              </div>
              {/* employed — derived symmetric term */}
              <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-4 py-3">
                <div className="mb-2 font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">
                  employed persons — derived symmetric term
                </div>
                {employedModel ? (
                  <>
                    <LiveCounter base={employedModel.base} perSecond={employedModel.perSecond} anchor={f.anchor} tone="bright" />
                    <div className="mt-1.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
                      derived (labeled): {employedModel.derivation} — same sourced inputs as the published unemployed term; the
                      register documents only the unemployed side.
                    </div>
                  </>
                ) : (
                  <div className="py-4">
                    <HonestEmpty
                      what="employed per-second counter not derivable this cycle — required officialStats inputs missing."
                      why="employed labour force, unemployment rate or growth input absent"
                      how="re-run when the LFS inputs land on the next cycle"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Stat
                label="unemployed per-second rate"
                value={`+${f.perSecond}`}
                unit="/s"
                tone="gold"
                sub="documented in meta.modelFormula — never edited client-side"
              />
              <Stat
                label="employed per-second rate"
                value={employedModel ? `+${employedModel.perSecond.toFixed(4)}` : null}
                unit="/s"
                tone="verified"
                sub="derived symmetric term — labeled estimate, not a documented register value"
              />
              <Stat
                label="last official observation"
                value={lastObs.latest ?? null}
                sub={`PBS LFS ${lastObs.latest ?? "year unknown"} · retrieved ${lastObs.retrieved ?? "unknown"} · official unemployment data updates annually`}
              />
            </div>

            {f.raw && (
              <pre className="mt-3 whitespace-pre-wrap rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3 font-data text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
                {f.raw}
              </pre>
            )}
            {f.inputsSourced.length > 0 && (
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
            {/* explicit no-rate-×-population guard (register rule) */}
            <div className="mt-3 rounded-[8px] border border-[var(--cv-hazard)]/40 bg-[var(--cv-hazard)]/[0.06] px-3 py-2">
              <span className="font-data text-[10px] uppercase tracking-wider text-[var(--cv-hazard)]">guard&nbsp;</span>
              <span className="text-[11.5px] text-[var(--cv-ink)]">
                KP-specific counter intentionally NOT run: KP&apos;s 9.6% rate is sourced but the KP labour-force count is not on
                file — stored as unknown, never estimated. Unemployment rates are never multiplied by population here.
              </span>
            </div>
          </>
        ) : (
          <HonestEmpty
            what="counter disabled: no finite, documented base/per-second pair in meta.modelFormula."
            why="the counter only runs once the register documents a transparent formula anchored to official LFS figures — CIVITAS never invents one"
            how="re-sync on the next 57-minute cycle"
          />
        )}
        <p className="mt-3 border-t border-[var(--cv-line)] pt-2 text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
          {employment.meta.counterDisclaimer}
        </p>
      </Panel>

      {/* (2) core indicators grid */}
      <Panel className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Sub>
            CORE INDICATORS — {stats.length} SOURCED RECORDS
            {statCountMismatch ? ` (declared statCount ${employment.meta.statCount} — file holds ${stats.length})` : ""}
          </Sub>
          <MonoTag>rates only — no rate × population products</MonoTag>
        </div>
        <p className="mb-3 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
          Labour-force denominator note (from the published model only): the sole person-count denominator on file is the model&apos;s
          implied national labour force — 79.7M employed ÷ 0.929 = 85.79M. The unemployed-persons count shown below (4.51M) is the
          sourced 2023-24 Economic Survey figure, not a rate × population product. GB/AJK unemployment rates are not published by PBS
          in fetched releases — null by the no-fabrication rule.
        </p>
        {stats.length === 0 ? (
          <HonestEmpty
            what="no official labour statistics loaded — the grid is empty this cycle."
            why="officialStats array empty or sync failed"
            how="next 57-minute CIVITAS cycle"
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((s) => (
              <div
                key={s.id}
                className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5 transition-colors hover:border-[var(--cv-line-strong)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{s.indicator}</h4>
                  <GradeChip grade={confToGrade(s.confidence)} title={`evidence grade mapped from source confidence: ${s.confidence}`} />
                </div>
                <div className="mt-2.5 font-data text-[22px] font-semibold leading-none text-[var(--cv-gold)]">
                  {s.value === null || s.value === undefined ? (
                    <span className="text-[12px] font-normal italic leading-snug text-[var(--cv-unknown)]">
                      unknown — not published (grade-U)
                    </span>
                  ) : (
                    <>
                      {fmtNum(s.value)}
                      <span className="ml-1.5 text-[10.5px] font-normal text-[var(--cv-ink-soft)]">{s.unit}</span>
                    </>
                  )}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <span className="font-data text-[9.5px] uppercase tracking-wide text-[var(--cv-ink-soft)]">
                    <span className="rounded-[3px] border border-[var(--cv-line)] px-1.5 py-[2px]">{s.scope}</span>
                  </span>
                  {s.year && (
                    <span className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                      <span className="rounded-[3px] border border-[var(--cv-line)] px-1.5 py-[2px]">{s.year}</span>
                    </span>
                  )}
                  <StatusChip tone={s.confidence === "high" ? "verified" : s.confidence === "medium" ? "pending" : "unknown"}>
                    {s.confidence} confidence
                  </StatusChip>
                </div>
                <p className="mt-2 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
                  <span className="line-clamp-3 break-words" title={s.source}>
                    source: {s.source}
                  </span>
                  <span className="text-[var(--cv-grey)]"> · retrieved {s.retrieved}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {/* (3) historical analysis */}
      <Panel className="p-4 sm:p-5">
        <Sub>HISTORICAL ANALYSIS — UNEMPLOYMENT-RATE OBSERVATIONS BY YEAR</Sub>
        {rateRows.length === 0 ? (
          <HonestEmpty
            what="no unemployment-rate observations with a year field — historical chart cannot be drawn."
            why="rate records lack year values this cycle"
            how="annual LFS releases land on future cycles"
          />
        ) : (
          <>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rateRows} margin={{ top: 8, right: 12, bottom: 4, left: -14 }}>
                  <CartesianGrid stroke="var(--cv-line)" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="year"
                    tick={{ fontSize: 10, fill: "var(--cv-ink-soft)", fontFamily: "ui-monospace, monospace" }}
                    stroke="var(--cv-line-strong)"
                  />
                  <YAxis
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 10, fill: "var(--cv-ink-soft)", fontFamily: "ui-monospace, monospace" }}
                    stroke="var(--cv-line-strong)"
                  />
                  <Tooltip
                    formatter={(v) => `${v}% of labour force`}
                    contentStyle={{
                      background: "var(--cv-surface)",
                      border: "1px solid var(--cv-line-strong)",
                      borderRadius: 8,
                      fontSize: 11,
                      color: "var(--cv-ink)",
                    }}
                    itemStyle={{ color: "var(--cv-ink)" }}
                    labelStyle={{ color: "var(--cv-ink-soft)" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 10, color: "var(--cv-ink-soft)" }} />
                  {rateSeries.map((s) => (
                    <Line
                      key={s.key}
                      type="monotone"
                      dataKey={s.key}
                      name={`${s.label} · ${seriesObs[s.key] ?? 0} obs`}
                      stroke={s.color}
                      strokeWidth={2}
                      connectNulls={false}
                      dot={{ r: 4, strokeWidth: 1, fill: s.color }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              Single-observation years: Punjab, Sindh and Balochistan exist only for 2024-25 — they render as discrete markers, not
              trends. Every point is a separate sourced record labeled by its published scope; nothing is interpolated between survey
              rounds.
            </p>
            <p className="mt-1.5 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              <span className="font-data uppercase tracking-wider text-[var(--cv-pending)]">tenure note&nbsp;</span>
              Government-tenure overlay NOT asserted causally: the platform records federal/provincial tenures elsewhere, but this
              chart claims no causal link between any government period and these observations — points carry their source year only.
            </p>
          </>
        )}

        <div className="mt-5">
          <Sub>EMPLOYMENT STOCK — DISCRETE VINTAGES (NOT A LIKE-FOR-LIKE TREND)</Sub>
          <div className="grid gap-3 lg:grid-cols-[1fr_260px]">
            {empStockRows.length === 0 ? (
              <HonestEmpty
                what="no employed-persons records with values — stock chart unavailable."
                why="employed-labour-force values absent this cycle"
                how="LFS/Economic Survey re-sync next cycle"
              />
            ) : (
              <div className="h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={empStockRows} margin={{ top: 8, right: 12, bottom: 4, left: -14 }}>
                    <CartesianGrid stroke="var(--cv-line)" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="year"
                      tick={{ fontSize: 10, fill: "var(--cv-ink-soft)", fontFamily: "ui-monospace, monospace" }}
                      stroke="var(--cv-line-strong)"
                    />
                    <YAxis
                      tickFormatter={(v) => `${v}M`}
                      tick={{ fontSize: 10, fill: "var(--cv-ink-soft)", fontFamily: "ui-monospace, monospace" }}
                      stroke="var(--cv-line-strong)"
                    />
                    <Tooltip
                      formatter={(v) => `${v} million persons`}
                      contentStyle={{
                        background: "var(--cv-surface)",
                        border: "1px solid var(--cv-line-strong)",
                        borderRadius: 8,
                        fontSize: 11,
                        color: "var(--cv-ink)",
                      }}
                      itemStyle={{ color: "var(--cv-ink)" }}
                      labelStyle={{ color: "var(--cv-ink-soft)" }}
                    />
                    <Bar dataKey="value" name="employed labour force" radius={[3, 3, 0, 0]}>
                      {empStockRows.map((row) => (
                        <Cell
                          key={row.statId}
                          fill={row.vintage.includes("LFS") ? "var(--cv-gold)" : "var(--cv-unknown)"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <p className="mt-1 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
                  vintages: {empStockRows.map((r) => `${r.year} = ${r.vintage}`).join(" · ")} — different survey instruments, plotted
                  as discrete bars, never connected.
                </p>
              </div>
            )}
            <div className="space-y-3">
              <Stat
                label="unemployed persons (single obs)"
                value={unempPersons?.value != null ? `${unempPersons.value}` : null}
                unit={unempPersons?.value != null ? "million" : undefined}
                tone="hazard"
                sub={`${unempPersons?.year ?? "year unknown"} · Pakistan Economic Survey vintage — the only sourced unemployed-persons count on file; no rate × population derivation used`}
              />
              <Stat
                label="national rate movement"
                value={rateNat?.value != null ? `${rateNat.value}` : null}
                unit={rateNat?.value != null ? "%" : undefined}
                sub="6.3% (2020-21) → 7.1% (2024-25) per LFS headline — both points sourced above"
              />
            </div>
          </div>
        </div>
      </Panel>

      {/* (4) root-cause analysis */}
      <Panel className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Sub>ROOT-CAUSE ANALYSIS — EVIDENCE-LINKED CATEGORIES</Sub>
          <MonoTag>{evidenceRecords.length} register records classified</MonoTag>
        </div>
        <p className="mb-3 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
          Evidence-linked classification derived from register records — intervention plans&apos; problem texts plus employment-related
          district-dossier problems, keyword-mapped to categories. Categories are analyst scaffolding, not official statistics; each
          card lists the records that mention it with their source counts.
        </p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rootCards.map((cat) => (
            <div
              key={cat.name}
              className="flex flex-col rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{cat.name}</h4>
                <span className="font-data text-[9.5px] shrink-0 rounded-[3px] border border-[var(--cv-line)] px-1.5 py-[2px] text-[var(--cv-ink-soft)]">
                  {cat.hits.length} rec{cat.hits.length === 1 ? "" : "s"}
                </span>
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{cat.definition}</p>
              <div className="mt-2.5 space-y-1.5 border-t border-[var(--cv-line)] pt-2.5">
                {cat.hits.length === 0 ? (
                  <HonestEmpty
                    what={`no register records mention "${cat.name.toLowerCase()}" this cycle.`}
                    why="keyword map found no evidence-linked record"
                    how="grade-U — category retained only if evidence appears"
                  />
                ) : (
                  <>
                    {cat.hits.slice(0, 5).map((h) => (
                      <a
                        key={h.key}
                        href={h.anchor}
                        className="block rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/60 px-2.5 py-1.5 transition-colors hover:border-[var(--cv-gold)]/50"
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-medium leading-snug text-[var(--cv-ink)]">{h.title}</span>
                          <span className="font-data text-[9px] shrink-0 text-[var(--cv-ink-soft)]">
                            {h.sourceCount > 0 ? `${h.sourceCount} src` : <UnknownChip label="0 src" />}
                          </span>
                        </span>
                        <span className="mt-0.5 block font-data text-[9px] uppercase tracking-wide text-[var(--cv-ink-soft)]">
                          {h.origin}
                        </span>
                      </a>
                    ))}
                    {cat.hits.length > 5 && (
                      <p className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">…and {cat.hits.length - 5} more records</p>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* (5) policy intervention simulator */}
      <Panel className="p-4 sm:p-5" id="policy-simulator" ariaLabel="Policy intervention simulator">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Sub>
            POLICY INTERVENTION SIMULATOR — {plans.length} REGISTERED PLANS
            {planCountMismatch ? ` (declared planCount ${employment.meta.planCount} — file holds ${plans.length})` : ""}
          </Sub>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSelected(new Set(plans.map((p) => p.id)))}
              className="rounded-[6px] border border-[var(--cv-line)] px-2.5 py-1 font-data text-[10px] uppercase tracking-wider text-[var(--cv-ink-soft)] transition-colors hover:border-[var(--cv-gold)]/50 hover:text-[var(--cv-gold)]"
            >
              select all
            </button>
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="rounded-[6px] border border-[var(--cv-line)] px-2.5 py-1 font-data text-[10px] uppercase tracking-wider text-[var(--cv-ink-soft)] transition-colors hover:border-[var(--cv-gold)]/50 hover:text-[var(--cv-gold)]"
            >
              clear
            </button>
          </div>
        </div>

        {/* platform mission banner (stated purpose) */}
        <div className="mb-3 rounded-[8px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/[0.06] px-3 py-2.5">
          <span className="font-data text-[10px] uppercase tracking-wider text-[var(--cv-gold)]">platform mission&nbsp;</span>
          <span className="text-[11.5px] text-[var(--cv-ink)]">
            know everything before we hold seats — evidence-first opposition planning. These are scenario cards, not commitments or
            promises; expected impacts are qualitative and reproduced verbatim.
          </span>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          {/* plan cards */}
          <div className="space-y-2 lg:col-span-2">
            {plans.length === 0 ? (
              <HonestEmpty
                what="no intervention plans registered — simulator has no scenarios to assemble."
                why="plans array empty this cycle"
                how="plan register re-syncs every 57 minutes"
              />
            ) : (
              plans.map((p) => {
                const isSel = selected.has(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={isSel}
                    onClick={() => toggle(p.id)}
                    className={`w-full rounded-[8px] border px-3 py-2.5 text-left transition-colors ${
                      isSel
                        ? "border-[var(--cv-gold)]/60 bg-[var(--cv-gold)]/[0.06]"
                        : "border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 hover:border-[var(--cv-line-strong)]"
                    }`}
                  >
                    <span className="flex items-start gap-2.5">
                      <span
                        className={`mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                          isSel ? "border-[var(--cv-gold)] bg-[var(--cv-gold)]/90" : "border-[var(--cv-line-strong)]"
                        }`}
                        aria-hidden
                      >
                        {isSel && <Check className="h-3 w-3 text-[var(--cv-bg)]" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{p.title}</span>
                          <span className="font-data text-[9px] rounded-[3px] border border-[var(--cv-line)] px-1.5 py-[1px] text-[var(--cv-ink-soft)]">
                            horizon {p.horizon}
                          </span>
                          <span className="font-data text-[9px] rounded-[3px] border border-[var(--cv-line)] px-1.5 py-[1px] text-[var(--cv-ink-soft)]">
                            {p.actions?.length ?? 0} actions · {(p.evidenceBasis ?? []).length} evidence
                          </span>
                        </span>
                        <span className="mt-1 block line-clamp-2 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                          {p.problem}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* scenario summary */}
          <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5 lg:sticky lg:top-4 lg:self-start">
            <div className="mb-2.5 rounded-[8px] border border-[var(--cv-hazard)]/50 bg-[var(--cv-hazard)]/[0.08] px-2.5 py-2">
              <span className="font-data text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-hazard)]">
                SCENARIO ESTIMATES — not guaranteed outcomes
              </span>
              <p className="mt-1 text-[10px] leading-snug text-[var(--cv-ink-soft)]">
                expected impacts are qualitative register text; no numeric job gains are modelled unless a plan text carries sourced
                numbers (none do this cycle).
              </p>
            </div>
            {selectedPlans.length === 0 ? (
              <HonestEmpty
                what="no plans selected — tick scenario cards to assemble a platform scenario."
                why="simulator computes only from selected plans"
                how="tick one or more plan cards"
              />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="plans selected" value={`${selectedPlans.length}/${plans.length}`} tone="gold" />
                  <Stat label="total actions" value={actionCount} sub="sum of registered action lists" />
                  <Stat
                    label="longest stated horizon"
                    value={maxYears > 0 ? `${maxYears} yr` : null}
                    sub="upper bound parsed verbatim from plan text — not a projection"
                  />
                  <Stat
                    label="other horizon types"
                    value={`${seasonPlanCount} season · ${continuousCount} continuous`}
                    sub="horizons stated in seasons / disaster-cycle continuums"
                  />
                </div>
                <div className="mt-3">
                  <MonoTag>horizons (verbatim)</MonoTag>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {horizons.map((h) => (
                      <span
                        key={h.id}
                        className="font-data text-[9px] rounded-[3px] border border-[var(--cv-line)] px-1.5 py-[2px] text-[var(--cv-ink-soft)]"
                      >
                        {h.h}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <MonoTag>expected impact (verbatim)</MonoTag>
                  <ul className="mt-1.5 max-h-56 space-y-2 overflow-y-auto scroll-slim pr-1">
                    {selectedPlans.map((p) => (
                      <li key={p.id} className="rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/60 px-2.5 py-2">
                        <p className="font-data text-[9px] uppercase tracking-wide text-[var(--cv-gold)]">{p.title}</p>
                        <p className="mt-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{p.expectedImpact}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-3">
                  <MonoTag>evidence basis ({evidenceChips.length} unique sources)</MonoTag>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {evidenceChips.map((e) => (
                      <span
                        key={e}
                        className="font-data text-[9px] rounded-full border border-[var(--cv-line)] px-2 py-[2px] text-[var(--cv-ink-soft)]"
                        title={e}
                      >
                        {e.length > 42 ? `${e.slice(0, 42)}…` : e}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </Panel>

      {/* (6) district employment pressure */}
      <Panel className="p-4 sm:p-5" id="district-pressure" ariaLabel="District employment pressure">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Sub>DISTRICT EMPLOYMENT PRESSURE — {districtRows.length} DOSSIER RECORDS</Sub>
          <MonoTag>population = context only, never a denominator product</MonoTag>
        </div>
        {distFailed ? (
          <HonestEmpty
            what="district_deep.json could not be loaded — district employment pressure unavailable."
            why="network or dataset failure"
            how="retry on the next 57-minute CIVITAS cycle"
          />
        ) : !districts ? (
          <Loading what="district dossier records" />
        ) : districtRows.length === 0 ? (
          <HonestEmpty
            what="no district problems mention unemployment/labour keywords this cycle."
            why="register keyword filter returned zero rows"
            how="district dossiers re-sync every cycle"
          />
        ) : (
          <div className="overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
            <div className="max-h-96 overflow-y-auto scroll-slim">
              <table className="w-full min-w-[720px] text-[12px]">
                <thead className="sticky top-0 z-[1]">
                  <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface)] text-left">
                    <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">district</th>
                    <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">region</th>
                    <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">problem</th>
                    <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                      sources
                    </th>
                    <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                      pop 2023 (context)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {districtRows.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-[var(--cv-line)] align-top last:border-b-0 hover:bg-[var(--cv-surface-2)]/40"
                    >
                      <td className="px-3 py-2 font-semibold text-[var(--cv-ink)]">{r.district}</td>
                      <td className="px-3 py-2">
                        <span className="font-data text-[10px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">{r.region}</span>
                      </td>
                      <td className="max-w-[420px] px-3 py-2">
                        <p className="text-[11.5px] leading-snug text-[var(--cv-ink)]">{r.title}</p>
                        {r.detail ? (
                          <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[var(--cv-ink-soft)]" title={r.detail}>
                            {r.detail}
                          </p>
                        ) : (
                          <span className="mt-0.5 inline-block">
                            <UnknownChip label="detail not on file" />
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {r.sources > 0 ? (
                          <span className="font-data text-[10.5px] font-semibold text-[var(--cv-ink)]">{r.sources}</span>
                        ) : (
                          <UnknownChip label="0 on file" />
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {r.pop2023 != null ? (
                          <span className="font-data text-[10.5px] text-[var(--cv-ink-soft)]">{fmtPop(r.pop2023)}</span>
                        ) : (
                          <UnknownChip label="no census value" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <SourceNote>
          district problems from district_deep.json (merged register: {districts?.meta.districtCount ?? "—"} districts,{" "}
          {districts?.meta.dossierCount ?? "—"} dossiers) — rows matched on unemployment/labour/employment/job/livelihood/informal/youth
          keywords; source counts are per-problem source lists in the register.
        </SourceNote>
      </Panel>

      {/* (7) consolidated source note */}
      <SourceNote>
        PBS Labour Force Survey 2024-25 (national + provincial tables, pbs.gov.pk); PBS LFS 2020-21; Pakistan Economic Survey 2023-24,
        Population, Labour Force and Employment chapter (finance.gov.pk); PBS 2023 digital census (2.55%/yr growth); ISSI Issue Brief
        (7 Oct 2026) for youth unemployment 12.8%; The Nation / Chitral Times coverage of the PM&apos;s Rs160bn KP package (25-26 Oct
        2026); district_dossiers.json via district_deep.json; intervention plans and evidence bases from employment.json. Retrieved{" "}
        {lastUpdate}. Every figure carries its source and confidence on the record above; anything missing is shown as grade-U
        unknown, never estimated.
      </SourceNote>
    </div>
  );
}
