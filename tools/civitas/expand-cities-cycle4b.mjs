#!/usr/bin/env node
/* CIVITAS cities expansion — cycle 4b (2026-12-22)
 * Two fresh channels after cycle-3 exhausted the direct P31 slice:
 *   A) settlement-class items via P31/P279* wd:Q486972 (catches subclasses:
 *      neighbourhoods, model villages, municipal towns, etc.)
 *   B) two-hop anchoring: settlement -> union council -> verified tehsil
 * Polygon-gated + name/QID deduped. Never invent population.
 */
import fs from "fs";

const WD_SPARQL = "https://query.wikidata.org/sparql";
const UA = { "User-Agent": "CIVITAS/1.0 (https://civitas-repo.vercel.app; research platform)" };

const tehsilsFC = JSON.parse(fs.readFileSync("/home/z/civitas-repo/public/data/geo/tehsils.geojson", "utf8"));
const tehsilQids = tehsilsFC.features.map(f => f.properties.wikidataId).filter(Boolean);
const tehsilDistrict = new Map(tehsilsFC.features.map(f => [f.properties.wikidataId, { district: f.properties.district, region: f.properties.region }]));

const qidList = () => tehsilQids.map(q => "wd:" + q).join(" ");

const QUERY_A = `
SELECT ?c ?cLabel ?type ?typeLabel ?coord ?pop ?popDate ?t WHERE {
  VALUES ?t { ${qidList()} }
  ?c wdt:P131 ?t .
  ?c wdt:P31 ?type .
  ?c wdt:P31/wdt:P279* wd:Q486972 .
  ?c wdt:P625 ?coord .
  OPTIONAL { ?c p:P1082/ps:P1082 ?pop . OPTIONAL { ?c p:P1082/pq:P585 ?popDate } }
  FILTER(!BOUND(?pop) || ?pop >= 500)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} ORDER BY DESC(?pop) LIMIT 400`;

const QUERY_B = `
SELECT ?c ?cLabel ?type ?typeLabel ?coord ?pop ?popDate ?t WHERE {
  VALUES ?t { ${qidList()} }
  ?c wdt:P131 ?mid . ?mid wdt:P131 ?t .
  ?c wdt:P31 ?type .
  ?c wdt:P31/wdt:P279* wd:Q486972 .
  ?c wdt:P625 ?coord .
  OPTIONAL { ?c p:P1082/ps:P1082 ?pop . OPTIONAL { ?c p:P1082/pq:P585 ?popDate } }
  FILTER(!BOUND(?pop) || ?pop >= 500)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} ORDER BY DESC(?pop) LIMIT 400`;

async function sparql(q, tag) {
  const url = WD_SPARQL + "?query=" + encodeURIComponent(q) + "&format=json";
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) return (await res.json()).results.bindings;
    if (attempt < 3) await new Promise(r => setTimeout(r, 4000 * attempt));
    else { console.log(`${tag}: giving up after HTTP ${res.status}`); return []; }
  }
}

