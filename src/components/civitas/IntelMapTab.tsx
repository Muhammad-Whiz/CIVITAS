"use client";

/**
 * CIVITAS — INTELLIGENCE MAP (long page, built word-for-word to the
 * "Advance per province and per city, town MAP" PDF wireframe).
 *
 * Page order follows the PDF exactly:
 *   1. CIVITAS NAVBAR
 *   2. Tenure time line of each political area (1998-2002 · 2002-2008 · 2008-2013 · so on)
 *      — real tenure of each person, real events, deaths and party changes below
 *   3. Advance per province and per city, town MAP + CITY or town NAME stats
 *      (Population / Growth / Litracy / Health / employment / un emplymnt / Area / Head quater)
 *   4. Party in the selected specific region + next-election chances with graph and bar line
 *      + person in charge + team + events he did in the selected tenure
 *   5. Growth panels: population growth · Education growth · Litracy growth ·
 *      un employment · employment · health — each with the PDF's field rows
 *   6. Economic growth with chart, budget use, "why this area is good for what"
 *   7. Picture of that person + Bio graphy (who is he, how he win election, party,
 *      public rumors, police cases, money, like/dislike bars, what he did / didn't)
 *   8. MNA AND MPA — counts, names, electability %, click a name fills the bio section
 *   9. Intelligence report area — charts, monitoring of each person activity in politics
 *
 * DATA HONESTY: real data only (census 1981-2023, PBS LFS, budgets, verified
 * facilities, Wikipedia constituency results 1997-2024 with per-row source URLs).
 * Missing facts render "unknown" — never invented. Model estimates are labelled.
 * No emoji, no blue/indigo.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

/* Next.js bundlers do not emit MapLibre's internal worker chunk — serve the
   worker from /public (copied from node_modules at build setup) and point the
   library at it before any Map is constructed. */
if (typeof window !== "undefined") {
  maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
}
import {
  BarChart3, Briefcase, Calendar, ChevronDown, Compass, Crosshair, GraduationCap, Heart, HeartCrack,
  Landmark, Layers, MapPin, Radar, ScrollText, Search, Stethoscope, Trees, Users, X,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, ComposedChart, Line, LineChart, ResponsiveContainer, Tooltip as RTooltip, XAxis, YAxis,
} from "recharts";
import { fetchJson, fmtNum, fmtPop } from "@/lib/civitas";
import PrimeMinistersModule from "./modules/PrimeMinistersModule";

/* ============================== types ============================== */

type Region = "KP" | "GB" | "AJK";

type CensusPop = { y1961?: number | null; y1971?: number | null; y1981?: number | null; y1998?: number | null; y2017?: number | null; y2023?: number | null; growth1998_2023?: number | null; source?: string; confidence?: string };

type SeatWin = { constituency: string; name?: string | null; winner?: { name: string; party: string; votes?: number | string } | null; runnerUp?: { name: string; party: string; votes?: number | string } | null } | null;

type AdminDistrict = {
  name: string; region: Region; polygon: boolean; division: string | null; hq: string | null;
  tehsils: string[] | null; tehsilSource: string | null; tehsilAsOf: string | null;
  population: CensusPop | null; literacy2023: number | null; winnerParty2024: string | null;
  na2024: SeatWin[] | null; pk2024: SeatWin[] | null; gbla: SeatWin[] | null; la: SeatWin[] | null;
  results2026: { electionYear: string; seats?: { constituency: string; name?: string; winner?: { name: string; party: string } | null; status?: string }[] } | null;
  keyFigures: { name: string; role: string }[] | null;
  problems: { id: string; title: string }[] | null;
  notes: string | null;
  sources: { src: string; url: string | null; retrieved: string; grade: string }[];
};

type Hierarchy = {
  meta: { counts: { districts: number; withTehsils: number; tehsilEntries: number; na2024Seats: number; pk2024Seats: number; gbla2020Seats: number; ajkLa2021Seats: number } };
  regions: Record<Region, { divisions: { name: string; districts: string[] }[]; districts: AdminDistrict[] }>;
  districts: AdminDistrict[];
};

type DistrictGeoProps = {
  name: string; region: Region; division: string; hq: string;
  pop2023?: number | null; pop2017?: number | null; pop1998?: number | null; pop1981?: number | null;
  density?: number | null; literacy?: number | null; areaKm2?: number | null; growth1998_2023?: number | null;
  winnerParty2024?: string | null; election2024?: Record<string, number | string> | null;
};
type DistrictFeature = { type: "Feature"; properties: DistrictGeoProps; geometry: unknown; labelPoint?: [number, number] };

type TehsilProps = { name: string; district: string; region: Region; wikidataId: string; matchVia: string; coordSource: string; retrieved?: string; confidence: string };
type TehsilsFC = { features: { properties: TehsilProps; geometry: { coordinates: [number, number] } }[]; meta: { counts: { resolved: number; unresolved: number; tehsilsTotal: number }; unresolved: { tehsil: string; district: string; region: string }[] } };

type SettlementProps = { name: string; type?: string; region?: string; district?: string; population?: number | null; populationYear?: string | null; confidence?: string };
type SettlementsFC = { features: { properties: SettlementProps; geometry: { coordinates: [number, number] } }[] };

type ForecastParty = { party: string; probability: number; drivers: string[] };
type Forecast = { meta: { updated: string; methodology?: string }; regions: Record<string, { label: string; forecast: ForecastParty[] }> };

type WindowExecutive = { id: string; executive: string; role: string | null; from: string | null; until: string | null; status: string; photoUrl: string | null; personQid: string | null; source: string | null; note?: string | null };
type TenureWindowChip = { id: string; label: string; from: string; until: string; tenuresByScope: Record<string, WindowExecutive[]>; note?: string | null };
type TenureWindowsFile = { meta: { counts: { tenures: number } }; windows: TenureWindowChip[] };

type PhotoEntry = { name: string; page?: string; qid?: string | null; url: string; license: string; source: string; retrieved: string; description?: string | null };
type FigurePhotos = { meta: { policy: string; counts: { requested: number; resolved: number } }; photos: Record<string, PhotoEntry> };

type FigureRole = { role: string; from: string | null; to: string | null };
type FigureProfile = {
  id: string; name: string; party: string; province: string;
  roles: FigureRole[];
  publicTimeline: { date: string; event: string; source?: string }[];
  identity: Record<string, unknown>;
  careerMetrics: { documentedRoles?: number; cumulativeYearsInOffice?: number; earliestRole?: string; latestRole?: string; trajectoryTags?: string[]; timelineEvents?: number } | null;
  evidenceProfile: { sourceCount?: number; sources?: string[]; confidence?: string } | null;
  profileNote?: string | null;
  retrieved?: string;
};
type FigureProfilesFile = { meta: Record<string, unknown>; figures: FigureProfile[] };

type HealthFacility = { name: string; district?: string; type?: string; ownership?: string; beds?: number | null; grade?: string; source?: string };
type HealthFile = {
  meta: Record<string, unknown>;
  kp?: { bedsPer1000?: { value: number; year: number; source?: string } | null; verifiedFacilities?: HealthFacility[]; unknowns?: string[] };
  gb?: { sources?: string[]; unknowns?: string[] };
  ajk?: { sources?: string[]; unknowns?: string[] };
};

type EmploymentStat = { id: string; indicator: string; value: number; unit: string; scope: string; year: string; source: string; retrieved: string; confidence: string };
type EmploymentFile = { meta: Record<string, unknown>; officialStats: EmploymentStat[] };

type BudgetRow = { Government: string; "Fiscal year": string; Item: string; "Value (PKR billion)": number; Source: string; "Pub. date": string; Confidence: string };

type SurveyRow = { id: string; org: string; title: string; date: string; sampleSize: number; coverage: string; sectors: string[]; source: string; scores?: Record<string, number | null> };
type SentimentFile = { meta: Record<string, unknown>; surveys: SurveyRow[] };

type TimelineEvent = { date: string; event: string; location: string; consequence: string; source: string; confidence: string };

type NaHistoryRow = {
  constituency: string; historicalName: string | null; election: string; region: string;
  district: string[] | null;
  winner: { name: string; party: string }; votes: number | null; pct: number | null;
  runnerUp: { name: string; party: string; votes: number | null } | null;
  source: string | null; confidence: string; note: string | null;
};
type NaHistoryFile = { meta: { title: string; retrieved: string; policy: string; counts: { rows: number; byElection: Record<string, number> } }; rows: NaHistoryRow[] };
type AjkLaHistoryFile = NaHistoryFile & { meta: { ajkPremiers?: { name: string; party: string; from: string; until: string | null; source: string; confidence: string }[] } };
type GbGblaHistoryFile = NaHistoryFile & { meta: { gbChiefMinisters?: { name: string; party: string; role: string; from: string; until: string | null; source: string; confidence: string }[] } };

type EducationFile = {
  meta: Record<string, unknown>;
  kp?: { literacy?: unknown; teachers?: unknown; schoolsApprox?: unknown; gap?: unknown; unknowns?: string[] };
  gb?: { unknowns?: string[] };
  ajk?: { unknowns?: string[] };
};

type Selection =
  | { kind: "district"; name: string }
  | { kind: "tehsil"; name: string; district: string }
  | { kind: "settlement"; name: string; district: string }
  | null;

type PersonRef = { name: string; party: string; seat: string; seatLabel: string; scope: "NA" | "PK" | "GBLA" | "LA"; election: string; votes: number | null; pct: number | null; source: string | null } | null;

/* real encyclopaedic biography, fetched per-person from /api/civitas/person */
type WikiBio = {
  ok: true; query: string; wikiTitle: string; description: string | null; extract: string | null;
  thumbnail: string | null; pageUrl: string | null; source: string; retrieved: string; confidence: string; license: string;
};

/* ============================== constants ============================== */

const DATA = {
  hierarchy: "/data/admin_hierarchy.json",
  districts: "/data/geo/northern_districts.geojson",
  tehsils: "/data/geo/tehsils.geojson",
  settlements: "/data/geo/cities.geojson",
  forecast: "/data/forecast.json",
  tenureWindows: "/data/tenure_windows.json",
  figurePhotos: "/data/figure_photos.json",
  figureProfiles: "/data/figure_profiles.json",
  health: "/data/health.json",
  employment: "/data/employment.json",
  budgets: "/data/budgets.json",
  sentiment: "/data/sentiment.json",
  timeline: "/data/timeline.json",
  education: "/data/education.json",
  naHistory: "/data/research/kp_na_history.json",
  ajkHistory: "/data/research/ajk_la_history.json",
  gblaHistory: "/data/research/gb_gbla_history.json",
};
const PERSON_API = "/api/civitas/person";

const THEME = {
  bg: "#050d0a",
  fillBase: "rgba(28,74,53,0.55)",
  line: "rgba(212,166,86,0.34)",
  lineHover: "rgba(226,185,108,0.9)",
  lineSelect: "#e2b96c",
  fillSelect: "rgba(212,166,86,0.16)",
  tehsil: "#d4a656",
  settlement: "#4e9c6f",
  settlementHQ: "#e2b96c",
};

const METRICS = [
  { id: "mandate", label: "2024 Mandate" },
  { id: "population", label: "Population 2023" },
  { id: "literacy", label: "Literacy 2023" },
  { id: "density", label: "Density" },
  { id: "growth", label: "Growth 98-23" },
  { id: "region", label: "Regions" },
] as const;
type MetricId = (typeof METRICS)[number]["id"];

const PARTY_COLOR: Record<string, string> = {
  PTI: "#b3543c", PTI_P: "#c97a5a", JUI_F: "#2e7d5b", PML_N: "#d6ad58", PPP: "#a8323e",
  ANP: "#c23b3b", IND: "#8a9188", AJKMC: "#7a8a5a", JKPP: "#5a7d6b", JKADB: "#9c6a3c",
  MWM: "#8a6d3b", IPP: "#9c7a4e", BNF_N: "#7d5a3c", TLP: "#6d6d4a", JI: "#4a7d5c",
  MMA: "#6d8a4a", PML_Q: "#a08a50", APML: "#8a7a5a", QWP: "#7a6a8a", PPP_S: "#9a5a4a",
};
function partyCode(raw?: string | null): string {
  if (!raw) return "IND";
  const s = String(raw).toUpperCase();
  if (s === "PTI" || s.includes("TEHREEK-E-INS") || (s.startsWith("PTI") && !s.includes("PARLIAMENTARIAN"))) return "PTI";
  if (s === "PTI-P" || s.includes("PTI-P") || s.includes("PARLIAMENTARIAN")) return "PTI_P";
  /* bare abbreviations first — "PML-N"/"PML-Q" contain no "MUSLIM LEAGUE" substring */
  if (s === "PML-N" || s.startsWith("PML-N") || s === "PML(N)" || s.startsWith("PML(N)") || s === "PMLN") return "PML_N";
  if (s === "PML-Q" || s.startsWith("PML-Q")) return "PML_Q";
  if (s.includes("AWAMI DAST") || s.includes("JKADB")) return "JKADB";
  if (s.includes("MUSLIM LEAGUE") && (s.includes("NAWAZ") || s.includes("(N)") || s.includes("PML-N"))) return "PML_N";
  if (s.includes("MUSLIM LEAGUE") && (s.includes("Q)") || s.includes("QUAID") || s === "PML_Q" || s.includes("PML-Q"))) return "PML_Q";
  if (s.includes("PEOPLES PARTY") || s.includes("PEOPLE'S PARTY") || s === "PPP") return "PPP";
  if (s.includes("JUI") || s.includes("JAMIAT ULEMA")) return "JUI_F";
  if (s.includes("MUTTAHIDA MAJLIS") || s === "MMA") return "MMA";
  if (s.includes("AWAMI NATIONAL") || s === "ANP") return "ANP";
  if (s.includes("MUSLIM CONFERENCE")) return "AJKMC";
  if (s.includes("JKPP") || s.includes("JAMMU KASHMIR PEOPLES")) return "JKPP";
  if (s.includes("WAHDAT") || s === "MWM") return "MWM";
  if (s.includes("IPP") || s.includes("ISTEHKAM")) return "IPP";
  if (s.includes("BALOCHISTAN NATIONAL") || s.includes("BNF")) return "BNF_N";
  if (s.includes("JAMAAT") && s.includes("ISLAMI")) return "JI";
  if (s.includes("TLP")) return "TLP";
  if (s.includes("ALL PAKISTAN MUSLIM") || s.includes("APML")) return "APML";
  if (s.includes("QAUMI WATAN") || s.includes("QWP") || s.includes("SHERPAO")) return "QWP";
  if (s.includes("INDEPENDENT")) return "IND";
  return PARTY_COLOR[s] ? s : "IND";
}
const partyColor = (raw?: string | null) => PARTY_COLOR[partyCode(raw)] ?? "#8a9188";

