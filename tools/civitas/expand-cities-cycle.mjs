// CIVITAS cycle expansion: add NEW real settlements (Wikidata SPARQL) to cities.json + cities.geojson.
// Iron rules: real data only; no invented populations (null allowed); every record keeps source + retrieval date.
import fs from "fs";

const RETRIEVED = "2026-12-19";
const REGION_QIDS = { KP: "Q1434", GB: "Q170344", AJK: "Q178905" };
const TYPE_NAMES = { Q515: "city", Q3957: "town", Q486972: "village" };

const cities = JSON.parse(fs.readFileSync("public/data/cities.json", "utf8"));
const geo = JSON.parse(fs.readFileSync("public/data/geo/cities.geojson", "utf8"));
const districts = JSON.parse(fs.readFileSync("public/data/geo/northern_districts.geojson", "utf8"));

const existingQids = new Set(cities.map(c => String(c.id).startsWith("Q") ? c.id : null).filter(Boolean));
const norm = s => String(s || "").toLowerCase().replace(/\s+(tehsil|city|town|municipality|union council)$/i, "").replace(/[^a-z]/g, "");
const existingNames = new Set(cities.map(c => norm(c.name)));

async function sparql(query, signal) {
  const url = "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(query);
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "CIVITAS-settlement-register/1.0 (public-sector research; contact: muhammadhammadshoukathussain@gmail.com)", Accept: "application/sparql-results+json" },
        signal,
      });
      if (!res.ok) throw new Error("SPARQL HTTP " + res.status);
      return (await res.json()).results.bindings;
    } catch (e) {
      lastErr = e;
      if (e.name === "AbortError") throw e;
      await new Promise(r => setTimeout(r, 4000 * attempt)); // backoff on 5xx
    }
  }
  throw lastErr;
}

