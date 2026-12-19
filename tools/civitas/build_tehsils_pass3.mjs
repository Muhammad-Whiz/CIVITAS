#!/usr/bin/env node
/**
 * CIVITAS — build_tehsils_pass3.mjs
 * Third pass: single bulk fetch of every Wikidata item that is a
 * "tehsil of Pakistan" (Q18670606, via subclass*) with coordinates, indexed by
 * normalized label, matched against unresolved tehsils, verified against
 * district polygons. Merges into tehsils.geojson. Honesty rules unchanged.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const R = (p) => path.join(ROOT, p);
const UA = "CIVITAS-Research/1.0";

const FC = JSON.parse(fs.readFileSync(R("public/data/geo/tehsils.geojson"), "utf8"));
const H = JSON.parse(fs.readFileSync(R("public/data/admin_hierarchy.json"), "utf8"));
const districts = JSON.parse(fs.readFileSync(R("public/data/geo/northern_districts.geojson"), "utf8"));
const bulk = JSON.parse(fs.readFileSync("/tmp/tehsils_all.json", "utf8")).results.bindings;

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

/* index bulk rows */
const idx = new Map(); // normalized label -> [{qid, pt, label}]
for (const b of bulk) {
  const pt = parsePoint(b.coord.value);
  if (!pt) continue;
  const key = norm(b.itemLabel?.value || b.l?.value || "");
  if (!key) continue;
  if (!idx.has(key)) idx.set(key, []);
  idx.get(key).push({ qid: b.item.value.split("/").pop(), pt, label: b.itemLabel?.value || b.l?.value });
}
console.log(`bulk tehsil items indexed: ${[...idx.values()].reduce((a, v) => a + v.length, 0)} / labels ${idx.size}`);

const resolvedKeys = new Set(FC.features.map((f) => `${norm(f.properties.name)}@${norm(f.properties.district)}`));
const remaining = [];
for (const d of H.districts) {
  if (!d.tehsils) continue;
  for (const t of d.tehsils) {
    if (!resolvedKeys.has(`${norm(t)}@${norm(d.name)}`)) remaining.push({ tehsil: t, district: d.name, region: d.region });
  }
}

const added = [];
const stillUnresolved = [];
for (const r of remaining) {
  const key = norm(r.tehsil);
  const cands = idx.get(key) || [];
  const hasPolygon = districts.features.some((f) => f.properties.name === r.district);
  let picked = null;
  for (const c of cands) {
    const hit = districtPropsFor(c.pt.lat, c.pt.lng);
    if (hit && hit.name === r.district) { picked = { ...c, via: "bulk-type-polygon-hit" }; break; }
  }
  if (!picked && !hasPolygon && cands.length === 1) picked = { ...cands[0], via: "bulk-type-single-polyless" };
  if (picked) {
    added.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [picked.pt.lng, picked.pt.lat] },
      properties: {
        name: r.tehsil, district: r.district, region: r.region,
        wikidataId: picked.qid, matchVia: picked.via,
        coordSource: `Wikidata ${picked.qid} (tehsil-of-Pakistan type, bulk index match)`,
        retrieved: "2026-12-19",
        confidence: picked.via === "bulk-type-polygon-hit" ? "high" : "medium",
      },
    });
  } else {
    stillUnresolved.push({ tehsil: r.tehsil, district: r.district, region: r.region, candidates: cands.map((c) => `${c.qid}:${c.label}`) });
  }
}

FC.features = [...FC.features, ...added];
const outer = FC.meta.unresolved || [];
const uMap = new Map(outer.map((u) => [`${norm(u.tehsil)}@${norm(u.district)}`, u]));
for (const s of stillUnresolved) uMap.set(`${norm(s.tehsil)}@${norm(s.district)}`, s);
const finalUnresolved = [...uMap.values()];
FC.meta.counts = { tehsilsTotal: FC.features.length + finalUnresolved.length, resolved: FC.features.length, unresolved: finalUnresolved.length };
FC.meta.unresolved = finalUnresolved;
FC.meta.note3 = "Pass 3 matched unresolved tehsils against the bulk Wikidata tehsil-of-Pakistan (Q18670606) index (retrieved 2026-12-19).";
fs.writeFileSync(R("public/data/geo/tehsils.geojson"), JSON.stringify(FC, null, 1) + "\n");
console.log(`pass3 added: ${added.length}; final resolved: ${FC.features.length}/${FC.meta.counts.tehsilsTotal}`);
console.log("still unresolved sample:", stillUnresolved.slice(0, 14).map((u) => `${u.tehsil}(${u.district})`).join(", "));