const shortLabel = (p: string) => {
  const code = partyCode(p);
  const map: Record<string, string> = { PTI: "PTI", PTI_P: "PTI-P", JUI_F: "JUI-F", PML_N: "PML-N", PML_Q: "PML-Q", PPP: "PPP", ANP: "ANP", IND: "IND", AJKMC: "MC", JKPP: "JKPP", JKADB: "ADB", MWM: "MWM", IPP: "IPP", BNF_N: "BNF-N", TLP: "TLP", JI: "JI", MMA: "MMA", APML: "APML", QWP: "QWP", PPP_S: "PPP-S" };
  return map[code] ?? code;
};

/* tenure window -> real election that seated the assembly serving that window */
const WINDOW_ELECTION: Record<string, Record<Region, string | null>> = {
  "1998-2002": { KP: "1997", GB: null, AJK: "2001" },
  "2002-2008": { KP: "2002", GB: null, AJK: "2006" },
  "2008-2013": { KP: "2008", GB: "2009", AJK: "2011" },
  "2013-2018": { KP: "2013", GB: "2015", AJK: "2016" },
  "2018-2024": { KP: "2018", GB: "2020", AJK: "2021" },
  "2024-2029": { KP: "2024", GB: "2026", AJK: "2026" },
};
/* real assembly terms that the PDF's approximate decade chips actually map to */
const WINDOW_REAL_TERM: Record<string, string> = {
  "1998-2002": "Assemblies elected Feb 1997 — dismissed by the Oct 1999 coup; no assembly served the full window",
  "2002-2008": "Assemblies elected 10 Oct 2002, served until Nov 2007",
  "2008-2013": "Assemblies elected 18 Feb 2008, served a full term to Mar 2013",
  "2013-2018": "Assemblies elected 11 May 2013, served a full term to May 2018",
  "2018-2024": "Assemblies elected 25 Jul 2018 (KP served its full 5-year term; federation ran to Aug 2023)",
  "2024-2029": "Assemblies elected 8 Feb 2024 — term in progress at the 2026-12-18 data cutoff",
};

/* ============================== style builder ============================== */

function choroplethExpr(metric: MetricId): unknown {
  switch (metric) {
    case "mandate":
      return ["match", ["get", "winnerParty2024"],
        "PTI", "#b3543c", "PTI-P", "#c97a5a", "JUI-F", "#2e7d5b", "PML-N", "#d6ad58", "PPP", "#a8323e",
        "ANP", "#c23b3b", "IND", "#8a9188", THEME.fillBase];
    case "population":
      return ["interpolate", ["linear"], ["to-number", ["coalesce", ["get", "pop2023"], 0]],
        0, "#12251c", 150000, "#1d5a3f", 500000, "#2e7d5b", 1200000, "#4e9c6f", 2500000, "#7fb069", 4800000, "#d4a656"];
    case "literacy":
      return ["interpolate", ["linear"], ["to-number", ["coalesce", ["get", "literacy"], 0]],
        0, "#3a2618", 25, "#6d4a24", 40, "#9c6a3c", 55, "#c9a04e", 70, "#d4a656", 85, "#e2b96c"];
    case "density":
      return ["interpolate", ["linear"], ["to-number", ["coalesce", ["get", "density"], 0]],
        0, "#12251c", 100, "#1d5a3f", 300, "#2e7d5b", 700, "#4e9c6f", 1200, "#d4a656", 3000, "#e2b96c"];
    case "growth":
      return ["interpolate", ["linear"], ["to-number", ["coalesce", ["get", "growth1998_2023"], 0]],
        -5, "#5c3326", 25, "#6d4a24", 60, "#2e7d5b", 120, "#4e9c6f", 200, "#7fb069", 320, "#d4a656"];
    case "region":
      return ["match", ["get", "region"], "KP", "#4e9c6f", "GB", "#d4a656", "AJK", "#c97a5a", THEME.fillBase];
  }
}

/* ============================== helpers ============================== */

function centroidOf(geometry: unknown): [number, number] | null {
  const g = geometry as { type: string; coordinates: unknown };
  const pts: [number, number][] = [];
  const walk = (c: unknown) => {
    if (!Array.isArray(c)) return;
    if (typeof c[0] === "number" && typeof c[1] === "number") pts.push([c[0] as number, c[1] as number]);
    else c.forEach(walk);
  };
  walk(g.coordinates);
  if (!pts.length) return null;
  let sx = 0, sy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; }
  return [sx / pts.length, sy / pts.length];
}

function bboxOf(geometry: unknown): [[number, number], [number, number]] | null {
  const g = geometry as { coordinates: unknown };
  const pts: [number, number][] = [];
  const walk = (c: unknown) => {
    if (!Array.isArray(c)) return;
    if (typeof c[0] === "number" && typeof c[1] === "number") pts.push([c[0] as number, c[1] as number]);
    else c.forEach(walk);
  };
  walk(g.coordinates);
  if (!pts.length) return null;
  let minX = 180, minY = 90, maxX = -180, maxY = -90;
  for (const [x, y] of pts) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
  return [[minX, minY], [maxX, maxY]];
}

type YearVal = { year: number; value: number };
function censusSeries(p: CensusPop | null | undefined): YearVal[] {
  if (!p) return [];
  const rows: [string, number][] = [
    ["y1981", p.y1981 ?? NaN], ["y1998", p.y1998 ?? NaN], ["y2017", p.y2017 ?? NaN], ["y2023", p.y2023 ?? NaN],
  ];
  return rows.filter(([, v]) => Number.isFinite(v as number) && v !== null).map(([k, v]) => ({ year: Number(k.slice(1)), value: Number(v) }));
}

