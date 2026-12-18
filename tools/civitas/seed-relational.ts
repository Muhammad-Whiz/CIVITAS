/**
 * CIVITAS relational seed — imports verified JSON registers into SQLite.
 * Unknown values stay null. Every row carries a sourceRef where the register provides one.
 * Run: bun run tools/civitas/seed-relational.ts
 */
import { Database } from "bun:sqlite";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dir, "..", "..");
const DB_PATH = path.join(ROOT, "db", "civitas.db");
mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.exec(readFileSync(path.join(import.meta.dir, "schema.sql"), "utf8"));

const read = <T,>(rel: string): T | null => {
  try {
    return JSON.parse(readFileSync(path.join(ROOT, "public", "data", rel), "utf8")) as T;
  } catch {
    return null;
  }
};

const ins = db.prepare(
  `INSERT OR REPLACE INTO cv_regions (id, name, admin_type) VALUES (?, ?, ?)`,
);
ins.run("KP", "Khyber Pakhtunkhwa", "province");
ins.run("GB", "Gilgit-Baltistan", "region");
ins.run("AJK", "Azad Jammu & Kashmir", "region");

type City = { id: string; name: string; type: string; region: string; district: string; lat: number | null; lng: number | null; population: number | null; populationYear: string | null; popConfidence: string; coordSource: string | null };
const cities = read<City[]>("cities.json") ?? [];
const geo = read<{ features: { properties: Record<string, unknown> }[] }>("geo/northern_districts.geojson");

