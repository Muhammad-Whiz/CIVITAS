#!/usr/bin/env node
/**
 * CIVITAS — build_tehsils_pass2.mjs (v2)
 * Second resolution pass for tehsils unresolved by exact label:
 *   1. resolve parent district Wikidata items via wbsearchentities,
 *   2. query all located-in (P131+) children with coordinates + P31 type,
 *   3. match children labels to unresolved tehsil names (normalized),
 *   4. verify containment against the district polygon (polygon districts),
 *      or require tehsil-like type (polygon-less districts),
 *   5. merge into public/data/geo/tehsils.geojson.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const R = (p) => path.join(ROOT, p);
const UA = "CIVITAS-Research/1.0 (intelligence map build)";

const FC = JSON.parse(fs.readFileSync(R("public/data/geo/tehsils.geojson"), "utf8"));
const H = JSON.parse(fs.readFileSync(R("public/data/admin_hierarchy.json"), "utf8"));
const districts = JSON.parse(fs.readFileSync(R("public/data/geo/northern_districts.geojson"), "utf8"));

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
const norm = (s) => s.toLowerCase().replace(/\btehsil\b/g, "").replace(/[^a-z]/g, "");
const parsePoint = (wkt) => {
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
  return m ? { lng: parseFloat(m[1]), lat: parseFloat(m[2]) } : null;
};

async function sparql(q, tries = 3) {
  for (let t = 1; t <= tries; t++) {
    const res = await fetch("https://query.wikidata.org/sparql", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json", "User-Agent": UA },
      body: new URLSearchParams({ query: q }).toString(),
    });
    if (res.ok) return (await res.json()).results.bindings;
    if (t < tries) await new Promise((r) => setTimeout(r, 12000 * t)); // backoff on 429/502
    else throw new Error(`SPARQL ${res.status}`);
  }
}

const resolvedKeys = new Set(FC.features.map((f) => `${norm(f.properties.name)}@${norm(f.properties.district)}`));
const remaining = [];
for (const d of H.districts) {
  if (!d.tehsils) continue;
  for (const t of d.tehsils) {
    if (!resolvedKeys.has(`${norm(t)}@${norm(d.name)}`)) remaining.push({ tehsil: t, district: d.name, region: d.region });
  }
}
console.log(`unresolved entering pass 2: ${remaining.length}`);
const remainingByDistrict = new Map();
for (const r of remaining) {
  if (!remainingByDistrict.has(r.district)) remainingByDistrict.set(r.district, []);
  remainingByDistrict.get(r.district).push(r.tehsil);
}

/* 1. district items via SPARQL exact label (P31 present; P17 is often absent on district items) */
const distQids = new Map();
const dNames = [...remainingByDistrict.keys()];
for (let i = 0; i < dNames.length; i += 15) {
  const batch = dNames.slice(i, i + 15);
  const q = `SELECT ?item ?l WHERE { VALUES ?l { ${batch.map((n) => JSON.stringify(n) + "@en").join(" ")} } ?item rdfs:label ?l; wdt:P31 ?p31. } LIMIT 120`;
  try {
    for (const b of await sparql(q)) {
      const nm = (b.l.value || "").toLowerCase();
      const target = batch.find((n) => n.toLowerCase() === nm);
      if (target && !distQids.has(target)) distQids.set(target, b.item.value.split("/").pop());
    }
  } catch (e) { console.log(`district batch failed: ${e.message}`); }
  await new Promise((r) => setTimeout(r, 1200));
}
console.log(`district items resolved: ${distQids.size}/${remainingByDistrict.size}`);

/* 2. children of each district item (with P31) */
const childIndex = [];
let di = 0;
for (const [dName, qid] of distQids) {
  di++;
  const q = `SELECT ?c ?cLabel ?coord ?p31 WHERE {
    ?c wdt:P131+ wd:${qid}; wdt:P625 ?coord.
    OPTIONAL { ?c wdt:P31 ?p31 }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
  } LIMIT 300`;
  try {
    const rows = await sparql(q);
    for (const b of rows) {
      const pt = parsePoint(b.coord.value);
      if (!pt) continue;
      childIndex.push({ label: b.cLabel.value, qid: b.c.value.split("/").pop(), pt, p31: b.p31 ? b.p31.value.split("/").pop() : null, parentDistrict: dName });
    }
    console.log(`  [${di}/${remainingByDistrict.size}] ${dName}: ${rows.length} children`);
  } catch (e) { console.log(`  children ${dName} failed: ${e.message}`); }
  await new Promise((r) => setTimeout(r, 5000));
}
console.log(`children indexed: ${childIndex.length}`);

/* 3-4. match + verify */
const TEHSILISH = new Set(["Q1524312", "Q20720560", "Q104933477", "Q10749307", "Q169470"]);
const added = [];
const stillUnresolved = [];
for (const r of remaining) {
  const nTeh = norm(r.tehsil);
  const cands = childIndex.filter((c) => norm(c.label) === nTeh);
  const hasPolygon = districts.features.some((f) => f.properties.name === r.district);
  let picked = null;
  for (const c of cands) {
    const hit = districtPropsFor(c.pt.lat, c.pt.lng);
    if (hit && hit.name === r.district) { picked = { ...c, via: "p131-polygon-hit" }; break; }
  }
  if (!picked && !hasPolygon && cands.length === 1 && cands[0].p31 && TEHSILISH.has(cands[0].p31)) {
    picked = { ...cands[0], via: "p131-child-polyless-type" };
  }
  if (picked) {
    added.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [picked.pt.lng, picked.pt.lat] },
      properties: {
        name: r.tehsil, district: r.district, region: r.region,
        wikidataId: picked.qid, matchVia: picked.via,
        coordSource: `Wikidata ${picked.qid} via P131 located-in chain from district item`,
        retrieved: "2026-12-19",
        confidence: picked.via === "p131-polygon-hit" ? "high" : "medium",
      },
    });
  } else {
    stillUnresolved.push({ tehsil: r.tehsil, district: r.district, region: r.region, candidates: cands.map((c) => `${c.qid}:${c.label}`) });
  }
}

/* 5. merge */
FC.features = [...FC.features, ...added];
const outerUnresolved = FC.meta.unresolved || [];
const uMap = new Map(outerUnresolved.map((u) => [`${norm(u.tehsil)}@${norm(u.district)}`, u]));
for (const s of stillUnresolved) uMap.set(`${norm(s.tehsil)}@${norm(s.district)}`, s);
const finalUnresolved = [...uMap.values()];
FC.meta.counts = {
  tehsilsTotal: FC.features.length + finalUnresolved.length,
  resolved: FC.features.length,
  unresolved: finalUnresolved.length,
};
FC.meta.unresolved = finalUnresolved;
FC.meta.note2 = "Pass 2 resolved tehsils via Wikidata P131 located-in chain from district items (retrieved 2026-12-19).";
fs.writeFileSync(R("public/data/geo/tehsils.geojson"), JSON.stringify(FC, null, 1) + "\n");
console.log(`pass2 added: ${added.length}; final resolved: ${FC.features.length}/${FC.meta.counts.tehsilsTotal}`);
console.log("still unresolved sample:", stillUnresolved.slice(0, 12).map((u) => `${u.tehsil}(${u.district})`).join(", "));
