import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// CIVITAS accessibility analysis (spec Phase 9) — straight-line distance model.
// LIMITATION DISCLOSED: straight-line distance is a LOWER BOUND on true travel time.
// Road-network routing requires OSM graph ingestion (pending). Never presented as travel time.
export async function GET() {
  try {
    const dataDir = path.join(process.cwd(), "public", "data");
    const read = <T,>(rel: string, fb: T): T => {
      try { return JSON.parse(fs.readFileSync(path.join(dataDir, rel), "utf8")) as T; } catch { return fb; }
    };
    type City = { id: string; name: string; type: string; district: string; region: string; lat: number | null; lng: number | null; population: number | null };
    const cities = read<City[]>("cities.json", []);
        const hq = new Map<string, [number, number]>();
    const geoFull = read<{ features: { properties: { name?: string }; geometry: { type: string; coordinates: unknown } }[] }>("geo/northern_districts.geojson", { features: [] });
    for (const f of geoFull.features) {
      if (!f.properties.name) continue;
      // polygon centroid (average of exterior ring vertices) — approximation for a label point
      let ring: number[][] = [];
      const g = f.geometry;
      if (g?.type === "Polygon") ring = (g.coordinates as number[][][])[0] ?? [];
      else if (g?.type === "MultiPolygon") ring = (g.coordinates as number[][][][])[0]?.[0] ?? [];
      if (ring.length === 0) continue;
      const lng = ring.reduce((s, p) => s + p[0], 0) / ring.length;
      const lat = ring.reduce((s, p) => s + p[1], 0) / ring.length;
      hq.set(f.properties.name, [lat, lng]);
    }

    const haversineKm = (a: [number, number], b: [number, number]) => {
      const R = 6371;
      const dLat = ((b[0] - a[0]) * Math.PI) / 180;
      const dLng = ((b[1] - a[1]) * Math.PI) / 180;
      const la1 = (a[0] * Math.PI) / 180;
      const la2 = (b[0] * Math.PI) / 180;
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(h));
    };

    type Row = { settlement: string; district: string; region: string; population: number | null; kmToDistrictHQ: number | null };
    const rows: Row[] = [];
    for (const c of cities) {
      if (c.lat == null || c.lng == null) continue;
      const target = hq.get(c.district);
      if (!target) continue;
      const km = haversineKm([c.lat, c.lng], target);
      rows.push({ settlement: c.name, district: c.district, region: c.region, population: c.population, kmToDistrictHQ: +km.toFixed(1) });
    }
    rows.sort((a, b) => (b.kmToDistrictHQ ?? 0) - (a.kmToDistrictHQ ?? 0));

    return NextResponse.json({
      method: "haversine straight-line distance from settlement coordinate to district-headquarters label point",
      proxyDisclosure: "PROXY: district HQ stands in for the district-headquarters hospital. This is a LOWER BOUND on true travel distance; mountain roads multiply real travel time substantially. Road-network routing pending OSM graph ingestion — travel times are NOT claimed.",
      thresholds: { far: "> 40 km — flag", veryFar: "> 80 km — severe flag" },
      computed: rows.length,
      far: rows.filter((r) => (r.kmToDistrictHQ ?? 0) > 40).slice(0, 25),
      severe: rows.filter((r) => (r.kmToDistrictHQ ?? 0) > 80).slice(0, 25),
      medianKm: rows.length > 0 ? rows[Math.floor(rows.length / 2)].kmToDistrictHQ : null,
      coverageNote: "settlements without coordinates or with districts lacking label points are excluded from this computation (not treated as zero)",
      source: "cities.json (Wikidata P625 coordinates) + northern_districts.geojson label points",
    });
  } catch (e) {
    return NextResponse.json({ error: "accessibility failed", detail: String(e) }, { status: 500 });
  }
}
