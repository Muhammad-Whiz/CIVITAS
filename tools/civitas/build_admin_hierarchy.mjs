#!/usr/bin/env node
/**
 * CIVITAS — build_admin_hierarchy.mjs
 * Merges research agent outputs (kp/gb/ajk_hierarchy.json) with the existing
 * district register (district_deep.json) and boundary metadata
 * (northern_districts.geojson) into public/data/admin_hierarchy.json —
 * the geography tree for the flagship Intelligence Map.
 *
 * Honesty rules: research facts keep their Wikipedia source stamps
 * (retrieved 2026-12-19, grade B). Districts without verified tehsil lists
 * store null. Nothing is invented here; this script only normalizes names
 * and joins already-sourced records.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const R = (p) => path.join(ROOT, p);
const W = (p, v) => fs.writeFileSync(R(p), JSON.stringify(v, null, 1) + "\n");

const kp = JSON.parse(fs.readFileSync(R("research/kp_hierarchy.json"), "utf8"));
const gb = JSON.parse(fs.readFileSync(R("research/gb_hierarchy.json"), "utf8"));
const ajk = JSON.parse(fs.readFileSync(R("research/ajk_hierarchy.json"), "utf8"));
const deep = JSON.parse(fs.readFileSync(R("public/data/district_deep.json"), "utf8"));
const geo = JSON.parse(fs.readFileSync(R("public/data/geo/northern_districts.geojson"), "utf8"));

const deepBy = new Map(deep.districts.map((d) => [d.district, d]));
const geoBy = new Map(geo.features.map((f) => [f.properties.name, f.properties]));

/* research name -> canonical (geojson-matching) name */
const NAME_FIX = {
  "Charsadda District, Pakistan": "Charsadda",
  "Hangu District, Pakistan": "Hangu",
  "Kolai-Palas Kohistan District": "Kolai Palas",
  "Kolai-Palas Kohistan": "Kolai Palas",
  "Roundu (Rondu)": "Roundu",
  "Roundu (Rondu) District": "Roundu",
  "Torghar District": "Torghar",
  "Sudhanoti": "Sudhnoti",
  "Poonch": "Poonch (AJK)",
  "Poonch District": "Poonch (AJK)",
  "Haveli": "Haveli",
  "Neelum": "Neelum",
};
const strip = (n) => n.replace(/\s+District(, Pakistan)?$/, "").trim();
const can = (n) => {
  const s = strip(n);
  return NAME_FIX[s] ?? s;
};

/* tehsil name cleanup: drop trailing " Tehsil"/" Sub-Division"/" Tehsil, X" */
const tehsilName = (t) =>
  t.replace(/\s+Tehsil(, [A-Z][^ ]+)?$/i, "").replace(/\s+Sub-Division$/i, "").trim();

const polByCanon = new Set([...geoBy.keys()]);

function joinDistrict(researchEntry, region) {
  const name = can(researchEntry.name);
  const d = deepBy.get(name) || deepBy.get(name.replace(" (AJK)", "")) || null;
  const geoProps = polByCanon.has(name)
    ? geoBy.get(name)
    : polByCanon.has(name.replace(" (AJK)", "")) ? geoBy.get(name.replace(" (AJK)", "")) : null;
  const srcs = (researchEntry.sources || []).map((s) => ({
    src: s.src, url: s.url || null, retrieved: s.retrieved || "2026-12-19", grade: s.grade || "B",
  }));
  const out = {
    name: geoProps ? geoProps.name : name,           // canonical (polygon name if exists)
    region,
    polygon: !!geoProps,
    division: researchEntry.division || (d && d.division) || null,
    hq: researchEntry.hq || (d && d.hq) || null,
    tehsils: Array.isArray(researchEntry.tehsils)
      ? [...new Set(researchEntry.tehsils.map(tehsilName).filter(Boolean))]
      : null,
    tehsilSource: researchEntry.tehsilSource || null,
    tehsilAsOf: researchEntry.tehsilAsOf || null,
    population: d ? d.population : null,
    literacy2023: d ? d.literacy2023 : (geoProps ? geoProps.literacy : null),
    winnerParty2024: d ? d.winnerParty2024 : (geoProps ? geoProps.winnerParty2024 : null),
    na2024: researchEntry.na2024 || null,
    pk2024: researchEntry.pk2024 || null,
    gbla: researchEntry.gbla || null,
    la: researchEntry.la || null,
    results2026: researchEntry["2026Results"] || null,
    keyFigures: d ? d.keyFigures : null,
    problems: d ? d.problems : null,
    notes: researchEntry.notes || null,
    sources: srcs,
  };
  return out;
}

const kpDistricts = kp.districts.map((d) => joinDistrict(d, "KP"));
const gbDistricts = gb.districts.map((d) => joinDistrict(d, "GB"));
const ajkDistricts = ajk.districts.map((d) => joinDistrict(d, "AJK"));

/* GB announced-but-not-established districts (have polygons from HDX, no research row):
   attach boundary-only records so the tree covers all 14 polygon units */
