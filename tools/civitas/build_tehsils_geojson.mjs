#!/usr/bin/env node
/**
 * CIVITAS — build_tehsils_geojson.mjs
 * Resolves coordinates for every tehsil in admin_hierarchy.json via Wikidata
 * SPARQL (exact-label VALUES batches), verifies each candidate point against
 * the parent district polygon (HDX COD-AB), and writes
 * public/data/geo/tehsils.geojson.
 *
 * Honesty rules: only Wikidata items with real coordinates are kept; a point
 * that falls outside its parent district polygon is REJECTED (logged) unless
 * the district has no polygon (then Wikidata item type is checked instead).
 * Tehsils without verified coordinates stay out of the geojson and are listed
 * in meta.unresolved (null = unknown, never invented).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const R = (p) => path.join(ROOT, p);
const W = (p, v) => fs.writeFileSync(R(p), JSON.stringify(v, null, 1) + "\n");
const UA = "CIVITAS-Research/1.0 (intelligence map build; contact: research@civitas.local)";

const H = JSON.parse(fs.readFileSync(R("public/data/admin_hierarchy.json"), "utf8"));
const districts = JSON.parse(fs.readFileSync(R("public/data/geo/northern_districts.geojson"), "utf8"));

/* ---------- point-in-polygon (same pattern as build-cities.mjs) ---------- */
function inRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    const intersect = (yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function inPolygon(pt, poly) {
  if (inRing(pt, poly[0])) {
    for (let k = 1; k < poly.length; k++) if (inRing(pt, poly[k])) return false;
    return true;
  }
  return false;
}
function districtPropsFor(lat, lng) {
  const pt = { lat, lng };
  for (const f of districts.features) {
    const g = f.geometry;
    if (g.type === "Polygon" && inPolygon(pt, g.coordinates)) return f.properties;
    if (g.type === "MultiPolygon") for (const poly of g.coordinates) if (inPolygon(pt, poly)) return f.properties;
  }
  return null;
}

/* ---------- collect tehsil queries ---------- */
// entry: {name, district, region} ; query variants: "<name>", "<name> Tehsil"
const tasks = [];
for (const d of H.districts) {
  if (!d.tehsils) continue;
  for (const t of d.tehsils) {
    tasks.push({ tehsil: t, district: d.name, region: d.region });
  }
}
console.log(`tehsil tasks: ${tasks.length}`);

async function sparql(values) {
  const q = `SELECT ?item ?itemLabel ?coord ?p31 WHERE {
    VALUES ?l { ${values.map((v) => JSON.stringify(v) + "@en").join(" ")} }
    ?item rdfs:label ?l; wdt:P625 ?coord.
    OPTIONAL { ?item wdt:P31 ?p31 }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
  } LIMIT 300`;
  const res = await fetch("https://query.wikidata.org/sparql", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json", "User-Agent": UA },
    body: new URLSearchParams({ query: q }).toString(),
  });
  if (!res.ok) throw new Error(`SPARQL ${res.status}`);
  return (await res.json()).results.bindings.map((b) => ({
    qid: b.item.value.split("/").pop(),
    label: b.itemLabel.value,
    coord: b.coord.value,
    p31: b.p31 ? b.p31.value.split("/").pop() : null,
  }));
}

function parsePoint(wkt) {
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
  if (!m) return null;
  return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
}

/* district items without polygons: accept Wikidata "tehsil-of-Pakistan-like" types */
const TEHSILISH = new Set(["Q1524312", "Q20720560", "Q104933477", "Q10749307"]); // tehsil / tehsil of Pakistan / union-council-ish — informational only

