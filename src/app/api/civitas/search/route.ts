import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// CIVITAS global intelligence search (spec section 14).
// Server-side across registers: settlements, figures, districts, projects, facilities, sources, events, surveys.
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().toLowerCase();
  if (q.length < 2) return NextResponse.json({ results: [], note: "min 2 characters" });

  const dataDir = path.join(process.cwd(), "public", "data");
  const readJson = <T,>(rel: string, fallback: T): T => {
    try {
      return JSON.parse(fs.readFileSync(path.join(dataDir, rel), "utf8")) as T;
    } catch {
      return fallback;
    }
  };

  type Hit = { type: string; id: string; title: string; context: string; href: string; source?: string };
  const hits: Hit[] = [];
  const push = (hit: Hit) => {
    if (hits.length < 40) hits.push(hit);
  };
  const match = (s: unknown) => String(s ?? "").toLowerCase().includes(q);

  const cities = readJson<{ id: string; name: string; type: string; region: string; district: string; population: number | null; coordSource?: string }[]>("cities.json", []);
  for (const c of cities) {
    if (match(c.name) || match(c.district)) {
      push({
        type: "Settlement",
        id: c.id,
        title: c.name,
        context: `${c.type} · ${c.district} · ${c.region} · pop ${c.population ?? "unknown"}`,
        href: `?module=territory&focus=${encodeURIComponent(c.id)}`,
        source: c.coordSource,
      });
    }
  }

  const geo = readJson<{ features: { properties: Record<string, unknown> }[] }>("geo/northern_districts.geojson", { features: [] });
  for (const f of geo.features) {
    const p = f.properties;
    if (match(p.name)) {
      push({
        type: "District",
        id: String(p.pcode ?? p.name),
        title: String(p.name),
        context: `${String(p.region)} · ${p.pop2023 ? `${p.pop2023} (2023)` : "pop unknown"} · literacy ${typeof p.literacy === "number" ? p.literacy + "%" : "unknown"}${p.winnerParty2024 ? ` · 2024 winner ${p.winnerParty2024}` : ""}`,
        href: `?module=districts&focus=${encodeURIComponent(String(p.name))}`,
        source: String(p.src ?? ""),
      });
    }
  }

  const figures = readJson<{ figures: { id: string; name: string; province?: string; party?: string; profileNote?: string }[] }>("political_figures.json", { figures: [] });
  for (const f of figures.figures) {
    if (match(f.name) || match(f.party)) {
      push({ type: "Political figure", id: f.id, title: f.name, context: `${f.party ?? "party unknown"} · ${f.province ?? ""}`, href: `?module=intel-eye&focus=${encodeURIComponent(f.id)}`, source: "public-record registry" });
    }
  }

  const fin = readJson<{ verifiedProjects: { id: string; title: string; district?: string; status?: string }[] }>("finance_expanded.json", { verifiedProjects: [] });
  for (const p of fin.verifiedProjects) {
    if (match(p.title) || match(p.district)) {
      push({ type: "Development project", id: p.id, title: p.title, context: `${p.district ?? ""} · ${p.status ?? ""}`, href: `?module=finance&focus=${encodeURIComponent(p.id)}`, source: "verified project register" });
    }
  }

  const health = readJson<{ kp?: { verifiedFacilities: { name: string; district?: string; type?: string }[] } }>("health.json", {});
  for (const f of health.kp?.verifiedFacilities ?? []) {
    if (match(f.name) || match(f.district)) {
      push({ type: "Health facility", id: f.name, title: f.name, context: `${f.type ?? ""} · ${f.district ?? ""}`, href: `?module=health`, source: "health.json" });
    }
  }

  const sources = readJson<{ Source?: string; Organisation?: string; "URL / locator"?: string }[]>("source_register.json", []);
  for (const s of sources) {
    if (match(s.Source) || match(s.Organisation)) {
      push({ type: "Source", id: s.Source ?? "", title: String(s.Source ?? ""), context: `${s.Organisation ?? ""}`, href: `?module=research`, source: s["URL / locator"] });
    }
  }

  const gov = readJson<{ administrations: { id: string; executive: string; scope: string; from: string; until?: string | null; status?: string }[] }>("government.json", { administrations: [] });
  for (const a of gov.administrations) {
    if (match(a.executive) || match(a.scope)) {
      push({ type: "Administration", id: a.id, title: a.executive, context: `${a.scope.toUpperCase()} · ${a.from} → ${a.until ?? "present"} · ${a.status ?? ""}`, href: `?module=government`, source: "government.json" });
    }
  }

  const timeline = readJson<{ id?: string; title?: string; date?: string; district?: string }[]>("timeline.json", []);
  for (const t of timeline) {
    if (match(t.title) || match(t.district)) {
      push({ type: "Historical event", id: t.id ?? t.title ?? "", title: String(t.title ?? ""), context: `${t.date ?? ""} · ${t.district ?? ""}`, href: `?module=territory`, source: "timeline.json" });
    }
  }

  return NextResponse.json({ count: hits.length, results: hits });
}
