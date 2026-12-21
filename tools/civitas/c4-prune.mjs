#!/usr/bin/env node
/* CIVITAS cycle 4 — PRUNE: drop cycle-4 rows where the polygon-mapped district and
 * the Wikipedia-category district are implausibly far apart (centroid distance
 * > 90 km). Such rows most likely reflect wrong coordinates on the source page,
 * not real boundary changes — keeping them would put wrong pins on the map.
 * Same-region adjacent-district rows (boundary imprecision) are KEPT; provenance
 * is already recorded in districtMapMethod.
 */
import fs from "fs";

const R = 6371;
const hav = (a, b) => {
  const toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};

const districts = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/geo/northern_districts.geojson", "utf8"));
const centroid = new Map();
for (const f of districts.features) {
  const g = f.geometry;
  const ring = g.type === "Polygon" ? g.coordinates[0] : g.coordinates[0][0];
  let sx = 0, sy = 0;
  for (const [x, y] of ring) { sx += x; sy += y; }
  centroid.set(f.properties.name, { lng: sx / ring.length, lat: sy / ring.length });
}

const reg = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/cities.json", "utf8"));
const cut = 248; /* rows before index 248 belong to earlier cycles */
const keep = reg.slice(0, cut);
const review = reg.slice(cut);
const dropped = [], keptFar = [];
for (const r of review) {
  const catD = (r.districtMapMethod.split("Wikipedia category: Populated places in ")[1] ?? "").replace(/ District$/, "");
  if (!catD || !centroid.has(catD) || !centroid.has(r.district)) { keep.push(r); continue; }
  const d = hav(centroid.get(catD), centroid.get(r.district));
  if (d > 90) dropped.push({ name: r.name, id: r.id, poly: r.district, cat: catD, km: Math.round(d) });
  else keep.push(r);
}

console.log("dropped (centroid separation > 90 km):", dropped.length);
for (const d of dropped) console.log(`  - ${d.name} (${d.id}) poly=${d.poly} cat=${d.cat} ~${d.km} km`);

fs.writeFileSync("/home/z/my-project/public/data/cities.json", JSON.stringify(keep, null, 2) + "\n");

const geoPath = "/home/z/my-project/public/data/geo/cities.geojson";
const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
const ids = new Set(keep.map(x => x.id));
const before = geo.features.length;
geo.features = geo.features.filter(f => ids.has(f.properties.id));
geo.meta = { ...(geo.meta || {}), counts: { ...(geo.meta?.counts || {}), settlements: keep.length } };
fs.writeFileSync(geoPath, JSON.stringify(geo, null, 2) + "\n");

console.log("register:", keep.length, "| geojson features:", before, "->", geo.features.length);
