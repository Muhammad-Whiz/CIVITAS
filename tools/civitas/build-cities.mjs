// Build expanded CIVITAS city database from Wikidata SPARQL results
// + existing PBS city rows, mapped to districts via HDX COD-AB polygons.
import fs from "fs";

const wd = JSON.parse(fs.readFileSync("wikidata_cities.json", "utf8")).results.bindings;
const districts = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/geo/northern_districts.geojson", "utf8"));

function parsePoint(wkt) {
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
  if (!m) return null;
  return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
}

// ray casting point-in-polygon (ring: [ [lng,lat], ... ])
function inRing(pt, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    const intersect = (yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function inPolygon(pt, poly) { // poly: Polygon coords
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
    if (g.type === "MultiPolygon") {
      for (const poly of g.coordinates) if (inPolygon(pt, poly)) return f.properties;
    }
  }
  return null;
}

// dedupe Wikidata rows: one row per item, latest population
const byItem = new Map();
for (const b of wd) {
  const id = b.c.value.replace("http://www.wikidata.org/entity/", "");
  const pt = parsePoint(b.coord.value);
  if (!pt) continue;
  const pop = b.pop ? parseInt(b.pop.value, 10) : null;
  const popDate = b.popDate ? b.popDate.value.slice(0, 10) : null;
  const typeQ = b.type.value.replace("http://www.wikidata.org/entity/", "");
  const typeName = typeQ === "Q515" ? "city" : typeQ === "Q3957" ? "town" : "tehsil";
  const rec = { wikidataId: id, name: b.cLabel.value, lat: pt.lat, lng: pt.lng, type: typeName, population: pop, popDate };
  const prev = byItem.get(id);
  if (!prev) byItem.set(id, rec);
  else {
    // prefer row with population; keep latest popDate
    if ((prev.population === null && pop !== null) || (popDate && (!prev.popDate || popDate > prev.popDate))) {
      byItem.set(id, { ...rec, name: prev.name || rec.name });
    }
  }
}

const all = [...byItem.values()];
const matched = [];
for (const c of all) {
  const d = districtFor(c.lat, c.lng);
  if (!d) continue;
  matched.push({ ...c, region: d.region, district: d.name, districtPcode: d.pcode });
}

// merge existing PBS rows from cities.json (excluding junk source-note rows)
const oldCities = JSON.parse(fs.readFileSync("/home/z/my-project/public/data/cities.json", "utf8"))
  .filter(c => c.City && c.City !== "Source: 'List of most populous cities in Pakistan' reference page citing PBS 2023 census city results. Accessed 2026-11-26.");

const out = matched.map(c => ({
  id: c.wikidataId,
  name: c.name,
  type: c.type,
  region: c.region,
  district: c.district,
  lat: Math.round(c.lat * 10000) / 10000,
  lng: Math.round(c.lng * 10000) / 10000,
  population: c.population,
  populationYear: c.popDate ? c.popDate.slice(0, 4) : null,
  popConfidence: c.population ? "medium" : "unknown",
  coordSource: "Wikidata P625 (retrieved 2026-12-17)",
  popSource: c.population ? "Wikidata P1082 with point-in-time qualifier" : "population not published in Wikidata",
  districtMapMethod: "point-in-polygon vs HDX COD-AB adm3 boundaries (UN OCHA)",
}));

// dedupe against PBS names (PBS wins for the big cities)
const pbsNames = new Set(oldCities.map(c => c.City.toLowerCase()));
const finalCities = [
  ...oldCities.map(c => ({
    id: `pbs-${c.City.toLowerCase()}`, name: c.City, type: "city", region: c.Region, district: c.Notes?.match(/district (\w+)/i)?.[1] ?? "—",
    lat: null, lng: null, population: c["Population (2023)"], populationYear: "2023",
    popConfidence: c.Confidence || "high", coordSource: "PBS 2023 census city results (coords pending)",
    popSource: "PBS 2023 census (via reference page, accessed 2026-11-26)", districtMapMethod: "manual", notes: c.Notes
  })),
  ...out.filter(c => !pbsNames.has(c.name.toLowerCase())),
].sort((a, b) => (b.population || 0) - (a.population || 0));

fs.writeFileSync("/home/z/my-project/public/data/cities.json", JSON.stringify(finalCities, null, 1));

// update geo cities points
const geo = {
  type: "FeatureCollection",
  source: "Wikidata SPARQL P625 + PBS 2023; mapped to districts via HDX COD-AB (retrieved 2026-12-17)",
  features: finalCities.filter(c => c.lat && c.lng).map(c => ({
    type: "Feature",
    properties: { name: c.name, type: c.type, region: c.region, district: c.district, population: c.population, populationYear: c.populationYear, confidence: c.popConfidence },
    geometry: { type: "Point", coordinates: [c.lng, c.lat] },
  })),
};
fs.writeFileSync("/home/z/my-project/public/data/geo/cities.geojson", JSON.stringify(geo));

// stats
const byRegion = {};
for (const c of finalCities) byRegion[c.region] = (byRegion[c.region] || 0) + 1;
const withPop = finalCities.filter(c => c.population).length;
console.log("total cities:", finalCities.length, "| by region:", JSON.stringify(byRegion), "| with population:", withPop);
console.log("wikidata candidates:", all.length, "| inside our 60 districts:", matched.length);
const top = finalCities.slice(0, 8).map(c => `${c.name} (${c.region}/${c.district}) ${c.population ?? "?"}`).join(" | ");
console.log("top:", top);