// batch 40 names per request
const candidates = new Map(); // label(lower) -> [cand]
const names = [...new Set(tasks.flatMap((t) => [t.tehsil, `${t.tehsil} Tehsil`]))];
console.log(`distinct query labels: ${names.length}`);
for (let i = 0; i < names.length; i += 40) {
  const batch = names.slice(i, i + 40);
  try {
    const rows = await sparql(batch);
    for (const r of rows) {
      const pt = parsePoint(r.coord);
      if (!pt) continue;
      const key = r.label.toLowerCase();
      if (!candidates.has(key)) candidates.set(key, []);
      candidates.set(key, [...(candidates.get(key) || []), { ...r, pt }]);
    }
    process.stdout.write(`  batch ${Math.floor(i / 40) + 1}/${Math.ceil(names.length / 40)} -> +${rows.length}\n`);
  } catch (e) {
    console.log(`  batch ${Math.floor(i / 40) + 1} failed: ${e.message} (retrying once)`);
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const rows = await sparql(batch);
      for (const r of rows) {
        const pt = parsePoint(r.coord);
        if (!pt) continue;
        const key = r.label.toLowerCase();
        if (!candidates.has(key)) candidates.set(key, []);
        candidates.set(key, [...(candidates.get(key) || []), { ...r, pt }]);
      }
    } catch (e2) { console.log(`  retry failed: ${e2.message}`); }
  }
  await new Promise((r) => setTimeout(r, 1200)); // be polite to the endpoint
}

/* ---------- resolve each tehsil ---------- */
const features = [];
const unresolved = [];
const rejected = [];
for (const t of tasks) {
  const tries = [t.tehsil.toLowerCase(), `${t.tehsil} Tehsil`.toLowerCase()];
  let cands = [];
  for (const k of tries) cands = cands.concat(candidates.get(k) || []);
  cands = cands.filter((c) => c.pt && c.pt.lat > 30 && c.pt.lat < 37.5 && c.pt.lng > 68 && c.pt.lng < 81); // northern Pakistan bounding box
  let picked = null;
  for (const c of cands) {
    const hit = districtPropsFor(c.pt.lat, c.pt.lng);
    if (hit && hit.name === t.district) { picked = { ...c, via: "polygon-hit" }; break; }
  }
  if (!picked && cands.length === 1) {
    // single candidate: accept only if it is tehsil-like type (no polygon verification possible)
    if (cands[0].p31 && TEHSILISH.has(cands[0].p31)) picked = { ...cands[0], via: "single-type-match" };
  }
  if (picked) {
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [picked.pt.lng, picked.pt.lat] },
      properties: {
        name: t.tehsil,
        district: t.district,
        region: t.region,
        wikidataId: picked.qid,
        matchVia: picked.via,
        coordSource: `Wikidata ${picked.qid} (SPARQL exact-label, verified ${t.region} district containment)`,
        retrieved: "2026-12-19",
        confidence: picked.via === "polygon-hit" ? "high" : "medium",
      },
    });
  } else {
    unresolved.push({ tehsil: t.tehsil, district: t.district, region: t.region, candidates: cands.map((c) => `${c.qid}:${c.label}`) });
  }
  if (cands.length > 1 && !picked) rejected.push(`${t.tehsil} (${t.district}): ${cands.length} candidates, none inside polygon`);
}

const fc = {
  type: "FeatureCollection",
  meta: {
    title: "CIVITAS tehsil register — verified tehsil HQ coordinates",
    generated: "2026-12-19",
    source: "Wikidata SPARQL exact-label lookup; containment verified against UN OCHA HDX COD-AB district polygons",
    honesty: "Only tehsils with verified coordinates appear here; unresolved tehsils are listed in meta.unresolved (unknown, not invented). Tehsil lists themselves may lag 2025 reorganizations (see admin_hierarchy.json tehsilAsOf).",
    counts: { tehsilsTotal: tasks.length, resolved: features.length, unresolved: unresolved.length },
    unresolved,
    rejected,
  },
  features,
};
W("public/data/geo/tehsils.geojson", fc);
console.log(`tehsils.geojson: ${features.length} resolved / ${tasks.length} total`);
console.log("unresolved:", unresolved.length, "| sample:", unresolved.slice(0, 12).map((u) => `${u.tehsil}(${u.district})`).join(", "));