// ---------- point-in-polygon ----------
const districts = JSON.parse(fs.readFileSync("/home/z/civitas-repo/public/data/geo/northern_districts.geojson", "utf8"));
function parsePoint(wkt) {
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
  if (!m) return null;
  return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
}
function inRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    const intersect = (yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function districtFor(lat, lng) {
  const pt = { lat, lng };
  for (const f of districts.features) {
    const g = f.geometry;
    if (g.type === "Polygon" && inRing(pt, g.coordinates[0])) {
      let hole = false;
      for (let k = 1; k < g.coordinates.length; k++) if (inRing(pt, g.coordinates[k])) { hole = true; break; }
      if (!hole) return f.properties;
    }
    if (g.type === "MultiPolygon") {
      for (const poly of g.coordinates) {
        if (inRing(pt, poly[0])) {
          let hole = false;
          for (let k = 1; k < poly.length; k++) if (inRing(pt, poly[k])) { hole = true; break; }
          if (!hole) return f.properties;
        }
      }
    }
  }
  return null;
}

const norm = (s) => (s || "").toLowerCase().replace(/[^a-z]/g, "");

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const rowsA = await sparql(QUERY_A, "queryA");
  console.log("queryA (subclass of settlement):", rowsA.length, "bindings");
  const rowsB = await sparql(QUERY_B, "queryB");
  console.log("queryB (two-hop union council):", rowsB.length, "bindings");
  const rows = [...rowsA, ...rowsB];

  const reg = JSON.parse(fs.readFileSync("/home/z/civitas-repo/public/data/cities.json", "utf8"));
  const regQids = new Set(reg.filter(x => x.id && x.id.startsWith("Q")).map(x => x.id));
  const regNames = new Set(reg.map(x => norm(x.name)));

  const byItem = new Map();
  for (const b of rows) {
    const qid = b.c.value.replace("http://www.wikidata.org/entity/", "");
    const pt = parsePoint(b.coord.value);
    if (!pt) continue;
    const pop = b.pop ? parseInt(b.pop.value, 10) : null;
    const popDate = b.popDate ? b.popDate.value.slice(0, 10) : null;
    const typeQ = b.type ? b.type.value.replace("http://www.wikidata.org/entity/", "") : null;
    const typeName = { Q515: "city", Q3957: "town", Q486972: "village", Q1525528: "tehsil", Q13332295: "municipality", Q5084: "hamlet" }[typeQ]
      || (b.typeLabel ? b.typeLabel.value.toLowerCase() : "settlement");
    const tqid = b.t ? b.t.value.replace("http://www.wikidata.org/entity/", "") : null;
    const rec = { qid, name: b.cLabel ? b.cLabel.value : b.c.value.replace("http://www.wikidata.org/entity/", ""), lat: pt.lat, lng: pt.lng, type: typeName, pop, popDate, tqid };
    const prev = byItem.get(qid);
    if (!prev) byItem.set(qid, rec);
    else if ((prev.pop === null && pop !== null) || (popDate && (!prev.popDate || popDate > prev.popDate))) byItem.set(qid, rec);
  }
  console.log("unique items with coords:", byItem.size);

  const added = [], skippedQid = [], skippedName = [], unmatched = [], polyMismatch = [];
  for (const c of byItem.values()) {
    if (regQids.has(c.qid)) { skippedQid.push(c.name); continue; }
    if (regNames.has(norm(c.name))) { skippedName.push(c.name); continue; }
    const poly = districtFor(c.lat, c.lng);
    const viaTehsil = c.tqid ? tehsilDistrict.get(c.tqid) : null;
    if (!poly && !viaTehsil) { unmatched.push(`${c.name} (${c.lat.toFixed(3)},${c.lng.toFixed(3)})`); continue; }
    const districtName = poly ? poly.name : viaTehsil.district;
    const region = poly ? poly.region : viaTehsil.region;
    if (poly && viaTehsil && poly.name !== viaTehsil.district) polyMismatch.push(`${c.name}: poly=${poly.name} tehsil=${viaTehsil.district}`);
    added.push({
      id: c.qid,
      name: c.name,
      type: c.type,
      region,
      district: districtName,
      lat: +c.lat.toFixed(6),
      lng: +c.lng.toFixed(6),
      population: c.pop,
      populationYear: c.popDate ? c.popDate.slice(0, 4) : null,
      popConfidence: c.pop ? "high" : null,
      coordSource: `Wikidata P625 (retrieved ${today})`,
      popSource: c.pop ? "Wikidata P1082 with point-in-time qualifier" : null,
      districtMapMethod: poly ? (viaTehsil ? "point-in-polygon + P131 tehsil containment (cross-checked)" : "point-in-polygon vs northern_districts.geojson (HDX COD-AB derived)") : "P131 two-hop containment via tehsil (tehsils.geojson)",
      retrieved: today,
    });
  }

  console.log("\nNEW settlements added:", added.length);
  for (const a of added) console.log(`  + ${a.name} (${a.type}) -> ${a.district} [${a.region}] pop=${a.population ?? "unknown"} (${a.populationYear ?? "n/a"})`);
  console.log("\nskipped already-by-QID:", skippedQid.length, "| by-name:", skippedName.length, "| unmatched:", unmatched.length, "| poly-vs-tehsil mismatches:", polyMismatch.length);
  if (polyMismatch.length) console.log("  mismatches (kept polygon):", polyMismatch.slice(0, 10).join(" ; "));
  if (unmatched.length) console.log("  unmatched:", unmatched.slice(0, 12).join(" ; "));

  if (added.length === 0) { console.log("nothing new — register already covers both fresh channels"); return; }

  const next = [...reg, ...added];
  fs.writeFileSync("/home/z/civitas-repo/public/data/cities.json", JSON.stringify(next, null, 2) + "\n");

  const geoPath = "/home/z/civitas-repo/public/data/geo/cities.geojson";
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  for (const a of added) {
    if (geo.features.some(f => f.properties.id === a.id)) continue;
    geo.features.push({
      type: "Feature",
      properties: { id: a.id, name: a.name, type: a.type, region: a.region, district: a.district, population: a.population, populationYear: a.populationYear, popConfidence: a.popConfidence, coordSource: a.coordSource, retrieved: a.retrieved },
      geometry: { type: "Point", coordinates: [a.lng, a.lat] },
    });
  }
  geo.meta = { ...(geo.meta || {}), counts: { ...(geo.meta?.counts || {}), settlements: next.length }, lastExpanded: today };
  fs.writeFileSync(geoPath, JSON.stringify(geo, null, 2) + "\n");

  console.log("\nregister total:", next.length, "| geojson features:", geo.features.length);
}

main().catch(e => { console.error("FAIL", e.message); process.exit(1); });