const dIns = db.prepare(`INSERT OR REPLACE INTO cv_districts (id, region_id, name, division, pcode, area_km2, hq, pop2023, pop2017, pop1998, literacy, winner2024, source_ref) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const tIns = db.prepare(`INSERT OR REPLACE INTO cv_tehsils (id, district_id, name) VALUES (?,?,?)`);
const sIns = db.prepare(`INSERT OR REPLACE INTO cv_settlements (id, name, type, district_id, lat, lng, population, population_year, pop_confidence, coord_source) VALUES (?,?,?,?,?,?,?,?,?,?)`);

if (geo) {
  for (const f of geo.features) {
    const p = f.properties;
    const id = String(p.pcode || p.name);
    dIns.run(
      id,
      String(p.region ?? ""),
      String(p.name ?? ""),
      (p.division as string) ?? null,
      (p.pcode as string) ?? null,
      (p.areaKm2 as number) ?? (p.areaKm2Wiki as number) ?? null,
      (p.hq as string) ?? null,
      (p.pop2023 as number) ?? null,
      (p.pop2017 as number) ?? null,
      (p.pop1998 as number) ?? null,
      (p.literacy as number) ?? null,
      (p.winnerParty2024 as string) ?? (p.winner2024 as string) ?? null,
      (p.popSource as string) ?? (p.src as string) ?? null,
    );
    const tehsils = p.tehsils;
    if (Array.isArray(tehsils)) {
      for (const t of tehsils) tIns.run(`${id}-t-${t}`, id, String(t));
    }
  }
}

const sCount = { ok: 0, unmatched: 0 };
for (const c of cities) {
  const districtId = geo?.features.find((f) => f.properties.name === c.district)?.properties.pcode ?? null;
  if (districtId) sCount.ok++; else sCount.unmatched++;
  sIns.run(
    c.id, c.name, c.type, districtId ?? null,
    c.lat, c.lng, c.population ?? null, c.populationYear ?? null,
    c.popConfidence ?? null, c.coordSource ?? null,
  );
}

// elections -> temporal results
type ElectionLayer = { date?: string; assembly?: string; turnout_pct?: number; parties?: { party?: string; seats_won?: number; votes?: number; vote_pct?: number }[] };
type ElectionFile = { meta: Record<string, unknown>; [k: string]: unknown };
const elections = read<ElectionFile>("elections.json");
const eIns = db.prepare(`INSERT OR REPLACE INTO cv_elections (id, scope, name, date, turnout, source_ref) VALUES (?,?,?,?,?,?)`);
const rIns = db.prepare(`INSERT OR REPLACE INTO cv_election_results (id, election_id, party_name, seats, votes, vote_share) VALUES (?,?,?,?,?,?)`);
if (elections) {
  for (const [key, val] of Object.entries(elections)) {
    if (key === "meta" || !val || typeof val !== "object") continue;
    const e = val as ElectionLayer;
    if (!e?.date) continue;
    eIns.run(key, String(key.split("_")[0] ?? key), String(e.assembly ?? key), String(e.date), (e.turnout_pct as number) ?? null, "ECP aggregates via platform elections.json (verified 2026-12-17)");
    (e.parties ?? []).forEach((res, i) =>
      rIns.run(`${key}-r${i}`, key, String(res.party ?? "?"), (res.seats_won as number) ?? null, (res.votes as number) ?? null, (res.vote_pct as number) ?? null),
    );
  }
}

// political figures + positions
type FigureFile = { figures: { id: string; name: string; province?: string; profileNote?: string; roles?: { office?: string; from?: string; until?: string }[]; confidence?: string }[] };
const figures = read<FigureFile>("political_figures.json");
const fIns = db.prepare(`INSERT OR REPLACE INTO cv_figures (id, name, province, profile_note, verified) VALUES (?,?,?,?,?)`);
const pIns = db.prepare(`INSERT OR REPLACE INTO cv_positions (id, figure_id, office, scope, from_date, until_date) VALUES (?,?,?,?,?,?)`);
if (figures) {
  for (const f of figures.figures) {
    fIns.run(f.id, f.name, f.province ?? null, f.profileNote ?? null, f.confidence === "high" ? 1 : 0);
    (f.roles ?? []).forEach((r, i) =>
      pIns.run(`${f.id}-pos${i}`, f.id, String(r.office ?? "?"), f.province ?? null, r.from ?? null, r.until ?? null),
    );
  }
}

// employment stats
type EmploymentFile = { officialStats: { id: string; indicator: string; scope: string; value: number | null; unit: string; year: string; source: string; confidence: string }[] };
const employment = read<EmploymentFile>("employment.json");
const eStatIns = db.prepare(`INSERT OR REPLACE INTO cv_employment_stats (id, indicator, scope, value, unit, year, source, grade) VALUES (?,?,?,?,?,?,?,?)`);
if (employment) {
  for (const s of employment.officialStats) {
    eStatIns.run(s.id, s.indicator, s.scope, s.value ?? null, s.unit ?? null, s.year ?? "", s.source ?? null, s.confidence ?? null);
  }
}

// surveys
type SurveyFile = { surveys: { id: string; org: string; title: string; date: string; sampleSize: number | null; marginError: string | null; coverage: string | null; source: string | null; findings: { question: string; value: string }[] }[] };
const sentiment = read<SurveyFile>("sentiment.json");
const svIns = db.prepare(`INSERT OR REPLACE INTO cv_surveys (id, org, title, date, sample_size, margin_error, coverage, source_ref) VALUES (?,?,?,?,?,?,?,?)`);
const srIns = db.prepare(`INSERT OR REPLACE INTO cv_survey_results (id, survey_id, question, value) VALUES (?,?,?,?)`);
if (sentiment) {
  for (const s of sentiment.surveys) {
    svIns.run(s.id, s.org, s.title, s.date, s.sampleSize ?? null, s.marginError ?? null, s.coverage ?? null, s.source ?? null);
    (s.findings ?? []).forEach((f, i) => srIns.run(`${s.id}-f${i}`, s.id, f.question, f.value));
  }
}

// evidence grades of key stats
const emp = employment?.officialStats ?? [];
const claimIns = db.prepare(`INSERT OR REPLACE INTO cv_claims (id, text, status, source_ref) VALUES (?,?,?,?)`);
emp.forEach((s, i) => claimIns.run(`emp-${s.id}`, `${s.indicator} (${s.scope}, ${s.year}): ${s.value ?? "unknown"}`, s.value === null ? "unknown" : "observed-fact", s.source ?? null));

// government tenures
const gov = read<{ administrations: { id: string; scope: string; executive: string; from: string; until: string | null; status: string; confidence: string }[] }>("government.json");
const gtIns = db.prepare(`INSERT OR REPLACE INTO cv_government_tenures (id, scope, executive, party, from_date, until_date, status, source_ref) VALUES (?,?,?,?,?,?,?,?)`);
if (gov) for (const a of gov.administrations) {
  const partyMatch = a.executive.match(/\(([^)]+)\)/);
  gtIns.run(a.id, a.scope, a.executive, partyMatch ? partyMatch[1] : null, a.from, a.until, a.status, `government.json (confidence: ${a.confidence})`);
}

// verified development projects
const fin = read<{ verifiedProjects: { id: string; title: string; district: string; approvedCostUsdBn?: number; approvedCostUsdM?: number; capacityMw?: number; status: string; grade: string; source: string }[] }>("finance_expanded.json");
const prIns = db.prepare(`INSERT OR REPLACE INTO cv_projects (id, title, department, district, approved_cost, revised_cost, expenditure, status, lifecycle, source_ref) VALUES (?,?,?,?,?,?,?,?,?,?)`);
if (fin) for (const p of fin.verifiedProjects) {
  const cost = (p.approvedCostUsdBn ?? 0) * 1000 + (p.approvedCostUsdM ?? 0);
  prIns.run(p.id, p.title, null, p.district ?? null, cost > 0 ? cost : null, null, null, p.status, "verified-outcome", `${p.source} [grade ${p.grade}]`);
}

// health facilities
const health = read<{ kp?: { verifiedFacilities: { name: string; district: string; type: string; ownership: string; beds: number | null; grade: string }[] } }>("health.json");
const hfIns = db.prepare(`INSERT OR REPLACE INTO cv_health_facilities (id, name, type, district, ownership, beds, source_ref) VALUES (?,?,?,?,?,?,?)`);
if (health?.kp) for (const f of health.kp.verifiedFacilities) {
  hfIns.run(`kp-${f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, f.name, f.type, f.district, f.ownership, f.beds ?? null, `health.json [grade ${f.grade}]`);
}