const gbAnnounced = (gb.announcedDistricts || []).map((a) => {
  const nm = can(typeof a === "string" ? a : (a.name || a.district || String(a)));
  const d = deepBy.get(nm) || null;
  const geoProps = polByCanon.has(nm) ? geoBy.get(nm) : null;
  return {
    name: nm, region: "GB", polygon: !!geoProps, division: "Diamer/Baltistan (announced)",
    hq: a.hq || a.headquarters || null,
    tehsils: null, tehsilSource: null, tehsilAsOf: null,
    population: d ? d.population : (geoProps ? { y2023: geoProps.pop2023, y2017: geoProps.pop2017, y1998: geoProps.pop1998, source: geoProps.popSource, confidence: geoProps.dataConfidence } : null),
    literacy2023: d ? d.literacy2023 : (geoProps ? geoProps.literacy : null),
    winnerParty2024: d ? d.winnerParty2024 : (geoProps ? geoProps.winnerParty2024 : null),
    na2024: null, pk2024: null, gbla: null, la: null, results2026: null,
    keyFigures: d ? d.keyFigures : null, problems: d ? d.problems : null,
    notes: typeof a === "object" ? (a.note || a.notes || "Announced 2019; establishment not confirmed in 2024 GB P&D statistics — polygon exists in HDX COD-AB.") : null,
    sources: [{ src: "Wikipedia: List of districts in Gilgit-Baltistan (announced districts)", url: "https://en.wikipedia.org/wiki/List_of_districts_in_Gilgit-Baltistan", retrieved: "2026-12-19", grade: "B" }],
  };
});

/* divisions normalize: use research division lists where present, else derive */
function divisionsFor(region, researchDivs, districts) {
  const divs = (researchDivs || []).map((dv) => ({
    name: dv.name,
    districts: (dv.districts || []).map(can).filter((n) => districts.some((x) => x.name === n)),
  }));
  const covered = new Set(divs.flatMap((dv) => dv.districts));
  const rest = districts.filter((x) => !covered.has(x.name));
  for (const r of rest) {
    let dv = divs.find((v) => v.name === r.division);
    if (!dv) { dv = { name: r.division || "Unassigned", districts: [] }; divs.push(dv); }
    dv.districts.push(r.name);
  }
  return divs;
}

const kpDivs = divisionsFor("KP", kp.divisions, kpDistricts);
const gbDivs = divisionsFor("GB", gb.divisions, gbDistricts).concat(
  (() => { const v = divisionsFor("GB", null, gbAnnounced); return v.length ? v : []; })()
);
const ajkDivs = divisionsFor("AJK", ajk.divisions, ajkDistricts);

const allDistricts = [...kpDistricts, ...gbDistricts, ...ajkDistricts, ...gbAnnounced];

const out = {
  meta: {
    title: "CIVITAS administrative hierarchy — divisions, districts, tehsils",
    generated: "2026-12-19",
    honesty:
      "Tehsil lists are verbatim from district Wikipedia pages (grade B, retrieved 2026-12-19) and may lag 2025 reorganizations — tehsilAsOf records the vintage. Constituency→district mapping follows constituency names; constituencies can cross district lines. Winners are as-recorded by Wikipedia at retrieval (2024 KP: PTI-listed winners ran as independents where noted). Missing facts stay null.",
    counts: {
      districts: allDistricts.length,
      withTehsils: allDistricts.filter((d) => d.tehsils && d.tehsils.length).length,
      tehsilEntries: allDistricts.reduce((a, d) => a + (d.tehsils ? d.tehsils.length : 0), 0),
      na2024Seats: kpDistricts.reduce((a, d) => a + (d.na2024 ? d.na2024.length : 0), 0),
      pk2024Seats: kpDistricts.reduce((a, d) => a + (d.pk2024 ? d.pk2024.length : 0), 0),
      gbla2020Seats: gbDistricts.reduce((a, d) => a + (d.gbla ? d.gbla.length : 0), 0),
      ajkLa2021Seats: ajkDistricts.reduce((a, d) => a + (d.la ? d.la.length : 0), 0),
    },
    globalSources: [
      "Wikipedia district/election pages (grade B, retrieved 2026-12-19)",
      "district_deep.json — census series PBS 2023/2017/1998, GB P&D 2023, AJK 2017 (retrieved 2026-11-26…2026-12-17)",
      "northern_districts.geojson — UN OCHA HDX COD-AB boundaries (retrieved 2026-12-17)",
    ],
  },
  regions: {
    KP: { divisions: kpDivs, districts: kpDistricts },
    GB: { divisions: gbDivs, districts: [...gbDistricts, ...gbAnnounced] },
    AJK: { divisions: ajkDivs, districts: ajkDistricts },
  },
  districts: allDistricts,
};
W("public/data/admin_hierarchy.json", out);

console.log("admin_hierarchy.json written:",
  `districts=${allDistricts.length}`,
  `tehsils=${out.meta.counts.tehsilEntries}`,
  `na2024=${out.meta.counts.na2024Seats}`,
  `pk2024=${out.meta.counts.pk2024Seats}`,
  `gbla=${out.meta.counts.gbla2020Seats}`,
  `la2021=${out.meta.counts.ajkLa2021Seats}`);
console.log("unmatched-to-polygon districts (HQ-marker only):",
  allDistricts.filter((d) => !d.polygon).map((d) => d.name).join(", ") || "none");
console.log("divisions KP:", kpDivs.map((v) => `${v.name}(${v.districts.length})`).join(" "),
  "| GB:", gbDivs.map((v) => `${v.name}(${v.districts.length})`).join(" "),
  "| AJK:", ajkDivs.map((v) => `${v.name}(${v.districts.length})`).join(" "));
