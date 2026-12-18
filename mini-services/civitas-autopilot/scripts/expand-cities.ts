/**
 * CIVITAS autopilot — expand-cities cycle
 * Fetches real settlements from Wikidata SPARQL, merges into the register,
 * mapped to districts via point-in-polygon against HDX COD-AB polygons.
 * Data honesty rules: no fabrication, unknown stays unknown, sources recorded.
 */
import fs from "fs";
import path from "path";

const MY = path.dirname(new URL(import.meta.url).pathname); // scripts/
const SRV = path.dirname(MY);                               // civitas-autopilot/
const PROJECT = "/home/z/my-project";
const DATA = path.join(PROJECT, "public", "data");

const QUERY = `SELECT DISTINCT ?c ?cLabel ?coord ?pop ?popDate ?type WHERE {
  ?c wdt:P17 wd:Q843 ; wdt:P625 ?coord .
  { ?c wdt:P31/wdt:P279* wd:Q515 . BIND(wd:Q515 AS ?type) }
  UNION
  { ?c wdt:P31/wdt:P279* wd:Q3957 . BIND(wd:Q3957 AS ?type) }
  UNION
  { ?c wdt:P31/wdt:P279* wd:Q1187811 . BIND(wd:Q1187811 AS ?type) }
  UNION
  { ?c wdt:P31/wdt:P279* wd:Q486972 . ?c wdt:P1082 ?anyPop . FILTER(?anyPop >= 5000) . BIND(wd:Q486972 AS ?type) }
  OPTIONAL { ?c p:P1082 ?popSt . ?popSt ps:P1082 ?pop . OPTIONAL { ?popSt pq:P585 ?popDate } }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT 9000`;

async function fetchWikidata(): Promise<any> {
  const body = new URLSearchParams({ query: QUERY }).toString();
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch("https://query.wikidata.org/sparql", {
      method: "POST",
      headers: {
        "Accept": "application/sparql-results+json",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "CIVITAS-Autopilot/1.0 (public-data research; contact via github Muhammad-Whiz)",
      },
      body,
    });
    if (res.ok) return res.json();
    if (res.status === 429 || res.status >= 500) {
      const wait = attempt * 45_000;
      console.log(`[expand-cities] SPARQL HTTP ${res.status} — retry ${attempt}/3 in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`SPARQL HTTP ${res.status}`);
  }
  throw new Error("SPARQL rate-limited after 3 attempts — will retry next cycle");
}

function parsePoint(wkt: string) {
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
  if (!m) return null;
  return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
}

function inRing(pt: { lat: number; lng: number }, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    const intersect = (yi > pt.lat) !== (yj > pt.lat) && pt.lng < ((xj - xi) * (pt.lat - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
function inPolygon(pt: { lat: number; lng: number }, poly: number[][][]): boolean {
  if (inRing(pt, poly[0])) {
    for (let k = 1; k < poly.length; k++) if (inRing(pt, poly[k])) return false;
    return true;
  }
  return false;
}
function districtFor(lat: number, lng: number, districts: any) {
  const pt = { lat, lng };
  for (const f of districts.features) {
    const g = f.geometry;
    if (g.type === "Polygon" && inPolygon(pt, g.coordinates)) return f.properties;
    if (g.type === "MultiPolygon") for (const poly of g.coordinates) if (inPolygon(pt, poly)) return f.properties;
  }
  return null;
}

const TYPE_NAMES: Record<string, string> = { Q515: "city", Q3957: "town", Q1187811: "tehsil", Q486972: "village" };

async function main() {
  const t0 = Date.now();
  const districts = JSON.parse(fs.readFileSync(path.join(DATA, "geo", "northern_districts.geojson"), "utf8"));
  const wd = await fetchWikidata();
  const bindings = wd.results.bindings;

  // dedupe: one row per item, latest population
  const byItem = new Map<string, any>();
  for (const b of bindings) {
    const id = b.c.value.replace("http://www.wikidata.org/entity/", "");
    const pt = parsePoint(b.coord.value);
    if (!pt) continue;
    const pop = b.pop ? parseInt(b.pop.value, 10) : null;
    const popDate = b.popDate ? b.popDate.value.slice(0, 10) : null;
    const typeQ = b.type.value.replace("http://www.wikidata.org/entity/", "");
    const rec = { wikidataId: id, name: b.cLabel.value, lat: pt.lat, lng: pt.lng, type: TYPE_NAMES[typeQ] ?? "settlement", population: pop, popDate };
    const prev = byItem.get(id);
    if (!prev) byItem.set(id, rec);
    else if ((prev.population === null && pop !== null) || (popDate && (!prev.popDate || popDate > prev.popDate))) {
      byItem.set(id, { ...rec, name: prev.name || rec.name });
    }
  }

  const citiesPath = path.join(DATA, "cities.json");
  const current = JSON.parse(fs.readFileSync(citiesPath, "utf8"));
  const knownIds = new Set(current.map((c: any) => String(c.id)));

  const geoPath = path.join(DATA, "geo", "cities.geojson");
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  const geoNames = new Set(geo.features.map((f: any) => f.properties.name.toLowerCase()));

  let added = 0;
  for (const c of byItem.values()) {
    if (knownIds.has(c.wikidataId)) continue;
    const d = districtFor(c.lat, c.lng, districts);
    if (!d) continue;
    if (geoNames.has(c.name.toLowerCase())) continue; // name collision guard
    const entry = {
      id: c.wikidataId,
      name: c.name,
      type: c.type,
      region: d.region,
      district: d.name,
      lat: Math.round(c.lat * 10000) / 10000,
      lng: Math.round(c.lng * 10000) / 10000,
      population: c.population,
      populationYear: c.popDate ? c.popDate.slice(0, 4) : null,
      popConfidence: c.population ? "medium" : "unknown",
      coordSource: "Wikidata P625 (autopilot cycle)",
      popSource: c.population ? "Wikidata P1082 with point-in-time qualifier" : "population not published in Wikidata",
      districtMapMethod: "point-in-polygon vs HDX COD-AB adm3 boundaries (UN OCHA)",
    };
    current.push(entry);
    geo.features.push({
      type: "Feature",
      properties: { name: c.name, type: c.type, region: d.region, district: d.name, population: c.population, populationYear: entry.populationYear, confidence: entry.popConfidence },
      geometry: { type: "Point", coordinates: [entry.lng, entry.lat] },
    });
    added++;
  }

  if (added > 0) {
    current.sort((a: any, b: any) => (b.population || 0) - (a.population || 0));
    fs.writeFileSync(citiesPath, JSON.stringify(current, null, 1));
    fs.writeFileSync(geoPath, JSON.stringify(geo));
    console.log(`[expand-cities] +${added} settlements -> total ${current.length} (${Math.round((Date.now() - t0) / 1000)}s)`);
  } else {
    console.log(`[expand-cities] no new settlements found (${Math.round((Date.now() - t0) / 1000)}s)`);
  }
}

main().catch((e) => {
  console.error("[expand-cities] FAILED:", e.message);
  process.exit(1);
});
