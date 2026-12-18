"use client";

/**
 * MODULE: Territory Intelligence — geographic master registry.
 * Hierarchy: administrations → divisions → districts → tehsils/settlements + infrastructure + hazards.
 */
import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtNum, fmtPop, type DistrictProps } from "@/lib/civitas";
import { Panel, SectionTitle, Stat, StatusChip, UnknownChip, SourceNote, Loading, MonoTag, MiniBar } from "../ui/primitives";

type City = {
  id: string; name: string; type: string; region: string; district: string;
  lat: number | null; lng: number | null; population: number | null; populationYear: string | null;
  popConfidence: string; coordSource: string | null;
};

type InfraRow = Record<string, unknown> & { name?: string; title?: string; category?: string; district?: string; status?: string };
type TimelineRow = { date?: string; title?: string; district?: string; region?: string };

export default function TerritoryModule({ regionFilter }: { regionFilter: string }) {
  const [geo, setGeo] = useState<{ features: { properties: DistrictProps }[] } | null>(null);
  const [cities, setCities] = useState<City[] | null>(null);
  const [infra, setInfra] = useState<InfraRow[] | null>(null);
  const [timeline, setTimeline] = useState<TimelineRow[] | null>(null);
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "city" | "town" | "village">("all");

  useEffect(() => {
    fetchJson<{ features: { properties: DistrictProps }[] }>("/data/geo/northern_districts.geojson").then(setGeo).catch(() => setGeo(null));
    fetchJson<City[]>("/data/cities.json").then(setCities).catch(() => setCities(null));
    fetchJson<InfraRow[]>("/data/infra.json").then(setInfra).catch(() => setInfra(null));
    fetchJson<TimelineRow[]>("/data/timeline.json").then(setTimeline).catch(() => setTimeline(null));
  }, []);

  const districts = geo?.features.map((f) => f.properties) ?? [];
  const regionDistricts = districts.filter((d) => regionFilter === "ALL" || d.region === regionFilter);

  const filteredCities = useMemo(() => {
    let list = cities ?? [];
    if (regionFilter !== "ALL") list = list.filter((c) => c.region === regionFilter);
    if (typeFilter !== "all") list = list.filter((c) => c.type === typeFilter);
    if (q.trim().length >= 2) {
      const n = q.trim().toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(n) || c.district.toLowerCase().includes(n));
    }
    return list;
  }, [cities, regionFilter, typeFilter, q]);

  const divisionsByRegion = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const d of regionDistricts) {
      if (!map.has(d.region)) map.set(d.region, new Set());
      map.get(d.region)!.add(d.division || "—");
    }
    return map;
  }, [regionDistricts]);

  const withPop = filteredCities.filter((c) => c.population).length;

  if (!geo || !cities) return <Loading what="territory registry" />;

  return (
    <div className="space-y-6">
      {/* hierarchy overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Administrations" value={3} tone="gold" sub="KP province · GB region · AJK region" />
        <Stat label="Divisions in view" value={divisionsByRegion.size > 0 ? Array.from(divisionsByRegion.values()).reduce((a, s) => a + s.size, 0) : null} sub="grouped per administration" />
        <Stat label="Districts in view" value={regionDistricts.length} tone="verified" sub="boundary-versioned polygons" />
        <Stat label="Settlements" value={filteredCities.length} sub={`${withPop} published · ${filteredCities.length - withPop} unknown`} />
        <Stat label="Infrastructure assets" value={infra?.length ?? null} tone="blue" sub="verified landmarks register" />
        <Stat label="Historical events" value={timeline?.length ?? null} sub="sourced regional timeline" />
      </div>

      {/* divisions → districts */}
      <Panel>
        <div className="p-4">
          <SectionTitle kicker="geographic hierarchy" title="Administrations → Divisions → Districts" right={<MonoTag>{regionFilter === "ALL" ? "all administrations" : `${regionFilter} only`}</MonoTag>} />
          <div className="grid gap-4 lg:grid-cols-3">
            {Array.from(divisionsByRegion.entries()).map(([region, divisions]) => (
              <div key={region} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
                <div className="mb-2 flex items-center gap-2">
                  <StatusChip tone={region === "KP" ? "gold" : region === "GB" ? "blue" : "verified"}>{region}</StatusChip>
                  <span className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">{regionDistricts.filter((d) => d.region === region).length} districts</span>
                </div>
                {Array.from(divisions).sort().map((div) => {
                  const dd = regionDistricts.filter((d) => (d.division || "—") === div);
                  return (
                    <div key={div} className="mb-2 last:mb-0">
                      <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-grey)]">{div} division</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {dd.map((d) => (
                          <span key={d.pcode ?? d.rawName} className="rounded-[4px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-1.5 py-[2px] text-[10.5px] text-[var(--cv-ink)]" title={`${d.hq ?? "HQ unknown"} · ${typeof d.pop2023 === "number" ? fmtNum(d.pop2023) + " (2023)" : "pop unknown"}`}>
                            {d.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <SourceNote>district polygons from UN OCHA HDX COD-AB boundaries; division/tehsil structure from platform kp_divisions.json + district properties</SourceNote>
        </div>
      </Panel>

      {/* settlements register */}
      <Panel>
        <div className="p-4">
          <SectionTitle
            kicker="settlement register"
            title="Settlements — coordinates verified, unknowns preserved"
            right={
              <div className="flex flex-wrap items-center gap-1.5">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="filter…"
                  className="w-36 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-1 text-[11.5px] text-[var(--cv-ink)] placeholder:text-[var(--cv-grey)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
                  aria-label="Filter settlements" />
                {(["all", "city", "town", "village"] as const).map((t) => (
                  <button key={t} onClick={() => setTypeFilter(t)}
                    className={`rounded-[5px] border px-2 py-[3px] font-data text-[9.5px] uppercase ${typeFilter === t ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)]"}`}>{t}</button>
                ))}
              </div>
            }
          />
          <div className="scroll-slim max-h-[420px] overflow-y-auto overflow-x-auto rounded-[8px] border border-[var(--cv-line)]">
            <table className="w-full min-w-[640px] text-left">
              <thead className="sticky top-0 bg-[var(--cv-navy)]">
                <tr className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                  <th className="px-3 py-2">Settlement</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">District</th>
                  <th className="px-3 py-2">Region</th>
                  <th className="px-3 py-2">Population</th>
                  <th className="px-3 py-2">Coordinates source</th>
                </tr>
              </thead>
              <tbody>
                {filteredCities.map((c) => (
                  <tr key={c.id} className="border-t border-[var(--cv-line)] hover:bg-[var(--cv-surface-2)]/60">
                    <td className="px-3 py-1.5 text-[12px] font-semibold text-[var(--cv-ink)]">{c.name}</td>
                    <td className="px-3 py-1.5 font-data text-[10.5px] text-[var(--cv-ink-soft)]">{c.type}</td>
                    <td className="px-3 py-1.5 text-[11.5px] text-[var(--cv-ink-soft)]">{c.district}</td>
                    <td className="px-3 py-1.5 font-data text-[10.5px] text-[var(--cv-ink-soft)]">{c.region}</td>
                    <td className="px-3 py-1.5 font-data text-[11px] text-[var(--cv-ink)]">
                      {c.population ? <>{fmtPop(c.population)} <span className="text-[9px] text-[var(--cv-grey)]">({c.populationYear})</span></> : <UnknownChip />}
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-1.5 text-[10px] text-[var(--cv-grey)]" title={c.coordSource ?? ""}>{c.coordSource ?? "—"}</td>
                  </tr>
                ))}
                {filteredCities.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-4 text-center text-[11.5px] text-[var(--cv-ink-soft)]">No settlements match this filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <SourceNote>cities.json — Wikidata P625 coordinates; populations from PBS 2023 census where published; every unknown preserved as null</SourceNote>
        </div>
      </Panel>

      {/* infrastructure + hazards */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="p-4">
            <SectionTitle kicker="infrastructure & territorial" title="Verified landmark assets" />
            {!infra ? <Loading what="infrastructure" /> : (
              <ul className="space-y-2">
                {infra.map((a, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-2 rounded-[7px] border border-[var(--cv-line)] px-3 py-2">
                    <span className="text-[12px] font-semibold text-[var(--cv-ink)]">{String(a.name ?? a.title ?? "Asset")}</span>
                    {a.category ? <span className="rounded-[3px] bg-[var(--cv-blue-soft)] px-1.5 py-[1px] font-data text-[9px] text-[var(--cv-blue)]">{String(a.category)}</span> : null}
                    {a.district ? <span className="text-[10.5px] text-[var(--cv-ink-soft)]">{String(a.district)}</span> : null}
                    {a.status ? <StatusChip tone={String(a.status).toLowerCase().includes("operational") || String(a.status).toLowerCase().includes("open") ? "verified" : "pending"}>{String(a.status)}</StatusChip> : null}
                  </li>
                ))}
              </ul>
            )}
            <SourceNote>infra.json / infra_landmarks.json — Suki Kinari 884 MW, Dasu, Diamer-Bhasha, Lowari Tunnel, Swat Motorway, KKH realignment, Skardu airport, Hassanabad bridge and more</SourceNote>
          </div>
        </Panel>

        <Panel>
          <div className="p-4">
            <SectionTitle kicker="environment & hazards" title="Documented disasters timeline" />
            {!timeline ? <Loading what="hazards" /> : (
              <ul className="space-y-2">
                {timeline.filter((t) => { const s = (t.title ?? "").toLowerCase(); return s.includes("earthquake") || s.includes("flood") || s.includes("landslide") || s.includes("lake") || s.includes("glof"); }).map((t, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-[2px] shrink-0 rounded-[3px] bg-[var(--cv-hazard)]/10 px-1.5 py-[2px] font-data text-[9.5px] font-semibold text-[var(--cv-hazard)]">{t.date ?? "—"}</span>
                    <span>
                      <span className="block text-[12px] font-semibold leading-snug text-[var(--cv-ink)]">{t.title}</span>
                      <span className="block text-[10px] text-[var(--cv-ink-soft)]">{t.district ?? ""}{t.region ? ` · ${t.region}` : ""}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <SourceNote>timeline.json — 2005 Kashmir earthquake (Mw 7.6, 73,000+ deaths), Attabad landslide dam 2010, 2010 + 2022 floods, GLOF events</SourceNote>
          </div>
        </Panel>
      </div>
    </div>
  );
}