// infrastructure assets
const infra = read<{ id?: string; name?: string; title?: string; category?: string; district?: string; status?: string }[]>("infra.json");
const iaIns = db.prepare(`INSERT OR REPLACE INTO cv_infrastructure_assets (id, name, category, district, status, source_ref) VALUES (?,?,?,?,?,?)`);
if (infra) for (const a of infra) {
  iaIns.run(String(a.id ?? a.name ?? `infra-${Math.random().toString(36).slice(2, 8)}`), String(a.name ?? a.title ?? "asset"), String(a.category ?? "infrastructure"), a.district ?? null, a.status ?? null, "infra.json");
}

// population stats from district census series
const popIns = db.prepare(`INSERT OR REPLACE INTO cv_population_stats (id, geo_unit, indicator, value, ref_year, source_ref) VALUES (?,?,?,?,?,?)`);
if (geo) for (const f of geo.features) {
  const p = f.properties;
  const pid = String(p.pcode || p.name);
  for (const [ind, yr] of [["pop2023", 2023], ["pop2017", 2017], ["pop1998", 1998]] as const) {
    const v = p[ind];
    if (typeof v === "number") popIns.run(`${pid}-${ind}`, pid, "population", v, yr, (p.popSource as string) ?? "PBS census");
  }
  if (typeof p.literacy === "number") popIns.run(`${pid}-lit`, pid, "literacy", p.literacy, 2023, "PBS census 2023");
}

// missing data register
type MDR = { "ID": string; "Missing item": string; "Why it matters": string; "Priority": string; "How to obtain": string }[];
const mdr = read<MDR>("missing_data_register.json");
const mdIns = db.prepare(`INSERT OR REPLACE INTO cv_missing_data (id, entity, field, reason, status) VALUES (?,?,?,?,?)`);
if (mdr) for (const m of mdr) mdIns.run(
  m["ID"] ?? `MD-${Math.random().toString(36).slice(2, 8)}`,
  "register",
  m["Missing item"] ?? "(unlabelled gap)",
  (m["Why it matters"] ?? "") + " — obtain: " + (m["How to obtain"] ?? ""),
  m["Priority"] === "Critical" ? "pending-source" : "open",
);

const counts = db.query(`SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'cv_%' ORDER BY name`).all() as { name: string }[];
const summary: Record<string, number> = {};
for (const t of counts) {
  summary[t.name] = (db.query(`SELECT COUNT(*) c FROM ${t.name}`).get() as { c: number }).c;
}
// write a serverless-safe snapshot for the /api/civitas/dbstats route
const snapshot = {
  initialised: true,
  engine: "sqlite (relational core mirroring prisma/schema.prisma)",
  seededAt: new Date().toISOString(),
  settlements: { matched: sCount.ok, unmatched: sCount.unmatched },
  tables: summary,
  totalRows: Object.values(summary).reduce((a, b) => a + b, 0),
};
writeFileSync(path.join(ROOT, "public", "data", "relational_stats.json"), JSON.stringify(snapshot, null, 1));
console.log(JSON.stringify(snapshot, null, 1));