const BOXES = [
  { region: "KP", center: "34.2#72.2", radius: 280 },
  { region: "GB", center: "35.9#74.3", radius: 150 },
  { region: "AJK", center: "34.1#73.9", radius: 80 },
];
const qVillages = (box) => `SELECT ?c ?cLabel ?coord ?pop ?popDate ?type WHERE {
  SERVICE wikibase:around {
    ?c wdt:P625 ?coord .
    bd:serviceParam wikibase:center "${box.center}" .
    bd:serviceParam wikibase:radius "${box.radius}" .
  }
  ?c wdt:P31/wdt:P279* ?type .
  VALUES ?type { wd:Q515 wd:Q3957 wd:Q486972 }
  ?c p:P1082 ?popStmt .
  ?popStmt ps:P1082 ?pop .
  FILTER(?pop >= 5000)
  OPTIONAL { ?popStmt pq:P585 ?popDate }
  FILTER NOT EXISTS { ?c wdt:P582 ?end }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

const qTehsils = (box) => `SELECT ?c ?cLabel ?coord ?pop ?popDate WHERE {
  SERVICE wikibase:around {
    ?c wdt:P625 ?coord .
    bd:serviceParam wikibase:center "${box.center}" .
    bd:serviceParam wikibase:radius "${box.radius}" .
  }
  ?c wdt:P31/wdt:P279* wd:Q817477 .
  OPTIONAL { ?c p:P1082 ?popStmt . ?popStmt ps:P1082 ?pop . OPTIONAL { ?popStmt pq:P585 ?popDate } }
  FILTER NOT EXISTS { ?c wdt:P582 ?end }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

const qSmallVillages = (box) => `SELECT ?c ?cLabel ?coord ?pop ?popDate WHERE {
  SERVICE wikibase:around {
    ?c wdt:P625 ?coord .
    bd:serviceParam wikibase:center "${box.center}" .
    bd:serviceParam wikibase:radius "${box.radius}" .
  }
  ?c wdt:P31 wd:Q486972 .
  ?c p:P1082 ?popStmt .
  ?popStmt ps:P1082 ?pop .
  FILTER(?pop >= 1000 && ?pop < 5000)
  OPTIONAL { ?popStmt pq:P585 ?popDate }
  FILTER NOT EXISTS { ?c wdt:P582 ?end }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

const qUnionCouncils = (box) => `SELECT ?c ?cLabel ?coord ?pop ?popDate WHERE {
  SERVICE wikibase:around {
    ?c wdt:P625 ?coord .
    bd:serviceParam wikibase:center "${box.center}" .
    bd:serviceParam wikibase:radius "${box.radius}" .
  }
  ?c wdt:P31 wd:Q7885592 .
  OPTIONAL { ?c p:P1082 ?popStmt . ?popStmt ps:P1082 ?pop . OPTIONAL { ?popStmt pq:P585 ?popDate } }
  FILTER NOT EXISTS { ?c wdt:P582 ?end }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

const qCantonments = `SELECT ?c ?cLabel ?coord ?pop ?popDate WHERE {
  ?c wdt:P31 wd:Q2543279 .
  ?c wdt:P625 ?coord .
  OPTIONAL { ?c p:P1082 ?popStmt . ?popStmt ps:P1082 ?pop . OPTIONAL { ?popStmt pq:P585 ?popDate } }
  FILTER NOT EXISTS { ?c wdt:P582 ?end }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

// GB/AJK: villages with coordinates even when population is unpublished (stored as null/unknown)
const qVillagesNoPop = (box) => `SELECT ?c ?cLabel ?coord ?pop ?popDate WHERE {
  SERVICE wikibase:around {
    ?c wdt:P625 ?coord .
    bd:serviceParam wikibase:center "${box.center}" .
    bd:serviceParam wikibase:radius "${box.radius}" .
  }
  ?c wdt:P31/wdt:P279* wd:Q486972 .
  OPTIONAL { ?c p:P1082 ?popStmt . ?popStmt ps:P1082 ?pop . OPTIONAL { ?popStmt pq:P585 ?popDate } }
  FILTER NOT EXISTS { ?c wdt:P582 ?end }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

function parsePoint(wkt) {
  const m = wkt.match(/Point\(([-\d.e+]+)\s+([-\d.e+]+)\)/);
  if (!m) return null;
  return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
}
function inRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    const hit = (yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}
function districtFor(lat, lng) {
  const pt = { lat, lng };
  for (const f of districts.features) {
    const g = f.geometry;
    if (g.type === "Polygon" && inRing(pt, g.coordinates[0]) && !g.coordinates.slice(1).some(r => inRing(pt, r))) return f.properties;
    if (g.type === "MultiPolygon") {
      for (const poly of g.coordinates) if (inRing(pt, poly[0]) && !poly.slice(1).some(r => inRing(pt, r))) return f.properties;
    }
  }
  return null;
}

async function main() {
  const seen = new Map(); // qid -> record
  const ingest = (rows, kind) => {
    for (const b of rows) {
      const id = b.c.value.replace("http://www.wikidata.org/entity/", "");
      if (existingQids.has(id) || seen.has(id)) continue;
      const pt = parsePoint(b.coord?.value || "");
      if (!pt) continue;
      const label = b.cLabel?.value || "";
      if (!label || existingNames.has(norm(label))) continue;
      if (/^frontier region/i.test(label)) continue; // former FATA FRs — post-2018 district assignment ambiguous
      if (/^(qila|fort) /i.test(label) && !b.pop) continue; // scenic forts etc. without population
      seen.set(id, {
        id, name: label, lat: pt.lat, lng: pt.lng,
        type: kind.startsWith("tehsil") ? "tehsil"
          : kind.startsWith("union council") ? "union council"
          : kind.startsWith("cantonment") ? "cantonment"
          : (TYPE_NAMES[b.type?.value?.split("/").pop()] || "village"),
        population: b.pop ? parseInt(b.pop.value, 10) : null,
        populationYear: b.popDate ? b.popDate.value.slice(0, 4) : null,
        kind,
      });
    }
  };
  // pass 1: villages / cities / towns with published population >= 5000 (spatial per region)
  for (const box of BOXES) {
    try {
      const rows = await sparql(qVillages(box), AbortSignal.timeout(100000));
      console.log(`SPARQL villages ${box.region}: rows ${rows.length}`);
      ingest(rows, "population>=5000 spatial register");
    } catch (e) { console.log(`villages ${box.region} skipped:`, e.message); }
  }
  // pass 2: tehsils (population may be unpublished -> null)
  for (const box of BOXES) {
    try {
      const rows = await sparql(qTehsils(box), AbortSignal.timeout(100000));
      console.log(`SPARQL tehsils ${box.region}: rows ${rows.length}`);
      ingest(rows, "tehsil subdivision register");
    } catch (e) { console.log(`tehsils ${box.region} skipped:`, e.message); }
  }
  // pass 3: smaller villages (published population >= 1000) not yet captured
  for (const box of BOXES) {
    try {
      const rows = await sparql(qSmallVillages(box), AbortSignal.timeout(100000));
      console.log(`SPARQL villages>=1000 ${box.region}: rows ${rows.length}`);
      ingest(rows, "population>=1000 spatial register");
    } catch (e) { console.log(`villages>=1000 ${box.region} skipped:`, e.message); }
  }
  // pass 4: union councils with coordinates (population optional -> null allowed)
  for (const box of BOXES) {
    try {
      const rows = await sparql(qUnionCouncils(box), AbortSignal.timeout(100000));
      console.log(`SPARQL union councils ${box.region}: rows ${rows.length}`);
      ingest(rows, "union council register");
    } catch (e) { console.log(`union councils ${box.region} skipped:`, e.message); }
  }
  // pass 5: cantonments (whole-country query; polygon filter keeps northern ones)
  try {
    const rows = await sparql(qCantonments, AbortSignal.timeout(100000));
    console.log("SPARQL cantonments: rows", rows.length);
    ingest(rows, "cantonment register");
  } catch (e) { console.log("cantonments skipped:", e.message); }
  // pass 6: GB/AJK villages with coordinates, population optional (null allowed)
  for (const box of BOXES.filter(b => b.region !== "KP")) {
    try {
      const rows = await sparql(qVillagesNoPop(box), AbortSignal.timeout(100000));
      console.log(`SPARQL villages-noPop ${box.region}: rows ${rows.length}`);
      ingest(rows, "village coordinate register (population unpublished)");
    } catch (e) { console.log(`villages-noPop ${box.region} skipped:`, e.message); }
  }

  const candidates = [...seen.values()];
  const added = [];
  for (const c of candidates) {
    const d = districtFor(c.lat, c.lng);
    if (!d) continue;
    const rec = {
      id: c.id, name: c.name, type: c.type, region: d.region, district: d.name,
      lat: Math.round(c.lat * 1e6) / 1e6, lng: Math.round(c.lng * 1e6) / 1e6,
      population: c.population, populationYear: c.populationYear,
      popConfidence: c.population ? "medium" : "unknown",
      coordSource: `Wikidata P625 (retrieved ${RETRIEVED})`,
      popSource: c.population ? `Wikidata P1082 population statement (retrieved ${RETRIEVED})` : null,
      districtMapMethod: "point-in-polygon vs HDX COD-AB adm3 boundaries (UN OCHA) [repaired 2026-12-18]",
      notes: `Added via ${c.kind}; source ${c.id}`,
      districtPcode: d.pcode || null,
    };
    added.push(rec);
    if (added.length >= 24) break; // cap per cycle
  }
  if (!added.length) { console.log("No new settlements passed filters this cycle."); return; }
  cities.push(...added);
  for (const r of added) {
    geo.features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [r.lng, r.lat] },
      properties: { name: r.name, type: r.type, region: r.region, district: r.district, population: r.population, populationYear: r.populationYear, confidence: r.popConfidence },
    });
  }
  fs.writeFileSync("public/data/cities.json", JSON.stringify(cities, null, 1) + "\n");
  fs.writeFileSync("public/data/geo/cities.geojson", JSON.stringify(geo, null, 1) + "\n");
  console.log(`Added ${added.length} -> total ${cities.length}`);
  for (const r of added) console.log(`  + ${r.name} (${r.type}, ${r.region}/${r.district}, pop ${r.population ?? "unknown"})`);
}
main().catch(e => { console.error("FAILED:", e.message); process.exit(1); });