function personKey(name: string): string {
  return String(name ?? "").replace(/\(.*?\)/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

/* nearest census observation on/before a year, and earliest on/after */
function censusAround(pop: CensusPop | null | undefined, before: number, after: number) {
  const series = censusSeries(pop);
  const beforeObs = [...series].filter((s) => s.year <= before).sort((a, b) => b.year - a.year)[0] ?? null;
  const afterObs = [...series].filter((s) => s.year >= after).sort((a, b) => a.year - b.year)[0] ?? null;
  const inWindow = series.filter((s) => s.year > before && s.year < after);
  return { beforeObs, afterObs, inWindow };
}

function pctDelta(a: number | null, b: number | null): string | null {
  if (a == null || b == null || !Number.isFinite(a) || !Number.isFinite(b) || a === 0) return null;
  const p = ((b - a) / a) * 100;
  if (!Number.isFinite(p)) return null;
  return `${p >= 0 ? "+" : ""}${p.toFixed(1)}%`;
}

function fiscalYearStart(fy: string): number | null {
  const m = String(fy).match(/(?:FY)?\s*(\d{4})\s*-\s*\d{2,4}/i);
  return m ? parseInt(m[1], 10) : null;
}

function windowYears(from: string, until: string): { fromYear: number; untilYear: number } {
  return { fromYear: parseInt(from.slice(0, 4), 10) || 1998, untilYear: parseInt(until.slice(0, 4), 10) || 2002 };
}

/* ============================== component ============================== */

export default function IntelMapTab() {
  /* ---- data ---- */
  const [hier, setHier] = useState<Hierarchy | null>(null);
  const [districtsFC, setDistrictsFC] = useState<{ features: DistrictFeature[] } | null>(null);
  const [tehsilsFC, setTehsilsFC] = useState<TehsilsFC | null>(null);
  const [settlementsFC, setSettlementsFC] = useState<SettlementsFC | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [tenureWin, setTenureWin] = useState<TenureWindowsFile | null>(null);
  const [photos, setPhotos] = useState<FigurePhotos | null>(null);
  const [profiles, setProfiles] = useState<FigureProfilesFile | null>(null);
  const [health, setHealth] = useState<HealthFile | null>(null);
  const [employment, setEmployment] = useState<EmploymentFile | null>(null);
  const [budgets, setBudgets] = useState<BudgetRow[] | null>(null);
  const [sentiment, setSentiment] = useState<SentimentFile | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[] | null>(null);
  const [education, setEducation] = useState<EducationFile | null>(null);
  const [naHistory, setNaHistory] = useState<NaHistoryFile | null>(null);
  const [ajkHistory, setAjkHistory] = useState<AjkLaHistoryFile | null>(null);
  const [gblaHistory, setGblaHistory] = useState<GbGblaHistoryFile | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const [h, d, t, s, f, tw, ph, fp, hl, em, bg, sn, tl, ed, nah, ajh, gbh] = await Promise.all([
          fetchJson<Hierarchy>(DATA.hierarchy),
          fetchJson<{ features: DistrictFeature[] }>(DATA.districts),
          fetchJson<TehsilsFC>(DATA.tehsils),
          fetchJson<SettlementsFC>(DATA.settlements),
          fetchJson<Forecast>(DATA.forecast),
          fetchJson<TenureWindowsFile>(DATA.tenureWindows),
          fetchJson<FigurePhotos>(DATA.figurePhotos),
          fetchJson<FigureProfilesFile>(DATA.figureProfiles),
          fetchJson<HealthFile>(DATA.health),
          fetchJson<EmploymentFile>(DATA.employment),
          fetchJson<BudgetRow[]>(DATA.budgets),
          fetchJson<SentimentFile>(DATA.sentiment),
          fetchJson<TimelineEvent[]>(DATA.timeline),
          fetchJson<EducationFile>(DATA.education),
          fetchJson<NaHistoryFile>(DATA.naHistory),
          fetchJson<AjkLaHistoryFile>(DATA.ajkHistory),
          fetchJson<GbGblaHistoryFile>(DATA.gblaHistory),
        ]);
        if (dead) return;
        setHier(h); setDistrictsFC(d); setTehsilsFC(t); setSettlementsFC(s); setForecast(f);
        setTenureWin(tw); setPhotos(ph); setProfiles(fp); setHealth(hl); setEmployment(em);
        setBudgets(bg); setSentiment(sn); setTimeline(tl); setEducation(ed);
        setNaHistory(nah); setAjkHistory(ajh); setGblaHistory(gbh);
      } catch (e) {
        if (!dead) setLoadErr(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { dead = true; };
  }, []);

  /* ---- ui state ---- */
  const [regionFilter, setRegionFilter] = useState<"ALL" | Region>("ALL");
  const [metric, setMetric] = useState<MetricId>("mandate");
  const [selection, setSelection] = useState<Selection>(null);
  const [layers, setLayers] = useState({ districts: true, tehsils: true, settlements: true, labels: true });
  const [windowId, setWindowId] = useState<string>("2024-2029");
  const [person, setPerson] = useState<PersonRef>(null);
  const [query, setQuery] = useState("");
  const bioRef = useRef<HTMLDivElement | null>(null);
  const repDetailRef = useRef<HTMLDivElement | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  const windows = useMemo(() => tenureWin?.windows ?? [], [tenureWin]);
  const activeWindow = useMemo(() => windows.find((w) => w.id === windowId) ?? windows[windows.length - 1] ?? null, [windows, windowId]);
  const activeWinKey = (activeWindow?.label ?? "").replace(/[\u2013\u2014]/g, "-");
  const windowElection = useMemo(() => (activeWindow ? WINDOW_ELECTION[activeWinKey] ?? null : null), [activeWindow, activeWinKey]);
  const { fromYear, untilYear } = activeWindow ? windowYears(activeWindow.from, activeWindow.until) : { fromYear: 2024, untilYear: 2029 };

  /* one chronological vertical line of everyone who held power in the window */
  const mergedExecs = useMemo(() => {
    if (!activeWindow?.tenuresByScope) return [];
    const out: (WindowExecutive & { scopeLabel: string })[] = [];
    for (const [scope, execs] of Object.entries(activeWindow.tenuresByScope)) {
      for (const e of execs ?? []) out.push({ ...e, scopeLabel: scope });
    }
    return out.sort((a, b) => (a.from ?? "").localeCompare(b.from ?? ""));
  }, [activeWindow]);

  /* ---- lookups ---- */
  const hierBy = useMemo(() => new Map((hier?.districts ?? []).map((d) => [d.name, d])), [hier]);
  const districtFeatures = useMemo(() => districtsFC?.features ?? [], [districtsFC]);
  const districtBy = useMemo(() => new Map(districtFeatures.map((f) => [f.properties.name, f])), [districtFeatures]);
  const profileBy = useMemo(() => {
    const m = new Map<string, FigureProfile>();
    for (const f of profiles?.figures ?? []) m.set(personKey(f.name), f);
    return m;
  }, [profiles]);
  const selectedDistrict: AdminDistrict | null = selection ? hierBy.get(selection.kind === "district" ? selection.name : selection.district) ?? null : null;
  const districtFeature = selectedDistrict ? districtBy.get(selectedDistrict.name) ?? null : null;
  const geoProps = districtFeature?.properties ?? null;

  /* ---- map lifecycle ---- */
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const selectionRef = useRef<Selection>(null);
  useEffect(() => { selectionRef.current = selection; }, [selection]);

  const select = useCallback((sel: Selection, opts?: { zoom?: boolean }) => {
    setSelection(sel);
    if (sel?.kind !== "district") return;
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    if (map.getSource("districts")) {
      const prev = selectionRef.current;
      if (prev?.kind === "district") { try { map.setFeatureState({ source: "districts", id: prev.name }, { selected: false }); } catch { /* not yet loaded */ } }
      try { map.setFeatureState({ source: "districts", id: sel.name }, { selected: true }); } catch { /* noop */ }
      if (opts?.zoom !== false) {
        const f = districtBy.get(sel.name);
        if (f) {
          const bb = bboxOf(f.geometry);
          if (bb) map.fitBounds(bb, { padding: 70, maxZoom: 9.5, duration: 700 });
        }
      }
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("district", sel.name);
      window.history.replaceState(null, "", url.toString());
    } catch { /* sandboxed */ }
  }, [districtBy]);

  const selectTehsil = useCallback((t: { name: string; district: string }, zoom: boolean) => {
    setSelection({ kind: "tehsil", name: t.name, district: t.district });
    const map = mapRef.current;
    const pt = (tehsilsFC?.features ?? []).find((x) => x.properties.name === t.name && x.properties.district === t.district);
    if (map && readyRef.current && pt && zoom) map.easeTo({ center: pt.geometry.coordinates, zoom: Math.max(map.getZoom(), 8.6), duration: 600 });
  }, [tehsilsFC]);

  const selectSettlement = useCallback((s: { name: string; district: string }, zoom: boolean) => {
    setSelection({ kind: "settlement", name: s.name, district: s.district });
    const map = mapRef.current;
    const pt = (settlementsFC?.features ?? []).find((x) => x.properties.name === s.name && (x.properties.district ?? "") === s.district);
    if (map && readyRef.current && pt && zoom) map.easeTo({ center: pt.geometry.coordinates, zoom: Math.max(map.getZoom(), 9), duration: 600 });
  }, [settlementsFC]);

  const clearSelection = useCallback(() => {
    const map = mapRef.current;
    const prev = selectionRef.current;
    if (map && readyRef.current && prev?.kind === "district") { try { map.setFeatureState({ source: "districts", id: prev.name }, { selected: false }); } catch { /* noop */ } }
    setSelection(null);
    setPerson(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("district");
      window.history.replaceState(null, "", url.toString());
    } catch { /* sandboxed */ }
    if (map && readyRef.current) map.easeTo({ center: [72.6, 34.9], zoom: 4.9, duration: 600 });
  }, []);

  const regionFilterRef = useRef(regionFilter);
  const metricRef = useRef(metric);
  const layersRef = useRef(layers);
  useEffect(() => {
    regionFilterRef.current = regionFilter;
    metricRef.current = metric;
    layersRef.current = layers;
  }, [regionFilter, metric, layers]);

  const applyRegionFilter = useCallback((r: "ALL" | Region) => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const filter: unknown = r === "ALL" ? null : ["==", ["get", "region"], r];
    for (const layer of ["districts-fill", "districts-line", "tehsils-pts", "settlements-pts"]) {
      if (map.getLayer(layer)) map.setFilter(layer, filter as never);
    }
  }, []);
  const applyMetric = useCallback((m: MetricId) => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    if (map.getLayer("districts-fill")) map.setPaintProperty("districts-fill", "fill-color", choroplethExpr(m) as never);
  }, []);
  const applyLayers = useCallback((l: typeof layers) => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    if (map.getLayer("districts-fill")) map.setLayoutProperty("districts-fill", "visibility", l.districts ? "visible" : "none");
    if (map.getLayer("districts-line")) map.setLayoutProperty("districts-line", "visibility", l.districts ? "visible" : "none");
    if (map.getLayer("tehsils-pts")) map.setLayoutProperty("tehsils-pts", "visibility", l.tehsils ? "visible" : "none");
    if (map.getLayer("settlements-pts")) map.setLayoutProperty("settlements-pts", "visibility", l.settlements ? "visible" : "none");
    for (const m of markersRef.current) m.getElement().style.display = l.labels ? "" : "none";
  }, []);

  /* init map once data is in */
  useEffect(() => {
    if (!hier || !districtsFC || !tehsilsFC || !settlementsFC) return;
    if (mapRef.current || !containerRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [{ id: "bg", type: "background", paint: { "background-color": THEME.bg } }],
      },
      center: [72.6, 34.9],
      zoom: 4.9,
      minZoom: 4.2,
      maxZoom: 13,
      attributionControl: false,
      renderWorldCopies: false,
    });
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current);

    map.on("load", () => {
      map.addSource("districts", { type: "geojson", data: districtsFC as unknown as GeoJSON.FeatureCollection, promoteId: "name" });
      map.addSource("tehsils", { type: "geojson", data: tehsilsFC as unknown as GeoJSON.FeatureCollection });
      map.addSource("settlements", { type: "geojson", data: settlementsFC as unknown as GeoJSON.FeatureCollection });

      map.addLayer({
        id: "districts-fill", type: "fill", source: "districts",
        paint: {
          "fill-color": choroplethExpr("mandate") as never,
          "fill-opacity": ["case", ["boolean", ["feature-state", "selected"], false], 0.82, ["boolean", ["feature-state", "hover"], false], 0.75, 0.6],
        },
      });
      map.addLayer({
        id: "districts-line", type: "line", source: "districts",
        paint: {
          "line-color": THEME.line,
          "line-width": ["case", ["boolean", ["feature-state", "selected"], false], 2.4, ["boolean", ["feature-state", "hover"], false], 2, 0.9],
        },
      });
      map.addLayer({
        id: "tehsils-pts", type: "circle", source: "tehsils",
        paint: {
          "circle-radius": 4.4,
          "circle-color": THEME.tehsil,
          "circle-stroke-color": "rgba(5,13,10,0.85)",
          "circle-stroke-width": 1.2,
          "circle-opacity": 0.92,
        },
      });
      map.addLayer({
        id: "settlements-pts", type: "circle", source: "settlements",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["to-number", ["coalesce", ["get", "population"], 0]], 0, 3, 20000, 4.4, 150000, 7, 1000000, 10, 2000000, 13],
          "circle-color": ["match", ["get", "type"], "tehsil", "#7fb069", THEME.settlement],
          "circle-stroke-color": "rgba(5,13,10,0.9)",
          "circle-stroke-width": 1.4,
          "circle-opacity": 0.9,
        },
      });
      readyRef.current = true;
      applyRegionFilter(regionFilterRef.current);
      applyMetric(metricRef.current);
      applyLayers(layersRef.current);
      buildLabels();

      try {
        const d = new URLSearchParams(window.location.search).get("district");
        if (d && hierBy.has(d)) select({ kind: "district", name: d });
      } catch { /* sandboxed */ }
    });

    /* hover */
    let hovered: string | null = null;
    map.on("mousemove", "districts-fill", (e) => {
      if (!e.features?.length) return;
      const name = e.features[0].properties?.name as string;
      if (hovered && hovered !== name) { try { map.setFeatureState({ source: "districts", id: hovered }, { hover: false }); } catch { /* noop */ } }
      hovered = name;
      try { map.setFeatureState({ source: "districts", id: name }, { hover: true }); } catch { /* noop */ }
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "districts-fill", () => {
      if (hovered) { try { map.setFeatureState({ source: "districts", id: hovered }, { hover: false }); } catch { /* noop */ } }
      hovered = null;
      map.getCanvas().style.cursor = "";
    });
    map.on("click", "districts-fill", (e) => {
      const name = e.features?.[0]?.properties?.name as string | undefined;
      if (name) select({ kind: "district", name });
    });
    map.on("click", "tehsils-pts", (e) => {
      const p = e.features?.[0]?.properties as TehsilProps | undefined;
      if (p?.name) selectTehsil({ name: p.name, district: p.district }, false);
      e.originalEvent.stopPropagation();
    });
    map.on("click", "settlements-pts", (e) => {
      const p = e.features?.[0]?.properties as SettlementProps | undefined;
      if (p?.name) selectSettlement({ name: p.name, district: p.district ?? "" }, false);
      e.originalEvent.stopPropagation();
    });

    /* labels (HTML markers — self-contained, no external glyphs) */
    function buildLabels() {
      const map = mapRef.current;
      if (!map) return;
      const el = (text: string, cls: string) => {
        const d = document.createElement("div");
        d.className = cls;
        d.textContent = text;
        return d;
      };
      for (const f of districtFeatures) {
        const c = (f.labelPoint as [number, number] | undefined) ?? centroidOf(f.geometry);
        if (!c) continue;
        const m = new maplibregl.Marker({ element: el(f.properties.name, "cv-map-label cv-map-label-district"), anchor: "center", offset: [0, 0] })
          .setLngLat(c).addTo(map);
        markersRef.current.push(m);
      }
      for (const t of tehsilsFC!.features) {
        const m = new maplibregl.Marker({ element: el(t.properties.name, "cv-map-label cv-map-label-tehsil"), anchor: "top", offset: [0, 6] })
          .setLngLat(t.geometry.coordinates).addTo(map);
        markersRef.current.push(m);
      }
      for (const s of settlementsFC!.features) {
        const pop = s.properties.population ?? 0;
        if (pop < 100000) continue;
        const m = new maplibregl.Marker({ element: el(s.properties.name, "cv-map-label cv-map-label-city"), anchor: "bottom", offset: [0, -7] })
          .setLngLat(s.geometry.coordinates).addTo(map);
        markersRef.current.push(m);
      }
      for (const d of hier!.districts) {
        if (d.polygon) continue;
        const hqName = d.hq ?? d.name;
        const settle = (settlementsFC!.features).find((s) => s.properties.name === hqName && s.properties.region === d.region);
        if (!settle) continue;
        const m = new maplibregl.Marker({ element: el(`${d.name} (HQ)`, "cv-map-label cv-map-label-hq"), anchor: "center" })
          .setLngLat(settle.geometry.coordinates).addTo(map);
        markersRef.current.push(m);
      }
      updateLabelZoom(map);
    }

    function updateLabelZoom(map: maplibregl.Map) {
      const apply = () => {
        const z = map.getZoom();
        const root = map.getContainer();
        root.classList.toggle("z-district-labels", z >= 5.6);
        root.classList.toggle("z-tehsil-labels", z >= 7.6);
        root.classList.toggle("z-city-labels", z >= 6.8);
      };
      apply();
      map.on("zoom", apply);
    }

    return () => {
      readyRef.current = false;
      try { ro.disconnect(); } catch { /* noop */ }
      for (const m of markersRef.current) m.remove();
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [hier, districtsFC, tehsilsFC, settlementsFC]);

  useEffect(() => { applyRegionFilter(regionFilter); }, [regionFilter, applyRegionFilter]);
  useEffect(() => { applyMetric(metric); }, [metric, applyMetric]);
  useEffect(() => { applyLayers(layers); }, [layers, applyLayers]);

  /* ---- tenure winners for the selected district + window ---- */
  const seatRows = useMemo<NaHistoryRow[]>(() => {
    if (!selectedDistrict || !activeWindow) return [];
    const region = selectedDistrict.region;
    const ev = windowElection?.[region];
    if (!ev) return [];
    if (region === "KP") {
      if (ev === "2024") {
        return (selectedDistrict.na2024 ?? []).filter(Boolean).map((s) => {
          const sw = s as NonNullable<SeatWin>;
          return {
            constituency: sw.constituency, historicalName: null, election: "2024", region: "KP",
            district: [selectedDistrict.name],
            winner: { name: sw.winner?.name ?? sw.name ?? "unknown", party: sw.winner?.party ?? "unknown" },
            votes: typeof sw.winner?.votes === "number" ? sw.winner.votes as number : null,
            pct: null, runnerUp: null, source: null, confidence: "A",
            note: "2024 general election — platform verified dataset (ECP via Wikipedia, retrieved 2026-12-19)",
          } as NaHistoryRow;
        });
      }
      return (naHistory?.rows ?? []).filter((r) => r.election === ev && r.district?.includes(selectedDistrict.name));
    }
    if (region === "AJK") {
      if (ev === "2021" || ev === "2026") {
        if (ev === "2026" && selectedDistrict.results2026?.seats?.length) {
          return selectedDistrict.results2026.seats.map((s) => ({
            constituency: s.constituency, historicalName: null, election: "2026", region: "AJK",
            district: [selectedDistrict.name],
            winner: { name: s.winner?.name ?? s.name ?? "unknown", party: s.winner?.party ?? "unknown" },
            votes: null, pct: null, runnerUp: null, source: null, confidence: "A",
            note: s.status ?? "AJK 2026 election — platform verified dataset",
          }));
        }
        return (selectedDistrict.la ?? []).filter(Boolean).map((s) => {
          const sw = s as NonNullable<SeatWin>;
          return {
            constituency: sw.constituency, historicalName: null, election: ev, region: "AJK",
            district: [selectedDistrict.name],
            winner: { name: sw.winner?.name ?? sw.name ?? "unknown", party: sw.winner?.party ?? "unknown" },
            votes: typeof sw.winner?.votes === "number" ? sw.winner.votes as number : null,
            pct: null, runnerUp: null, source: null, confidence: "A",
            note: `AJK ${ev} election — platform verified dataset`,
          } as NaHistoryRow;
        });
      }
      return (ajkHistory?.rows ?? []).filter((r) => r.election === ev && r.district?.includes(selectedDistrict.name));
    }
    /* GB */
    if (ev === "2026") {
      if (selectedDistrict.results2026?.seats?.length) {
        return selectedDistrict.results2026.seats.map((s) => ({
          constituency: s.constituency, historicalName: null, election: "2026", region: "GB",
          district: [selectedDistrict.name],
          winner: { name: s.winner?.name ?? s.name ?? "unknown", party: s.winner?.party ?? "unknown" },
          votes: null, pct: null, runnerUp: null, source: null, confidence: "A",
          note: s.status ?? "GB 2026 election — platform verified dataset",
        }));
      }
      return (selectedDistrict.gbla ?? []).filter(Boolean).map((s) => {
        const sw = s as NonNullable<SeatWin>;
        return {
          constituency: sw.constituency, historicalName: null, election: "2026", region: "GB",
          district: [selectedDistrict.name],
          winner: { name: sw.winner?.name ?? sw.name ?? "unknown", party: sw.winner?.party ?? "unknown" },
          votes: null, pct: null, runnerUp: null, source: null, confidence: "A",
          note: "GB 2026 election — platform verified dataset",
        } as NaHistoryRow;
      });
    }
    if (ev === "2020") {
      return (selectedDistrict.gbla ?? []).filter(Boolean).map((s) => {
        const sw = s as NonNullable<SeatWin>;
        return {
          constituency: sw.constituency, historicalName: null, election: "2020", region: "GB",
          district: [selectedDistrict.name],
          winner: { name: sw.winner?.name ?? sw.name ?? "unknown", party: sw.winner?.party ?? "unknown" },
          votes: typeof sw.winner?.votes === "number" ? sw.winner.votes as number : null,
          pct: null, runnerUp: null, source: null, confidence: "A",
          note: "GBLA 2020 election — platform verified dataset",
        } as NaHistoryRow;
      });
    }
    return (gblaHistory?.rows ?? []).filter((r) => r.election === ev && r.district?.includes(selectedDistrict.name));
  }, [selectedDistrict, activeWindow, windowElection, naHistory, ajkHistory, gblaHistory]);

  /* provincial seats (PK / LA / GBLA additional) for the current window */
  const provincialRows = useMemo<NaHistoryRow[]>(() => {
    if (!selectedDistrict || !activeWindow) return [];
    const region = selectedDistrict.region;
    const ev = windowElection?.[region];
    if (!ev || ev !== "2024") return [];
    return (selectedDistrict.pk2024 ?? []).filter(Boolean).map((s) => {
      const sw = s as NonNullable<SeatWin>;
      return {
        constituency: sw.constituency, historicalName: null, election: "2024", region: "KP",
        district: [selectedDistrict.name],
        winner: { name: sw.winner?.name ?? sw.name ?? "unknown", party: sw.winner?.party ?? "unknown" },
        votes: typeof sw.winner?.votes === "number" ? sw.winner.votes as number : null,
        pct: null, runnerUp: null, source: null, confidence: "A",
        note: "2024 KP provincial election — platform verified dataset (ECP via Wikipedia)",
      } as NaHistoryRow;
    });
  }, [selectedDistrict, activeWindow, windowElection]);

  /* person in charge = first national seat winner of the window */
  const personInCharge = seatRows[0] ?? null;
  const activePerson: PersonRef = person ?? (personInCharge ? {
    name: personInCharge.winner.name, party: personInCharge.winner.party,
    seat: personInCharge.constituency, seatLabel: personInCharge.historicalName ?? personInCharge.constituency,
    scope: selectedDistrict?.region === "KP" ? "NA" : selectedDistrict?.region === "AJK" ? "LA" : "GBLA",
    election: personInCharge.election, votes: personInCharge.votes, pct: personInCharge.pct, source: personInCharge.source,
  } : null);

  const profile = activePerson ? profileBy.get(personKey(activePerson.name)) ?? null : null;
  const activePersonName = activePerson?.name ?? null;

  /* ---- real biography for whoever is selected (Wikipedia, server-proxied) ---- */
  const [wikiState, setWikiState] = useState<{ name: string; bio: WikiBio | null; err: string | null }>({ name: "", bio: null, err: null });
  useEffect(() => {
    if (!activePersonName) return;
    let dead = false;
    const ctrl = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${PERSON_API}?name=${encodeURIComponent(activePersonName)}`, { signal: ctrl.signal });
        const j = (await res.json()) as Partial<WikiBio> & { ok: boolean; reason?: string };
        if (dead) return;
        if (j.ok && j.extract) setWikiState({ name: activePersonName, bio: j as WikiBio, err: null });
        else setWikiState({ name: activePersonName, bio: null, err: j.reason ?? "no Wikipedia biography on record" });
      } catch {
        if (!dead) setWikiState((s) => (s.name === activePersonName ? s : { name: activePersonName, bio: null, err: "biography fetch interrupted" }));
      }
    })();
    return () => { dead = true; try { ctrl.abort(); } catch { /* noop */ } };
  }, [activePersonName]);
  const wikiBio = wikiState.name === activePersonName ? wikiState.bio : null;
  const wikiBioErr = wikiState.name === activePersonName ? wikiState.err : null;
  const wikiBioFor = wikiState.name;

  /* portrait: verified registry photo first, then the biography lead image */
  const bioPhoto = useMemo(() => {
    if (!activePersonName) return null;
    const reg = photos?.photos[personKey(activePersonName)];
    if (reg?.url) return { url: reg.url, license: reg.license, source: reg.source, retrieved: reg.retrieved, origin: "Wikimedia Commons lead image (verified register)" };
    if (wikiBio && wikiBioFor === activePersonName && wikiBio.thumbnail) return { url: wikiBio.thumbnail, license: wikiBio.license, source: wikiBio.source, retrieved: wikiBio.retrieved, origin: "Wikipedia lead image" };
    return null;
  }, [activePersonName, photos, wikiBio, wikiBioFor]);

  /* ---- events for the window (real timeline + tenure notes) ---- */
  const windowEvents = useMemo(() => {
    if (!timeline || !activeWindow) return [];
    const from = activeWindow.from;
    const until = activeWindow.until;
    return timeline.filter((e) => {
      const d = e.date;
      if (!d) return false;
      return d >= from.slice(0, Math.min(7, d.length)) && d <= until.slice(0, Math.min(7, d.length)) + "9999";
    }).sort((a, b) => a.date.localeCompare(b.date));
  }, [timeline, activeWindow]);

  /* ---- census observations for the window ---- */
  const censusWin = selectedDistrict ? censusAround(selectedDistrict.population, fromYear, untilYear) : null;
  const popStart = censusWin?.beforeObs ?? null;
  const popEnd = censusWin?.afterObs ?? null;
  const popDelta = popStart && popEnd ? pctDelta(popStart.value, popEnd.value) : null;

  /* ---- budgets in window ---- */
  const budgetRows = useMemo(() => {
    if (!budgets || !activeWindow) return [];
    return budgets.filter((b) => {
      const y = fiscalYearStart(b["Fiscal year"]);
      return y != null && y >= fromYear && y <= untilYear + 1 && (b.Government === "KP" || b.Government === "GB" || b.Government === "AJK" || b.Government === "Federal");
    });
  }, [budgets, activeWindow, fromYear, untilYear]);
  const budgetChart = useMemo(() => {
    const byGov: Record<string, number> = {};
    for (const b of budgetRows) {
      if (b["Value (PKR billion)"] == null) continue;
      byGov[b.Government] = (byGov[b.Government] ?? 0) + b["Value (PKR billion)"];
    }
    return Object.entries(byGov).map(([gov, v]) => ({ gov, value: Math.round(v) }));
  }, [budgetRows]);

  /* ---- health / employment / education stats ---- */
  const facilities = useMemo(() => {
    if (!health || !selectedDistrict) return [];
    const vf = health.kp?.verifiedFacilities ?? [];
    return vf.filter((f) => f.district === selectedDistrict.name);
  }, [health, selectedDistrict]);
  const bedsTotal = facilities.reduce((a, f) => a + (f.beds ?? 0), 0);
  const empKP = useMemo(() => {
    const st = employment?.officialStats ?? [];
    const un = st.find((s) => s.scope === "KP" && s.indicator.includes("Unemployment") && !s.indicator.includes("previous"));
    const unPrev = st.find((s) => s.scope === "KP" && s.indicator.includes("previous"));
    return { un: un ?? null, unPrev: unPrev ?? null };
  }, [employment]);

  /* ---- forecast for region ---- */
  const regionForecast = useMemo(() => {
    if (!selectedDistrict || !forecast) return [];
    const key = selectedDistrict.region.toLowerCase();
    return forecast.regions[key]?.forecast ?? [];
  }, [forecast, selectedDistrict]);
  const forecastChart = regionForecast.map((f) => ({ party: shortLabel(f.party), pct: Math.round(f.probability * 100) }));

  /* assembly composition for the window's real election, region by region —
     constituency winners deduped per seat, parties counted on verified rows only */
  const assemblyComposition = useMemo(() => {
    if (!activeWindow) return [];
    type PartyCount = { party: string; sample: string; seats: number };
    const collect = (pairs: { seat: string; party: string | null }[]): PartyCount[] => {
      const bySeat = new Map<string, string>();
      for (const p of pairs) { if (p.party) bySeat.set(p.seat, p.party); }
      const m = new Map<string, { seats: number; sample: string }>();
      for (const party of bySeat.values()) {
        const k = shortLabel(party);
        const cur = m.get(k);
        if (cur) cur.seats += 1;
        else m.set(k, { seats: 1, sample: party });
      }
      return [...m.entries()].map(([party, v]) => ({ party, sample: v.sample, seats: v.seats })).sort((a, b) => b.seats - a.seats);
    };
    const hierDistricts = hier?.districts ?? [];
    const out: { region: Region; election: string; total: number; counts: PartyCount[] }[] = [];
    for (const region of ["KP", "GB", "AJK"] as Region[]) {
      const ev = windowElection?.[region];
      if (!ev) continue;
      let pairs: { seat: string; party: string | null }[] = [];
      if (region === "KP") {
        pairs = ev === "2024"
          ? hierDistricts.flatMap((d) => d.na2024 ?? []).filter(Boolean).map((s) => { const sw = s as NonNullable<SeatWin>; return { seat: sw.constituency, party: sw.winner?.party ?? null }; })
          : (naHistory?.rows ?? []).filter((r) => r.election === ev).map((r) => ({ seat: r.constituency, party: r.winner.party }));
      } else if (region === "AJK") {
        pairs = ev === "2021"
          ? hierDistricts.flatMap((d) => d.la ?? []).filter(Boolean).map((s) => { const sw = s as NonNullable<SeatWin>; return { seat: sw.constituency, party: sw.winner?.party ?? null }; })
          : ev === "2026"
            ? hierDistricts.flatMap((d) => d.results2026?.seats ?? []).map((s) => ({ seat: s.constituency, party: s.winner?.party ?? null }))
            : (ajkHistory?.rows ?? []).filter((r) => r.election === ev).map((r) => ({ seat: r.constituency, party: r.winner.party }));
      } else {
        pairs = ev === "2020"
          ? hierDistricts.flatMap((d) => d.gbla ?? []).filter(Boolean).map((s) => { const sw = s as NonNullable<SeatWin>; return { seat: sw.constituency, party: sw.winner?.party ?? null }; })
          : ev === "2026"
            ? hierDistricts.flatMap((d) => d.results2026?.seats ?? []).map((s) => ({ seat: s.constituency, party: s.winner?.party ?? null }))
            : (gblaHistory?.rows ?? []).filter((r) => r.election === ev).map((r) => ({ seat: r.constituency, party: r.winner.party }));
      }
      const counts = collect(pairs);
      if (counts.length) out.push({ region, election: ev, total: counts.reduce((a, c) => a + c.seats, 0), counts });
    }
    return out;
  }, [activeWindow, windowElection, hier, naHistory, ajkHistory, gblaHistory]);

  /* ---- search ---- */
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2 || !hier) return [];
    const out: { kind: "district" | "tehsil" | "settlement"; name: string; district?: string; region?: string }[] = [];
    for (const d of hier.districts) {
      if (d.name.toLowerCase().includes(q)) out.push({ kind: "district", name: d.name, region: d.region });
      if (out.length > 12) break;
    }
    for (const t of tehsilsFC?.features ?? []) {
      if (t.properties.name.toLowerCase().includes(q)) out.push({ kind: "tehsil", name: t.properties.name, district: t.properties.district, region: t.properties.region });
      if (out.length > 16) break;
    }
    for (const s of settlementsFC?.features ?? []) {
      if (s.properties.name.toLowerCase().includes(q)) out.push({ kind: "settlement", name: s.properties.name, district: s.properties.district ?? "", region: s.properties.region });
      if (out.length > 20) break;
    }
    return out;
  }, [query, hier, tehsilsFC, settlementsFC]);

  const goToPerson = (p: PersonRef) => {
    setPerson(p);
    /* PDF: "when clikc on that name, the below section need to fill with their
       info pic and all details as above ok?" — the detail panel sits below the
       MNA AND MPA grid and both panels stay in sync through `person`. */
    requestAnimationFrame(() => { try { repDetailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* noop */ } });
  };

  /* ============================== render ============================== */

  const statRows: { label: string; value: string; sub?: string }[] = selectedDistrict ? [
    { label: "Population", value: selectedDistrict.population?.y2023 != null ? fmtPop(selectedDistrict.population.y2023) : selectedDistrict.population?.y2017 != null ? fmtPop(selectedDistrict.population.y2017) : "--%", sub: selectedDistrict.population?.y2023 != null ? "2023 census" : selectedDistrict.population?.y2017 != null ? "2017 census" : "no census on record" },
    { label: "Growth", value: selectedDistrict.population?.growth1998_2023 != null ? `${selectedDistrict.population.growth1998_2023}%` : "--%", sub: "1998-2023 intercensal" },
    { label: "Litracy", value: selectedDistrict.literacy2023 != null ? `${selectedDistrict.literacy2023}%` : "--%", sub: "2023 census" },
    { label: "Health", value: facilities.length ? `${facilities.length} verified facilities` : "--%", sub: bedsTotal ? `${fmtNum(bedsTotal)} beds` : "bed count unknown" },
    { label: "employment", value: empKP.un ? "--" : "--%", sub: "district-level rate unknown" },
    { label: "un emplymnt", value: empKP.un ? `${empKP.un.value}%` : "--%", sub: empKP.un ? `KP province, ${empKP.un.year} (LFS)` : "unknown" },
    { label: "Area", value: geoProps?.areaKm2 != null ? `${fmtNum(geoProps.areaKm2)} km²` : "--%", sub: geoProps?.areaKm2 != null ? "GADM / OCHA boundary" : "unknown" },
    { label: "Head quater", value: selectedDistrict.hq ?? "--%", sub: "district headquarters" },
  ] : [
    { label: "Population", value: "--%" }, { label: "Growth", value: "--%" }, { label: "Litracy", value: "--%" },
    { label: "Health", value: "--%" }, { label: "employment", value: "--%" }, { label: "un emplymnt", value: "--%" },
    { label: "Area", value: "--%" }, { label: "Head quater", value: "--%" },
  ];

  /* shared Bio graphy rows — the same verified fields fill the Bio graphy section
     above AND the detail panel below the MNA AND MPA grid (PDF: "as above ok?") */
  const runnerUpRow = seatRows.find((r) => activePerson != null && r.winner.name === activePerson.name) ?? null;
  const bioRows = activePerson ? (
    <div className="space-y-2 text-[12px] leading-relaxed">
      <SpecRow label="who is he" value={profile ? (profile.identity?.summary as string) ?? profile.profileNote ?? `${profile.name} — ${profile.roles[0]?.role ?? "politician"}, ${profile.province}` : `${activePerson.name} — elected representative; verified record: the election result below plus the Wikipedia biography at the end of this panel`} />
      <SpecRow label="how he win election" value={`${activePerson.seat} in ${activePerson.election}${activePerson.votes != null ? ` with ${fmtNum(activePerson.votes)} votes` : ""}${activePerson.pct != null ? ` (${activePerson.pct}%)` : ""} — ${activePerson.party}${runnerUpRow?.runnerUp ? `; runner-up ${runnerUpRow.runnerUp.name} (${runnerUpRow.runnerUp.party})` : ""}`} />
      <SpecRow label="which party he belong?" value={activePerson.party} />
      <SpecRow label="how he get into that party?" value={profile?.roles?.length ? profile.roles.map((r) => `${r.role} (${r.from ?? "?"} → ${r.to ?? "open"})`).join(" · ") : "career path not on record beyond the seat result — see the Wikipedia biography at the end of this panel"} />
      <SpecRow label="public rumors?" value="no verified public record — the platform does not carry unverified rumors" />
      <SpecRow label="police cases?" value="no verified court/case record in the platform register" />
      <SpecRow label="alligations and all?" value="no verified allegation or court finding in the platform register — unverified allegation is not carried, by platform rule" />
      <SpecRow label="car used?" value="no verified vehicle disclosure on record — the register is public-record only" />
      <SpecRow label="how much money he have?" value={profile?.identity?.netWorth ? String(profile.identity.netWorth) : "no verified asset disclosure on record"} />
      <LikeBars surveys={sentiment?.surveys ?? []} region={selectedDistrict?.region ?? null} />
      <SpecRow label="what he did right his in tenuor and what he didnt" value={profile?.publicTimeline.length ? profile.publicTimeline.slice(0, 6).map((ev) => `${ev.date}: ${ev.event}`).join(" · ") : "no verified tenure actions on record — documented timeline shows nothing in-window"} />
      <SpecRow label="how much money he spend out of what? and how much development in his tenuor happend?" value={budgetRows.length ? `window budgets on record: ${budgetRows.map((b) => `${b.Government} ${b["Fiscal year"]} Rs ${b["Value (PKR billion)"]}bn`).join(" · ")} — person-level spend is not audited on record` : "no budget rows on record for this window; person-level development spend is not audited on record"} />
      {wikiBio && wikiBioFor === activePerson.name ? (
        <div className="mt-3 rounded-[8px] border border-[var(--cv-gold)]/30 bg-[var(--cv-navy)] p-3">
          <p className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]">
            Verified biography — Wikipedia
            {wikiBio.description && (
              <span className="rounded bg-[var(--cv-gold)]/10 px-1.5 py-0.5 text-[9px] font-semibold normal-case tracking-normal text-[var(--cv-gold-bright)]">{wikiBio.description}</span>
            )}
          </p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--cv-ink)]">{wikiBio.extract}</p>
          <p className="mt-1.5 text-[9.5px] leading-snug text-[var(--cv-grey)]">
            source: <a href={wikiBio.pageUrl ?? "#"} target="_blank" rel="noreferrer" className="underline hover:text-[var(--cv-gold-bright)]">en.wikipedia.org — {wikiBio.wikiTitle}</a>
            {" "}· retrieved {wikiBio.retrieved} · confidence {wikiBio.confidence} · {wikiBio.license}
          </p>
        </div>
      ) : wikiBioErr && wikiBioFor === activePerson.name ? (
        <p className="mt-1 text-[10px] italic text-[var(--cv-grey)]">Verified biography: {wikiBioErr}</p>
      ) : (
        <p className="mt-1 text-[10px] italic text-[var(--cv-grey)]">Verified biography: loading from Wikipedia...</p>
      )}
    </div>
  ) : null;

  return (
    <div className="cv-intel-page flex flex-col gap-6 pb-4" aria-label="CIVITAS Intelligence Map">

      <style jsx global>{`
        .cv-map-label { pointer-events: none; font-family: var(--font-data, ui-monospace, monospace); letter-spacing: 0.06em; white-space: nowrap; text-shadow: 0 1px 3px rgba(0,0,0,0.85); }
        .cv-map-label-district { color: rgba(226,185,108,0.95); font-size: 10.5px; font-weight: 700; text-transform: uppercase; opacity: 0 !important; transition: opacity 0.25s; }
        .z-district-labels .cv-map-label-district { opacity: 1 !important; }
        .cv-map-label-tehsil { color: rgba(212,166,86,0.85); font-size: 9px; opacity: 0 !important; transition: opacity 0.25s; }
        .z-tehsil-labels .cv-map-label-tehsil { opacity: 1 !important; }
        .cv-map-label-city { color: rgba(127,176,105,0.95); font-size: 9.5px; font-weight: 600; opacity: 0 !important; transition: opacity 0.25s; }
        .z-city-labels .cv-map-label-city { opacity: 1 !important; }
        .cv-map-label-hq { color: rgba(226,185,108,0.9); font-size: 10px; font-weight: 700; }
        .cv-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
        .cv-scroll::-webkit-scrollbar-thumb { background: rgba(212,166,86,0.3); border-radius: 3px; }
        .cv-scroll::-webkit-scrollbar-track { background: transparent; }
        .cv-spec-quote { border-left: 2px solid rgba(212,166,86,0.45); padding-left: 10px; color: rgba(226,185,108,0.66); }
      `}</style>

      {loadErr && (
        <div role="alert" className="rounded-[10px] border border-[var(--cv-hazard)]/50 bg-[var(--cv-hazard)]/10 px-4 py-3 text-[12.5px] text-[var(--cv-ink)]">
          Data failed to load: {loadErr}
        </div>
      )}

      {/* ============ 1. CIVITAS NAVBAR ============ */}
      <header className="sticky top-0 z-30 rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--cv-navy)]/85" aria-label="CIVITAS NAVBAR">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
          <span className="font-mono text-[13px] font-bold tracking-[0.22em] text-[var(--cv-gold-bright)]">CIVITAS NAVBAR</span>
          <div className="flex items-center gap-1" role="group" aria-label="Region filter">
            {(["ALL", "KP", "GB", "AJK"] as const).map((r) => (
              <button key={r} onClick={() => setRegionFilter(r)} aria-pressed={regionFilter === r}
                className={`rounded-[6px] border px-2.5 py-1 text-[11px] font-semibold ${regionFilter === r ? "border-[var(--cv-gold)]/60 bg-[var(--cv-gold)]/10 text-[var(--cv-gold-bright)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"}`}>
                {r === "ALL" ? "All regions" : r}
              </button>
            ))}
          </div>
          <div className="relative ml-auto min-w-[220px] flex-1 md:max-w-[340px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--cv-ink-soft)]" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search district, tehsil or town (Chitral, Abbottabad...)"
              aria-label="Search district, tehsil or town"
              className="w-full rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-8 py-1.5 text-[12.5px] text-[var(--cv-ink)] placeholder:text-[var(--cv-grey)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/50" />
            {searchResults.length > 0 && (
              <ul className="cv-scroll absolute z-40 mt-1 max-h-72 w-full overflow-y-auto rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface)] py-1 shadow-lg" role="listbox" aria-label="Search results">
                {searchResults.map((r, i) => (
                  <li key={`${r.kind}-${r.name}-${i}`} role="option" aria-selected={false}>
                    <button className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] text-[var(--cv-ink)] hover:bg-[var(--cv-surface-2)]"
                      onClick={() => { setQuery(""); if (r.kind === "district") select({ kind: "district", name: r.name }); else if (r.kind === "tehsil") selectTehsil({ name: r.name, district: r.district ?? "" }, true); else selectSettlement({ name: r.name, district: r.district ?? "" }, true); }}>
                      <MapPin className="h-3 w-3 shrink-0 text-[var(--cv-gold)]" aria-hidden />
                      <span className="font-semibold">{r.name}</span>
                      <span className="ml-auto text-[10.5px] uppercase tracking-wide text-[var(--cv-grey)]">{r.kind}{r.district ? ` · ${r.district}` : ""}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex items-center gap-1" role="group" aria-label="Map metric">
            {METRICS.map((m) => (
              <button key={m.id} onClick={() => setMetric(m.id)} aria-pressed={metric === m.id}
                className={`rounded-[6px] border px-2 py-1 text-[10.5px] font-semibold ${metric === m.id ? "border-[var(--cv-gold)]/60 bg-[var(--cv-gold)]/10 text-[var(--cv-gold-bright)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"}`}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ============ 2. TENURE TIME LINE ============ */}
      <section className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="Tenure time line">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">Tenure time line of each political area</h2>
          <p className="cv-spec-quote text-[11.5px] italic">this is tenuor time line of each political area — like we select chitral or abbottabad, it need to show us that during this time line this party and this perosn is in charge and down below about that specif perosn, of that region the information about eveything need to be there with picture andthing he did, the time line need to be real and real, event people die and which political party person die which event happen need to be below we select the tenuor and we get the infotmation</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Tenure windows">
          {windows.map((w) => (
            <button key={w.id} role="tab" aria-selected={windowId === w.id} onClick={() => { setWindowId(w.id); setPerson(null); requestAnimationFrame(() => { try { detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* noop */ } }); }}
              className={`rounded-[7px] border px-3.5 py-1.5 font-mono text-[12px] font-bold tracking-wide ${windowId === w.id ? "border-[var(--cv-gold)] bg-[var(--cv-gold)]/15 text-[var(--cv-gold-bright)]" : "border-[var(--cv-line)] bg-transparent text-[var(--cv-ink-soft)] hover:border-[var(--cv-gold)]/40 hover:text-[var(--cv-ink)]"}`}>
              {w.label}
            </button>
          ))}
        </div>
        {activeWindow && (
          <p className="mt-2 text-[11.5px] text-[var(--cv-ink-soft)]">
            <span className="font-semibold text-[var(--cv-gold-bright)]">Real term: </span>{WINDOW_REAL_TERM[activeWinKey] ?? "real assembly term noted below"} · window {activeWindow.from} → {activeWindow.until}
          </p>
        )}
        {activeWindow && (
          <div ref={detailRef} className="cv-scroll mt-3 max-h-[420px] scroll-mt-24 overflow-y-auto border-l-2 border-[var(--cv-gold)]/40 pl-4" aria-label="Vertical tenure detail line">
            <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold)]">Who held power, line by line, in this window (real record)</p>
            {mergedExecs.map((e, i) => (
              <div key={`${e.id}-${i}`} className="relative pb-2.5">
                <span className="absolute -left-[23px] top-2 h-2 w-2 rounded-full bg-[var(--cv-gold)]" aria-hidden />
                <div className="flex items-start gap-2">
                  <PersonAvatar name={e.executive} photo={e.photoUrl} size={30} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] leading-snug text-[var(--cv-ink)]">
                      <span className="font-semibold">{e.executive}</span>
                      {e.role && <span className="text-[var(--cv-ink-soft)]"> — {e.role}</span>}
                      <span className="ml-1.5 rounded bg-[var(--cv-navy)] px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[var(--cv-gold)]">{e.scopeLabel}</span>
                      <span className="ml-1 font-mono text-[10px] text-[var(--cv-grey)]">{e.from}→{e.until ?? "open"}</span>
                      {e.status !== "completed" && <span className="ml-1 rounded bg-[var(--cv-gold)]/15 px-1 text-[9.5px] uppercase text-[var(--cv-gold-bright)]">{e.status}</span>}
                    </p>
                    {e.note && <p className="text-[10px] italic leading-snug text-[var(--cv-ink-soft)]">{e.note}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {activeWindow && windowEvents.length > 0 && (
          <div className="mt-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold)]">Events, deaths and party changes in this window (real record)</p>
            <ul className="cv-scroll mt-1.5 max-h-44 space-y-1.5 overflow-y-auto pr-1">
              {windowEvents.map((e, i) => (
                <li key={`${e.date}-${i}`} className="flex flex-wrap items-baseline gap-x-2 text-[11.5px] leading-snug">
                  <span className="font-mono text-[10.5px] text-[var(--cv-gold-bright)]">{e.date}</span>
                  <span className="font-semibold text-[var(--cv-ink)]">{e.event}</span>
                  <span className="text-[var(--cv-ink-soft)]">— {e.location}</span>
                  <span className="text-[10.5px] text-[var(--cv-grey)]">{e.consequence}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {assemblyComposition.length > 0 && (
          <div className="mt-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold)]">Which party is in the region, assembly by assembly — verified seat counts</p>
            <div className="mt-2 grid gap-3 md:grid-cols-3">
              {assemblyComposition.map((c) => {
                const maxSeats = Math.max(...c.counts.map((x) => x.seats));
                return (
                  <div key={`${c.region}-${c.election}`} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-3">
                    <p className="text-[11px] font-bold text-[var(--cv-ink)]">{c.region} · {c.election} election · {c.total} constituency seats on record</p>
                    <div className="mt-2 space-y-1">
                      {c.counts.map((x) => (
                        <div key={x.party} className="flex items-center gap-2">
                          <span className="w-14 shrink-0 truncate text-[10px] font-semibold" style={{ color: partyColor(x.sample) }}>{x.party}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--cv-navy)]">
                            <div className="h-full rounded-full" style={{ width: `${Math.max(6, (x.seats / maxSeats) * 100)}%`, background: partyColor(x.sample) }} />
                          </div>
                          <span className="w-6 text-right font-mono text-[10px] text-[var(--cv-gold-bright)]">{x.seats}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[9px] italic leading-snug text-[var(--cv-grey)]">constituency winners verified per seat (deduped); reserved seats not separately recorded</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ============ 3. MAP + CITY/TOWN STATS ============ */}
      <section className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="Advance per province and per city, town MAP">
        <h2 className="text-center text-[15px] font-bold tracking-wide text-[var(--cv-ink)]">Advance per province and per city, town MAP</h2>
        <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-2">
            <div ref={containerRef} className="h-[460px] w-full overflow-hidden rounded-[10px] border border-[var(--cv-line)] md:h-[540px]" />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-[var(--cv-ink-soft)]">
              <span className="inline-flex items-center gap-1"><Layers className="h-3 w-3 text-[var(--cv-gold)]" aria-hidden /> Layers:</span>
              {([["districts", "Districts"], ["tehsils", "Tehsils (122/246 verified coords)"], ["settlements", "Settlements"], ["labels", "Labels"]] as const).map(([k, lbl]) => (
                <label key={k} className="inline-flex cursor-pointer items-center gap-1.5">
                  <input type="checkbox" checked={layers[k]} onChange={(e) => setLayers((l) => ({ ...l, [k]: e.target.checked }))} className="accent-[var(--cv-gold)]" />
                  {lbl}
                </label>
              ))}
              {selection && (
                <button onClick={clearSelection} className="ml-auto inline-flex items-center gap-1 rounded-[6px] border border-[var(--cv-line)] px-2 py-0.5 text-[10.5px] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]">
                  <X className="h-3 w-3" aria-hidden /> Clear selection
                </button>
              )}
            </div>
          </div>

          <aside className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-4" aria-label="City or town name and statistics">
            <h3 className="text-center text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">
              {selection ? selection.name : "CITY or town NAME"}
            </h3>
            <p className="mt-0.5 text-center text-[10.5px] text-[var(--cv-ink-soft)]">
              {selection ? (selection.kind === "district" ? `District · ${selectedDistrict?.division ?? ""} division · ${selectedDistrict?.region ?? ""}` : `${selection.kind} of ${selection.district}`) : "click the map, or search a district / tehsil / town"}
            </p>
            <dl className="mt-3 divide-y divide-[var(--cv-line)]">
              {statRows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-3 py-1.5">
                  <dt className="text-[12px] font-semibold text-[var(--cv-ink)]">{r.label} =</dt>
                  <dd className="text-right">
                    <span className={`font-mono text-[12.5px] ${r.value === "--%" ? "text-[var(--cv-grey)]" : "text-[var(--cv-gold-bright)]"}`}>{r.value}</span>
                    {r.sub && <span className="block text-[10px] text-[var(--cv-grey)]">{r.sub}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            {!selection && (
              <p className="cv-spec-quote mt-3 text-[11px] italic">
                like we select chitral or abbottabad, it need to show us that during this time line this party and this perosn is in charge and down below about that specif perosn, of that region the information about eveything need to be there with picture
              </p>
            )}
            {selection?.kind === "tehsil" && (
              <p className="mt-3 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy)] px-3 py-2 text-[11px] text-[var(--cv-ink-soft)]">
                Tehsil of <button className="font-semibold text-[var(--cv-gold-bright)] underline" onClick={() => select({ kind: "district", name: selection.district })}>{selection.district}</button> — constituency and tenure data is reported at district level; tehsil coordinates: {(tehsilsFC?.features ?? []).find((t) => t.properties.name === selection.name)?.properties.coordSource ?? "unknown"}
              </p>
            )}
            {selection?.kind === "settlement" && (
              <p className="mt-3 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy)] px-3 py-2 text-[11px] text-[var(--cv-ink-soft)]">
                Town/city in <button className="font-semibold text-[var(--cv-gold-bright)] underline" onClick={() => select({ kind: "district", name: selection.district })}>{selection.district}</button> — population {(settlementsFC?.features ?? []).find((s) => s.properties.name === selection.name)?.properties.population != null ? fmtPop((settlementsFC?.features ?? []).find((s) => s.properties.name === selection.name)!.properties.population!) : "unknown"}
              </p>
            )}
          </aside>
        </div>
      </section>

      {/* ============ 4. PARTY IN CHARGE ============ */}
      <section className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="Party in charge">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">Party in charge & next-election chances</h2>
          <p className="cv-spec-quote text-[11px] italic">in this head, you need to show which party is in the selcted specific region, and how much percentage of up comming election winning and next time chance of people will elect them, and also with graph and bar line ok? and also, it need to show which perosn is in chage of this town, and how many people are with him in his team, and how he manages which events he did, in the selected tenvour which user selected, and show him everything here</p>
        </div>
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]"><BarChart3 className="h-3.5 w-3.5" aria-hidden /> {selectedDistrict ? `${selectedDistrict.region} next-election chance (model estimate)` : "Region next-election chance (model estimate)"}</p>
            {forecastChart.length > 0 ? (
              <div className="mt-2 h-[210px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={forecastChart} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                    <CartesianGrid stroke="rgba(212,166,86,0.15)" vertical={false} />
                    <XAxis dataKey="party" tick={{ fill: "#8a9188", fontSize: 10 }} stroke="rgba(212,166,86,0.3)" />
                    <YAxis tick={{ fill: "#8a9188", fontSize: 10 }} stroke="rgba(212,166,86,0.3)" unit="%" domain={[0, 100]} />
                    <RTooltip contentStyle={{ background: "#14202e", border: "1px solid rgba(212,166,86,0.4)", fontSize: 11 }} formatter={(v) => [`${v}%`, "chance"]} />
                    <Bar dataKey="pct" fill="rgba(212,166,86,0.5)" radius={[3, 3, 0, 0]} />
                    <Line type="monotone" dataKey="pct" stroke="#e2b96c" strokeWidth={2} dot={{ fill: "#e2b96c", r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-2 text-[12px] text-[var(--cv-ink-soft)]">unknown — no forecast on record for this region</p>
            )}
            <ul className="cv-scroll mt-2 max-h-28 space-y-1 overflow-y-auto pr-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              {regionForecast.flatMap((f, i) => f.drivers.map((d, j) => (
                <li key={`${i}-${j}`}><span className="font-semibold text-[var(--cv-gold-bright)]">{shortLabel(f.party)}:</span> {d}</li>
              )))}
            </ul>
            {regionForecast.length > 0 && (
              <p className="mt-1.5 text-[9.5px] italic text-[var(--cv-grey)]">model estimate, updated {forecast?.meta?.updated ?? "unknown"} — not a prediction guarantee; drivers cite the underlying datasets</p>
            )}
          </div>

          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]"><Users className="h-3.5 w-3.5" aria-hidden /> Person in charge of this {selection ? selection.kind : "area"} — {activeWindow?.label ?? "window"}</p>
            {activePerson ? (
              <div className="mt-2 flex items-start gap-3">
                <PersonAvatar name={activePerson.name} photo={bioPhoto?.url ?? null} size={56} />
                <div className="min-w-0">
                  <button onClick={() => goToPerson(activePerson)} className="text-left text-[14px] font-bold text-[var(--cv-ink)] underline decoration-[var(--cv-gold)]/50 underline-offset-2 hover:text-[var(--cv-gold-bright)]">
                    {activePerson.name}
                  </button>
                  <p className="text-[11.5px] text-[var(--cv-ink-soft)]">
                    <span className="font-semibold" style={{ color: partyColor(activePerson.party) }}>{activePerson.party}</span>
                    {" "}· seat {activePerson.seat}{activePerson.seatLabel !== activePerson.seat ? ` (${activePerson.seatLabel})` : ""} · elected {activePerson.election}
                    {activePerson.votes != null && ` · ${fmtNum(activePerson.votes)} votes`}
                    {activePerson.pct != null && ` · ${activePerson.pct}%`}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--cv-ink-soft)]">
                    Team: {profile?.careerMetrics?.documentedRoles != null ? `${profile.careerMetrics.documentedRoles} documented office roles on record` : "team size not publicly documented (unknown)"}
                    {profile?.careerMetrics?.cumulativeYearsInOffice != null && ` · ${profile.careerMetrics.cumulativeYearsInOffice} cumulative years in office`}
                  </p>
                  {profile && profile.publicTimeline.filter((ev) => ev.date >= activeWindow!.from && ev.date <= activeWindow!.until + "99").length > 0 && (
                    <div className="mt-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]">Events he did in the selected tenure</p>
                      <ul className="cv-scroll mt-1 max-h-24 space-y-1 overflow-y-auto pr-1 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                        {profile.publicTimeline.filter((ev) => ev.date >= activeWindow!.from && ev.date <= activeWindow!.until + "99").map((ev, i) => (
                          <li key={i}><span className="font-mono text-[10px] text-[var(--cv-gold-bright)]">{ev.date}</span> — {ev.event}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[12px] text-[var(--cv-ink-soft)]">
                {selectedDistrict ? "no verified winner on record for this district in the selected tenure — the seat may not have existed under this delimitation" : "select a district / city / town to load the person in charge"}
              </p>
            )}
            {seatRows.length > 1 && (
              <p className="mt-2 text-[11px] text-[var(--cv-ink-soft)]">{seatRows.length} national seat{seatRows.length > 1 ? "s" : ""} cover this district in this window — all winners are listed in the MNA AND MPA section below</p>
            )}
          </div>
        </div>
      </section>

      {/* ============ 5. GROWTH PANELS ============ */}
      <section aria-label="Growth panels">
        <div className="grid gap-4 lg:grid-cols-2">
          {/* population growth */}
          <GrowthPanel title="population growth" icon={Users} spec="it show when we sleect the tenuour, of speecifc date">
            <SpecRow label="population, when he get into the provice or win the election" value={popStart ? `${fmtPop(popStart.value)} (${popStart.year} census)` : "unknown"} />
            <SpecRow label="poplulation when he finishes his tenuor" value={popEnd ? `${fmtPop(popEnd.value)} (${popEnd.year} census)` : untilYear >= 2029 ? "term in progress — end census not yet taken" : "unknown"} />
            <SpecRow label="population growth during his tenour" value={popDelta ?? (popEnd || popStart ? "no second census in window — growth not measurable" : "unknown")} />
            <SpecRow label="which things he did for population control and betterment" value={profile?.publicTimeline.filter((ev) => ev.date >= fromYear + "" && ev.date <= untilYear + "99" && /population|census|family|health|housing/i.test(ev.event)).map((ev) => ev.event).join("; ") || "no verified public record — say he didnt do anything documented"} />
            {censusWin && censusWin.inWindow.length > 0 && (
              <SpecRow label="census taken inside this window" value={censusWin.inWindow.map((s) => `${s.year}: ${fmtPop(s.value)}`).join(" · ")} />
            )}
          </GrowthPanel>

          {/* Education growth */}
          <GrowthPanel title="Education growth" icon={GraduationCap} spec="it show when we slect the tenour">
            <SpecRow label="education and school in that area, when we get the seat" value={selectedDistrict ? `district literacy (2023 census): ${selectedDistrict.literacy2023 ?? "unknown"}%${education?.kp?.schoolsApprox ? " · KP schools approx: " + String(education.kp.schoolsApprox) : ""}` : "unknown"} />
            <SpecRow label="education and school uni and college in that area when he leave" value={selectedDistrict?.literacy2023 != null && untilYear >= 2024 ? `${selectedDistrict.literacy2023}% (2023 census is the latest verified observation)` : "unknown — no end-of-tenure education register on record"} />
            <SpecRow label="growth?" value={selectedDistrict?.population?.growth1998_2023 != null ? "literacy series not measured per tenure on record — only 2023 census literacy available" : "unknown"} />
            <SpecRow label="what he did and what he didnt" value={profile?.publicTimeline.filter((ev) => ev.date >= fromYear + "" && ev.date <= untilYear + "99" && /school|college|universit|education|literac/i.test(ev.event)).map((ev) => ev.event).join("; ") || "no verified education actions on record for this person in this tenure"} />
            <SpecRow label="and how much budget spend on it during his tenuor" value={budgetRows.filter((b) => /educat|school|college/i.test(b.Item)).map((b) => `${b.Item}: Rs ${b["Value (PKR billion)"]}bn (${b["Fiscal year"]}, ${b.Government})`).join(" · ") || "no education-line budget on record in this window — total outlays shown in Economic growth below"} />
          </GrowthPanel>

          {/* Litracy growth */}
          <GrowthPanel title="Litracy growth" icon={ScrollText} spec="same when we slect the specific tenuor it need to show">
            <SpecRow label="litracy rate when he win" value={selectedDistrict?.literacy2023 != null && fromYear <= 2023 ? `${selectedDistrict.literacy2023}% is the 2023 census value; start-of-window literacy: unknown (no per-tenure census literacy on record)` : "unknown"} />
            <SpecRow label="litracy rate when he leave or end" value={selectedDistrict?.literacy2023 != null && untilYear >= 2024 ? `${selectedDistrict.literacy2023}% (2023 census — latest verified)` : "unknown"} />
            <SpecRow label="growth or fall" value="unknown — intercensal literacy for this district is not on record" />
            <SpecRow label="what he did, or not" value="no verified literacy-program record for this person/tenure" />
            <SpecRow label="how much moey spent" value={budgetRows.filter((b) => /educat|literac|school/i.test(b.Item)).map((b) => `${b.Item}: Rs ${b["Value (PKR billion)"]}bn`).join(" · ") || "unknown"} />
            <SpecRow label="ratio, and all details" value={selectedDistrict?.literacy2023 != null ? `2023 literacy ${selectedDistrict.literacy2023}% · 1998-2023 population growth ${selectedDistrict.population?.growth1998_2023 ?? "unknown"}%` : "unknown"} />
          </GrowthPanel>

          {/* un employment */}
          <GrowthPanel title="un employment" icon={Briefcase} spec="unemployment rate when he win, when he leave, ratio or growth or fall">
            <SpecRow label="unemplymenet rate when he win" value={empKP.unPrev ? `${empKP.unPrev.value}% (KP, ${empKP.unPrev.year} — ${empKP.unPrev.source.split("(")[0]})` : "unknown"} />
            <SpecRow label="unemployment when he leave" value={empKP.un ? `${empKP.un.value}% (KP, ${empKP.un.year})` : "unknown"} />
            <SpecRow label="ratio or growth or fall" value={empKP.un && empKP.unPrev ? `${(empKP.un.value - empKP.unPrev.value).toFixed(1)} pp change between LFS rounds (province-level)` : "unknown"} />
            <SpecRow label="what he did and not" value={profile?.publicTimeline.filter((ev) => /job|employ|labour|labor|industr/i.test(ev.event)).map((ev) => ev.event).join("; ") || "no verified jobs record for this person in this tenure"} />
            <SpecRow label="money spent" value={budgetRows.filter((b) => /employ|labour|skill|industr/i.test(b.Item)).map((b) => `${b.Item}: Rs ${b["Value (PKR billion)"]}bn (${b.Government}, ${b["Fiscal year"]})`).join(" · ") || "unknown"} />
            <SpecRow label="jobs oppertunity and all, in deatils" value="district-level jobs data is not on record — province-level LFS rows shown above are the verified observations" />
          </GrowthPanel>

          {/* employment */}
          <GrowthPanel title="employment" icon={Briefcase} spec="employment rate when he win, when he leave, ratio or growth or fall">
            <SpecRow label="emplymenet rate when he win" value={empKP.unPrev ? `derived from unemployment ${empKP.unPrev.value}% (KP, ${empKP.unPrev.year})` : "unknown"} />
            <SpecRow label="employment when he leave" value={empKP.un ? `derived from unemployment ${empKP.un.value}% (KP, ${empKP.un.year})` : "unknown"} />
            <SpecRow label="ratio or growth or fall" value={empKP.un && empKP.unPrev ? `${(empKP.unPrev.value - empKP.un.value).toFixed(1)} pp unemployment change (province-level)` : "unknown"} />
            <SpecRow label="what he did and not" value="no verified employment-program record for this person in this tenure" />
            <SpecRow label="money spent" value={budgetRows.filter((b) => /develop|ADP|annual/i.test(b.Item)).map((b) => `${b.Item}: Rs ${b["Value (PKR billion)"]}bn (${b.Government}, ${b["Fiscal year"]})`).join(" · ") || "unknown"} />
            <SpecRow label="jobs oppertunity and all, in deatils" value="unknown at district level — the LFS does not publish district employment on record" />
          </GrowthPanel>

          {/* health */}
          <GrowthPanel title="health" icon={Stethoscope} spec="hospital in that area, beds, diseases, health score, money spent">
            <SpecRow label="hospital in that area? total medical and health ralted sector," value={facilities.length ? `${facilities.length} verified facilities: ${facilities.slice(0, 6).map((f) => f.name).join(", ")}${facilities.length > 6 ? "..." : ""}` : (selectedDistrict ? "no verified facility register for this district" : "unknown")} />
            <SpecRow label="when he come, how many people reopted and bed counts, and also," value={bedsTotal ? `${fmtNum(bedsTotal)} beds across ${facilities.length} verified facilities${health?.kp?.bedsPer1000 ? ` · KP ${health.kp.bedsPer1000.value} beds per 1,000 (${health.kp.bedsPer1000.year})` : ""}` : "bed counts unknown for this district"} />
            <SpecRow label="desices, and health score of that area," value="unknown — no district disease-burden score on record" />
            <SpecRow label="when he leave how much?" value="unknown — the verified register is a single snapshot, not a tenure series" />
            <SpecRow label="growth or fall?" value="unknown — no intercensal health series on record" />
            <SpecRow label="money spent on that area during his tenour" value={budgetRows.filter((b) => /health|hospital|medical/i.test(b.Item)).map((b) => `${b.Item}: Rs ${b["Value (PKR billion)"]}bn (${b.Government}, ${b["Fiscal year"]})`).join(" · ") || "unknown"} />
            <SpecRow label="what he did and nto?" value={profile?.publicTimeline.filter((ev) => /hospital|health|medical|sehat/i.test(ev.event)).map((ev) => ev.event).join("; ") || "no verified health actions on record for this person in this tenure"} />
          </GrowthPanel>
        </div>
      </section>

      {/* ============ 6. ECONOMIC GROWTH ============ */}
      <section className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="Economic growth">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">Economic growth & budget use</h2>
          <p className="cv-spec-quote text-[11px] italic">Economic grwth, and all inforation % and growth with chart and all, and budegt use and why this area is good for what good for and what we do there so people will like us?</p>
        </div>
        <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]">Budget allocations in window {activeWindow?.label ?? ""} (PKR billion, announced)</p>
            {budgetChart.length > 0 ? (
              <div className="mt-2 h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetChart} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                    <CartesianGrid stroke="rgba(212,166,86,0.15)" vertical={false} />
                    <XAxis dataKey="gov" tick={{ fill: "#8a9188", fontSize: 10 }} stroke="rgba(212,166,86,0.3)" />
                    <YAxis tick={{ fill: "#8a9188", fontSize: 10 }} stroke="rgba(212,166,86,0.3)" />
                    <RTooltip contentStyle={{ background: "#14202e", border: "1px solid rgba(212,166,86,0.4)", fontSize: 11 }} formatter={(v) => [`Rs ${v}bn`, "announced"]} />
                    <Bar dataKey="value" fill="rgba(78,156,111,0.75)" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-2 text-[12px] text-[var(--cv-ink-soft)]">no budget rows on record for this window</p>
            )}
            <ul className="cv-scroll mt-2 max-h-28 space-y-1 overflow-y-auto pr-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              {budgetRows.map((b, i) => (
                <li key={i}>{b.Government} · {b["Fiscal year"]} · {b.Item}: <span className="font-mono text-[var(--cv-gold-bright)]">Rs {b["Value (PKR billion)"]}bn</span> <span className="text-[var(--cv-grey)]">({b.Source}, pub {b["Pub. date"]}, {b.Confidence})</span></li>
              ))}
            </ul>
            <p className="mt-1.5 text-[9.5px] italic text-[var(--cv-grey)]">allocations/announcements only — audited expenditure is not on record; the source file flags known conflicts (e.g. AJK FY2025-26 figures)</p>
          </div>
          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]">Why this area is good for what</p>
            {selectedDistrict ? (
              <>
                <ul className="mt-2 space-y-1.5 text-[11.5px] leading-snug text-[var(--cv-ink)]">
                  <li><span className="font-semibold text-[var(--cv-gold-bright)]">Division:</span> {selectedDistrict.division ?? "unknown"} · HQ {selectedDistrict.hq ?? "unknown"}</li>
                  <li><span className="font-semibold text-[var(--cv-gold-bright)]">Tehsils:</span> {selectedDistrict.tehsils?.length ? selectedDistrict.tehsils.join(", ") : "unknown"}</li>
                  {selectedDistrict.notes && <li><span className="font-semibold text-[var(--cv-gold-bright)]">Notes:</span> {selectedDistrict.notes}</li>}
                  {selectedDistrict.problems?.length ? (
                    <li>
                      <span className="font-semibold text-[var(--cv-gold-bright)]">What we do there so people will like us (verified problems):</span>
                      <ul className="mt-1 list-disc pl-4 text-[var(--cv-ink-soft)]">
                        {selectedDistrict.problems.slice(0, 5).map((p) => <li key={p.id}>{p.title}</li>)}
                      </ul>
                    </li>
                  ) : null}
                </ul>
                <p className="mt-2 text-[9.5px] italic text-[var(--cv-grey)]">from the platform district dossier — sources: {selectedDistrict.sources?.slice(0, 2).map((s) => s.src).join("; ") ?? "platform register"}</p>
              </>
            ) : (
              <p className="mt-2 text-[12px] text-[var(--cv-ink-soft)]">select a district to load its verified strengths and problems</p>
            )}
          </div>
        </div>
      </section>

      {/* ============ 7. PICTURE OF THAT PERSON + BIO GRAPHY ============ */}
      <section ref={bioRef} className="scroll-mt-20 rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="Picture of that person and bio graphy">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">Picture of that person — Bio graphy</h2>
          <p className="cv-spec-quote text-[11px] italic">Bio graphy, who is he, how he win election, which party he belong? how he get into that party? public rumors? police cases? how much money he have? how much people like him (with bars and chart) and how much people dislike him? what he did right his in tenuor and what he didnt, how much money he spend out of what? and how much development in his tenuor happend?</p>
        </div>
        <div className="mt-3 grid gap-4 md:grid-cols-[200px_minmax(0,1fr)]">
          <div className="flex flex-col items-center gap-2">
            {bioPhoto ? (
              <>
                <img src={bioPhoto.url} alt={`Portrait of ${activePerson?.name ?? "political figure"} (verified public-source lead image)`} className="h-[200px] w-[200px] rounded-[10px] border border-[var(--cv-line)] object-cover" />
                <p className="text-center text-[9px] leading-snug text-[var(--cv-grey)]">photo: {bioPhoto.source} · retrieved {bioPhoto.retrieved} · {bioPhoto.origin} · {bioPhoto.license.slice(0, 60)}{bioPhoto.license.length > 60 ? "..." : ""}</p>
              </>
            ) : (
              <PersonAvatar name={activePerson?.name ?? "?"} photo={null} size={200} />
            )}
            {activePerson && (
              <p className="text-center text-[11px] text-[var(--cv-ink-soft)]">
                <span className="font-semibold text-[var(--cv-ink)]">{activePerson.name}</span>
                <br />{activePerson.party} · {activePerson.seat}
              </p>
            )}
          </div>
          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-4">
            {bioRows ?? (
              <p className="text-[12px] text-[var(--cv-ink-soft)]">select a district and a tenure window, then the person in charge (or any MNA/MPA name below) fills this section with their picture and verified details</p>
            )}
          </div>
        </div>
      </section>

      {/* ============ 8. MNA AND MPA ============ */}
      <section className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="MNA AND MPA">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">MNA AND MPA</h2>
          <p className="cv-spec-quote text-[11px] italic">you need to tell here, in that area how many mna htey have and how many mpa they have? their name their social media account, and their persosnlity and which party they belong, how muhc % chgances people will elect them? and why? each person have his own deitaled so we can read them, as above, and their everything like budget use, car used, good things theur development of that party event attend? people like dislike? alligations and all, in detaoil when clikc on that name, the below section need to fill with their info pic and all details as above ok?</p>
        </div>
        {selectedDistrict ? (
          <>
            <div className="mt-3 flex flex-wrap gap-3 text-[12px]">
              <span className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-1.5">
                <span className="font-mono font-bold text-[var(--cv-gold-bright)]">{seatRows.length}</span> national seat{seatRows.length !== 1 ? "s" : ""} ({selectedDistrict.region === "KP" ? "MNA / NA" : selectedDistrict.region === "AJK" ? "LA" : "GBLA"}) in {activeWindow?.label}
              </span>
              {selectedDistrict.region === "KP" && provincialRows.length > 0 && (
                <span className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-1.5">
                  <span className="font-mono font-bold text-[var(--cv-gold-bright)]">{provincialRows.length}</span> MPA / PK seats (2024)
                </span>
              )}
              <span className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-1.5 text-[var(--cv-ink-soft)]">
                historical winners verified from Wikipedia constituency pages · 2024/2026 winners from the platform ECP-derived register
              </span>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {seatRows.map((r) => (
                <RepCard key={`${r.constituency}-${r.election}`} row={r} forecast={regionForecast} photoUrl={photos?.photos[personKey(r.winner.name)]?.url ?? null} onClick={() => goToPerson({ name: r.winner.name, party: r.winner.party, seat: r.constituency, seatLabel: r.historicalName ?? r.constituency, scope: selectedDistrict.region === "KP" ? "NA" : selectedDistrict.region === "AJK" ? "LA" : "GBLA", election: r.election, votes: r.votes, pct: r.pct, source: r.source })} />
              ))}
              {provincialRows.map((r) => (
                <RepCard key={`${r.constituency}-${r.election}`} row={r} forecast={regionForecast} photoUrl={photos?.photos[personKey(r.winner.name)]?.url ?? null} onClick={() => goToPerson({ name: r.winner.name, party: r.winner.party, seat: r.constituency, seatLabel: r.constituency, scope: "PK", election: r.election, votes: r.votes, pct: r.pct, source: r.source })} />
              ))}
              {seatRows.length === 0 && provincialRows.length === 0 && (
                <p className="text-[12px] text-[var(--cv-ink-soft)]">
                  no verified seat winners on record for {selectedDistrict.name} in the {activeWindow?.label} window — {activeWindow && WINDOW_ELECTION[activeWinKey]?.[selectedDistrict.region] == null ? "this region had no elected assembly of its own in this window (GB was federally administered until 2009)" : "the delimitation of that era does not match this district on record"}
                </p>
              )}
            </div>
            {/* PDF: "in detaoil when clikc on that name, the below section need to
                fill with their info pic and all details as above ok?" */}
            <div ref={repDetailRef} className="mt-4 scroll-mt-24 rounded-[10px] border border-[var(--cv-gold)]/40 bg-[var(--cv-navy-2)] p-4">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold)]">When you click a name above, this section fills with their info, picture and all details — as above</p>
              {activePerson ? (
                <div className="mt-3 grid gap-4 md:grid-cols-[170px_minmax(0,1fr)]">
                  <div className="flex flex-col items-center gap-2">
                    {bioPhoto ? (
                      <img src={bioPhoto.url} alt={`Portrait of ${activePerson.name} (verified public-source lead image)`} className="h-[170px] w-[170px] rounded-[10px] border border-[var(--cv-line)] object-cover" />
                    ) : (
                      <PersonAvatar name={activePerson.name} photo={null} size={170} />
                    )}
                    <p className="text-center text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                      <span className="font-semibold text-[var(--cv-ink)]">{activePerson.name}</span>
                      <br />{activePerson.party} · {activePerson.seat} · {activePerson.election}
                    </p>
                  </div>
                  {bioRows}
                </div>
              ) : (
                <p className="mt-2 text-[12px] text-[var(--cv-ink-soft)]">no name selected yet — click any MNA / MPA / LA / GBLA member above</p>
              )}
            </div>
          </>
        ) : (
          <p className="mt-3 text-[12px] text-[var(--cv-ink-soft)]">select a district / city / town — then its MNA and MPA (or LA / GBLA members) appear here for the selected tenure</p>
        )}
      </section>

      {/* ============ 8b. PRIME MINISTERS OF PAKISTAN (1973-2026) — full research register ============ */}
      <PrimeMinistersModule />

      {/* ============ 9. INTELLIGENCE REPORT AREA ============ */}
      <section className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="Intelligence report">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">Intelligence report area</h2>
          <p className="cv-spec-quote text-[11px] italic">THIS area is for Intelligecnce report like, graph illustation charts, and more a monitering page of each perosn activity in policits, and evrething they have dont,</p>
        </div>
        <div className="mt-3 grid gap-4 lg:grid-cols-3">
          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]"><Radar className="h-3.5 w-3.5" aria-hidden /> Census population (district)</p>
            {censusSeries(selectedDistrict?.population).length > 1 ? (
              <div className="mt-2 h-[170px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={censusSeries(selectedDistrict?.population)} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
                    <CartesianGrid stroke="rgba(212,166,86,0.15)" vertical={false} />
                    <XAxis dataKey="year" tick={{ fill: "#8a9188", fontSize: 10 }} stroke="rgba(212,166,86,0.3)" />
                    <YAxis tick={{ fill: "#8a9188", fontSize: 10 }} stroke="rgba(212,166,86,0.3)" tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                    <RTooltip contentStyle={{ background: "#14202e", border: "1px solid rgba(212,166,86,0.4)", fontSize: 11 }} formatter={(v) => [fmtPop(Number(v)), "population"]} />
                    <Line type="monotone" dataKey="value" stroke="#e2b96c" strokeWidth={2} dot={{ fill: "#e2b96c", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-2 text-[12px] text-[var(--cv-ink-soft)]">no census series on record for this district</p>
            )}
          </div>
          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]"><Heart className="h-3.5 w-3.5" aria-hidden /> Public sentiment surveys (region level)</p>
            <div className="mt-2 space-y-2">
              {(sentiment?.surveys ?? []).map((s) => (
                <div key={s.id} className="rounded-[8px] border border-[var(--cv-line)] px-3 py-2">
                  <p className="text-[11.5px] font-semibold text-[var(--cv-ink)]">{s.org} — {s.title}</p>
                  <p className="text-[10px] text-[var(--cv-grey)]">{s.date} · n={fmtNum(s.sampleSize)} · {s.coverage.slice(0, 90)}</p>
                  {s.scores && (
                    <div className="mt-1.5 space-y-1">
                      {Object.entries(s.scores).filter(([, v]) => v != null).slice(0, 5).map(([k, v]) => (
                        <div key={k} className="flex items-center gap-2">
                          <span className="w-28 shrink-0 truncate text-[10px] text-[var(--cv-ink-soft)]">{k}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--cv-navy)]">
                            <div className="h-full rounded-full bg-[var(--cv-gold)]" style={{ width: `${Math.min(100, v ?? 0)}%` }} />
                          </div>
                          <span className="w-9 text-right font-mono text-[10px] text-[var(--cv-gold-bright)]">{v}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {(sentiment?.surveys?.length ?? 0) === 0 && <p className="text-[12px] text-[var(--cv-ink-soft)]">no survey on record</p>}
            </div>
          </div>
          <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]"><Calendar className="h-3.5 w-3.5" aria-hidden /> Monitoring: person activity in politics</p>
            {activePerson ? (
              <ul className="cv-scroll mt-2 max-h-[210px] space-y-1.5 overflow-y-auto pr-1 text-[11px] leading-snug">
                {(naHistory?.rows ?? []).filter((r) => personKey(r.winner.name) === personKey(activePerson.name)).concat(
                  (ajkHistory?.rows ?? []).filter((r) => personKey(r.winner.name) === personKey(activePerson.name)),
                  (gblaHistory?.rows ?? []).filter((r) => personKey(r.winner.name) === personKey(activePerson.name))
                ).map((r, i) => (
                  <li key={`seat-${i}`}><span className="font-mono text-[10px] text-[var(--cv-gold-bright)]">{r.election}</span> — won {r.constituency} as <span style={{ color: partyColor(r.winner.party) }}>{r.winner.party}</span></li>
                ))}
                {profile?.publicTimeline.map((ev, i) => (
                  <li key={`ev-${i}`}><span className="font-mono text-[10px] text-[var(--cv-gold-bright)]">{ev.date}</span> — {ev.event}</li>
                ))}
                {profile?.roles.map((r, i) => (
                  <li key={`role-${i}`}><span className="font-mono text-[10px] text-[var(--cv-gold-bright)]">{r.from ?? "?"}</span> — {r.role} (→ {r.to ?? "open"})</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[12px] text-[var(--cv-ink-soft)]">select a person (person in charge above, or any MNA/MPA name) to monitor their documented activity</p>
            )}
          </div>
        </div>
        <p className="mt-3 text-[10px] italic text-[var(--cv-grey)]">
          Data honesty: every number above carries its source in the underlying platform files (census 1981/1998/2017/2023 · PBS LFS · budget documents · verified facility register · Wikipedia constituency results with per-row URLs · Wikidata tenure SPARQL). Missing facts render "unknown" — never invented. Forecast numbers are model estimates. No blue/indigo, no emoji — by platform rule.
        </p>
      </section>
    </div>
  );
}

/* ============================== sub-components ============================== */

function PersonAvatar({ name, photo, size = 40 }: { name: string; photo?: string | null; size?: number }) {
  const initials = String(name ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  if (photo) {
    return (
      <img src={photo} alt={`Portrait of ${name}`} style={{ width: size, height: size }}
        className="shrink-0 rounded-full border-2 border-[var(--cv-gold)]/50 object-cover" />
    );
  }
  return (
    <div aria-label={`Monogram of ${name}`} style={{ width: size, height: size, fontSize: size * 0.34 }}
      className="flex shrink-0 items-center justify-center rounded-full border-2 border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] font-mono font-bold text-[var(--cv-gold-bright)]">
      {initials || "?"}
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-[var(--cv-line)]/60 pb-1.5 last:border-0">
      <span className="text-[10.5px] italic leading-snug text-[var(--cv-ink-soft)]">{label}</span>
      <span className={`text-[12px] leading-snug ${value.startsWith("unknown") || value.startsWith("no verified") || value.startsWith("term in progress") || value.startsWith("no ") ? "text-[var(--cv-grey)]" : "text-[var(--cv-ink)]"}`}>{value}</span>
    </div>
  );
}

function GrowthPanel({ title, icon: Icon, spec, children }: { title: string; icon: typeof Radar; spec: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4">
      <h3 className="flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold-bright)]">
        <Icon className="h-4 w-4" aria-hidden /> {title}
      </h3>
      <p className="cv-spec-quote mt-0.5 text-[10.5px] italic">{spec}</p>
      <div className="mt-2.5 space-y-2">{children}</div>
    </div>
  );
}

function RepCard({ row, forecast, photoUrl, onClick }: { row: NaHistoryRow; forecast: ForecastParty[]; photoUrl: string | null; onClick: () => void }) {
  const fp = forecast.find((f) => partyCode(f.party) === partyCode(row.winner.party) || f.party === row.winner.party);
  return (
    <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] p-3">
      <div className="flex items-start gap-2.5">
        <PersonAvatar name={row.winner.name} photo={photoUrl} size={40} />
        <div className="min-w-0 flex-1">
          <button onClick={onClick} className="text-left text-[12.5px] font-bold text-[var(--cv-ink)] underline decoration-[var(--cv-gold)]/50 underline-offset-2 hover:text-[var(--cv-gold-bright)]">
            {row.winner.name}
          </button>
          <p className="text-[11px]" style={{ color: partyColor(row.winner.party) }}>{row.winner.party}</p>
        </div>
        <span className="rounded bg-[var(--cv-gold)]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--cv-gold-bright)]">{row.election}</span>
      </div>
      <p className="mt-1.5 text-[10.5px] text-[var(--cv-ink-soft)]">
        seat <span className="font-mono text-[var(--cv-ink)]">{row.constituency}</span>
        {row.historicalName && row.historicalName !== row.constituency && <> (then {row.historicalName})</>}
        {row.votes != null && <> · {fmtNum(row.votes)} votes</>}
        {row.pct != null && <> · {row.pct}%</>}
      </p>
      {fp && (
        <p className="mt-1 text-[10.5px] text-[var(--cv-ink-soft)]">
          electability (model): <span className="font-mono font-bold text-[var(--cv-gold-bright)]">{Math.round(fp.probability * 100)}%</span> — {fp.drivers[0]?.slice(0, 110)}{fp.drivers[0]?.length > 110 ? "..." : ""}
        </p>
      )}
      {row.runnerUp && (
        <p className="mt-1 text-[10.5px] text-[var(--cv-grey)]">runner-up: {row.runnerUp.name} ({row.runnerUp.party}){row.runnerUp.votes ? ` · ${fmtNum(row.runnerUp.votes)} votes` : ""}</p>
      )}
      <p className="mt-1 text-[9.5px] text-[var(--cv-grey)]">social media: not on record — no verified account registry (the platform does not scrape personal accounts)</p>
      <p className="mt-1 text-[9.5px] text-[var(--cv-grey)]">
        {row.source ? <a href={row.source} target="_blank" rel="noreferrer" className="underline hover:text-[var(--cv-gold-bright)]">source</a> : "platform register"} · confidence {row.confidence}{row.note ? ` · ${row.note.slice(0, 90)}` : ""}
      </p>
    </div>
  );
}

function LikeBars({ surveys, region }: { surveys: SurveyRow[]; region: string | null }) {
  const relevant = surveys.filter((s) => !region || s.coverage.toUpperCase().includes(region) || s.coverage.toLowerCase().includes("pakistan"));
  if (relevant.length === 0) {
    return <SpecRow label="how much people like him (with bars and chart) and how much people dislike him?" value="unknown — no person-level approval survey on record" />;
  }
  return (
    <div>
      <span className="text-[10.5px] italic leading-snug text-[var(--cv-ink-soft)]">how much people like him (with bars and chart) and how much people dislike him?</span>
      <p className="mt-0.5 text-[10px] text-[var(--cv-grey)]">nearest verified survey is region-level, not person-level — shown as context, honestly labelled</p>
      <div className="mt-1.5 space-y-1.5">
        {relevant.slice(0, 2).map((s) =>
          Object.entries(s.scores ?? {}).filter(([, v]) => v != null).slice(0, 4).map(([k, v]) => (
            <div key={`${s.id}-${k}`} className="flex items-center gap-2">
              <span className="w-40 shrink-0 truncate text-[10px] text-[var(--cv-ink-soft)]">{s.org}: {k}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--cv-navy)]">
                <div className="h-full rounded-full bg-[var(--cv-verified)]" style={{ width: `${Math.min(100, v ?? 0)}%` }} />
              </div>
              <span className="w-10 text-right font-mono text-[10.5px] text-[var(--cv-gold-bright)]">{v}%</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
// civitas patch marker 1797677090
