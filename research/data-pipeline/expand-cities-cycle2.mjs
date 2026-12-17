// CIVITAS cycle-2 settlement expansion (2026-12-18)
// Sources: Wikidata SPARQL - tehsils of Pakistan (Q18670606), villages Q532 with pop>=500,
// GB region-scoped settlements. Point-in-polygon vs HDX COD-AB adm3.
// NEVER invents data: population stays null when unpublished.
import fs from "fs";

const RETRIEVED = "2026-12-18";
const T = (p) => `/home/z/my-project/${p}`;
const districts = JSON.parse(fs.readFileSync(T("public/data/geo/northern_districts.geojson"), "utf8"));
const existing = JSON.parse(fs.readFileSync(T("public/data/cities.json"), "utf8"));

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
function inPolygon(pt, poly) {
  if (inRing(pt, poly[0])) {
    for (let k = 1; k < poly.length; k++) if (inRing(pt, poly[k])) return false;
    return true;
  }
  return false;
}
function districtFor(lat, lng) {
  const pt = { lat, lng };
  for (const f of districts.features) {
    const g = f.geometry;
    if (g.type === "Polygon" && inPolygon(pt, g.coordinates)) return f.properties;
    if (g.type === "MultiPolygon") for (const poly of g.coordinates) if (inPolygon(pt, poly)) return f.properties;
  }
  return null;
}
const round4 = (n) => Math.round(n * 10000) / 10000;

// ---- load candidate rows from the three SPARQL result files ----
const candidates = [];
function loadBindings(file, typeFallback) {
  const d = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const b of d.results.bindings) {
    const id = b.c.value.replace("http://www.wikidata.org/entity/", "");
    const pt = parsePoint(b.coord.value);
    if (!pt) continue;
    const pop = b.pop ? parseInt(b.pop.value, 10) : null;
    const popDate = b.popDate ? b.popDate.value.slice(0, 10) : null;
    let type = typeFallback;
    if (b.type) {
      const q = b.type.value.replace("http://www.wikidata.org/entity/", "");
      type = q === "Q515" ? "city" : q === "Q3957" ? "town" : q === "Q486972" ? "settlement" : q === "Q18670606" ? "tehsil" : "settlement";
    }
    candidates.push({ id, name: b.cLabel.value, lat: pt.lat, lng: pt.lng, type, population: pop, popDate });
  }
}
loadBindings("tools/civitas/wikidata_tehsils-pk.json", "tehsil");
loadBindings("tools/civitas/wikidata_villages-pk.json", "village");
loadBindings("tools/civitas/wikidata_expand_gb.json", "settlement");

// ---- dedupe: existing register ids + names win ----
const existingIds = new Set(existing.map((c) => c.id));
const existingNames = new Set(existing.map((c) => c.name.toLowerCase()));
const seen = new Set();
const fresh = [];
for (const c of candidates) {
  if (existingIds.has(c.id) || existingNames.has(c.name.toLowerCase()) || seen.has(c.id)) continue;
  seen.add(c.id);
  const d = districtFor(c.lat, c.lng);
  if (!d) continue; // outside our 60 northern districts
  fresh.push({
    id: c.id,
    name: c.name,
    type: c.type,
    region: d.region,
    district: d.name,
    lat: round4(c.lat),
    lng: round4(c.lng),
    population: c.population,
    populationYear: c.popDate ? c.popDate.slice(0, 4) : null,
    popConfidence: c.population ? "medium" : "unknown",
    coordSource: `Wikidata P625 (retrieved ${RETRIEVED})`,
    popSource: c.population ? "Wikidata P1082 with point-in-time qualifier" : "population not published in Wikidata",
    districtMapMethod: "point-in-polygon vs HDX COD-AB adm3 boundaries (UN OCHA)",
    cycleAdded: "2026-12-18-cycle2",
  });
}

// ---- repair broken district labels on existing rows that now have coords ----
let repaired = 0;
for (const c of existing) {
  if ((c.district === "—" || c.district === "population" || !c.district) && c.lat && c.lng) {
    const d = districtFor(c.lat, c.lng);
    if (d && d.name && d.name !== "—" && d.name !== "population") {
      c.district = d.name;
      c.region = d.region || c.region;
      c.districtPcode = d.pcode;
      c.districtMapMethod = "point-in-polygon vs HDX COD-AB adm3 boundaries (UN OCHA) [repaired 2026-12-18]";
      repaired++;
    }
  }
}

const merged = [...existing, ...fresh].sort((a, b) => (b.population || 0) - (a.population || 0));
fs.writeFileSync(T("public/data/cities.json"), JSON.stringify(merged, null, 1));

const geo = {
  type: "FeatureCollection",
  source: `Wikidata SPARQL P625 + PBS 2023 + cycle-2 tehsil/village expansion (retrieved ${RETRIEVED}); mapped to districts via HDX COD-AB`,
  features: merged.filter((c) => c.lat && c.lng).map((c) => ({
    type: "Feature",
    properties: { name: c.name, type: c.type, region: c.region, district: c.district, population: c.population, populationYear: c.populationYear, confidence: c.popConfidence },
    geometry: { type: "Point", coordinates: [c.lng, c.lat] },
  })),
};
fs.writeFileSync(T("public/data/geo/cities.geojson"), JSON.stringify(geo));

// ---- stats ----
const byRegion = {}, byType = {};
for (const c of merged) { byRegion[c.region] = (byRegion[c.region] || 0) + 1; byType[c.type] = (byType[c.type] || 0) + 1; }
const newByRegion = {};
for (const c of fresh) newByRegion[c.region] = (newByRegion[c.region] || 0) + 1;
console.log(`total: ${merged.length} (was ${existing.length}) | added: ${fresh.length} | repaired districts: ${repaired}`);
console.log("added by region:", JSON.stringify(newByRegion));
console.log("total by region:", JSON.stringify(byRegion), "| by type:", JSON.stringify(byType));
console.log("geo points:", geo.features.length);
console.log("sample additions:", fresh.slice(0, 12).map((c) => `${c.name} [${c.type}] ${c.region}/${c.district} pop=${c.population ?? "unknown"}`).join(" | "));
