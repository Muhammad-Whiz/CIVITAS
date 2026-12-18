"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { fetchJson, fmtNum, PARTY_META, REGION_COLORS, type DistrictProps } from "@/lib/civitas";

type GeoFC = { features: { properties: DistrictProps; geometry: unknown; labelPoint?: [number, number] }[]; meta?: Record<string, unknown> };
type CityFC = { features: { properties: { name: string; lat: number; lng: number; pop2023?: number; region?: string; confidence?: string }; geometry: { coordinates: [number, number] } }[] };
type InfraFC = { features: { properties: Record<string, unknown>; geometry: { coordinates: [number, number] } }[] };

type Mode = "pop" | "density" | "literacy" | "growth" | "election" | "region" | "plain";

const MODES: { id: Mode; label: string; desc: string }[] = [
  { id: "election", label: "2024 Election (KP)", desc: "District seats won — ECP district aggregates; colour = winning party, opacity = dominance" },
  { id: "pop", label: "Population 2023", desc: "PBS census 2023 / GB P&D count / AJK 2017 (AJK district-level 2023 pending)" },
  { id: "density", label: "Density", desc: "Persons per km² (logarithmic scale)" },
  { id: "literacy", label: "Literacy 2023", desc: "Verified 2023 literacy rates (KP + AJK)" },
  { id: "growth", label: "Growth 1998→2023", desc: "District population change since 1998 (PBS series)" },
  { id: "region", label: "Regions", desc: "Khyber Pakhtunkhwa / Gilgit-Baltistan / Azad Jammu & Kashmir" },
  { id: "plain", label: "Plain basemap", desc: "No choropleth — boundaries only" },
];

function scale(v: number | undefined, min: number, max: number, log = false): string {
  if (v === undefined || v === null || Number.isNaN(v)) return "#141a16";
  let t = (v - min) / (max - min);
  if (log) t = Math.log10(Math.max(1, v / min)) / Math.log10(max / min);
  t = Math.max(0, Math.min(1, t));
  const stops: [number, number, number][] = [
    [24, 34, 28], [40, 82, 62], [140, 122, 70], [186, 118, 62], [190, 88, 60],
  ];
  const x = t * (stops.length - 1);
  const i = Math.min(Math.floor(x), stops.length - 2);
  const f = x - i;
  const a = stops[i], b = stops[i + 1];
  const m = (k: number) => Math.round(a[k] + (b[k] - a[k]) * f);
  return `rgb(${m(0)},${m(1)},${m(2)})`;
}

function colorFor(mode: Mode, p: DistrictProps): string {
  if (mode === "region") return p.region === "KP" ? "#2e7d5b" : p.region === "GB" ? "#d6ad58" : "#c97a5a";
  if (mode === "plain") return "#1a221c";
  if (mode === "election") {
    if (!p.election2024) return "#1a221c";
    const w = p.winnerParty2024 ?? "IND";
    const meta = PARTY_META[w] ?? PARTY_META.IND;
    const seats = p.election2024.seats || 1;
    const won = (p.election2024 as unknown as Record<string, number>)[w] ?? 0;
    const alpha = 0.4 + 0.55 * (won / seats);
    return hexWithAlpha(meta.color, alpha);
  }
  if (mode === "pop") return scale(p.pop2023 ?? p.pop2017 ?? undefined, 20000, 4333770);
  if (mode === "density") return scale(p.density ?? undefined, 10, 1500, true);
  if (mode === "literacy") return scale(p.literacy ?? undefined, 15, 80);
  if (mode === "growth") return scale(p.growth1998_2023 ?? undefined, 20, 300);
  return "#1a221c";
}

function hexWithAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function MapTab() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("election");
  const [selected, setSelected] = useState<DistrictProps | null>(null);
  const [showCities, setShowCities] = useState(true);
  const [showInfra, setShowInfra] = useState(true);
  const [regionFilter, setRegionFilter] = useState<"ALL" | "KP" | "GB" | "AJK">("ALL");
  const [hover, setHover] = useState<{ p: DistrictProps; x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState({ districts: 0, cities: 0, infra: 0 });

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const regionFilterRef = useRef(regionFilter);
  regionFilterRef.current = regionFilter;
  const renderRef = useRef<(() => void) | null>(null);
  const layerRefs = useRef<{
    city?: import("leaflet").LayerGroup | null;
    infra?: import("leaflet").LayerGroup | null;
    map?: import("leaflet").Map | null;
    sync?: () => void;
  }>({});
  const labelLayerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const cityRebuildRef = useRef<(() => void) | null>(null);

  // main init
  useEffect(() => {
    let cancelled = false;
    let map: import("leaflet").Map | null = null;
    let districtLayer: import("leaflet").GeoJSON | null = null;
    let labelLayer: import("leaflet").LayerGroup | null = null;

    (async () => {
      try {
        const L = (await import("leaflet")).default;
        if (cancelled || !containerRef.current) return;

        map = L.map(containerRef.current, { minZoom: 6, maxZoom: 14, zoomControl: true });
        map.setView([35.2, 72.6], 7);
        // district labels only appear at zoom >= 7
        map.on("zoomend", updateLabelZoom);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 14,
          attribution: "© OpenStreetMap contributors",
        }).addTo(map);

        const [districts, cityData, infraData] = await Promise.all([
          fetchJson<GeoFC>("/data/geo/northern_districts.geojson"),
          fetchJson<CityFC>("/data/geo/cities.geojson").catch(() => null),
          fetchJson<InfraFC>("/data/geo/infra.geojson").catch(() => null),
        ]);
        if (cancelled) return;
        setCounts({ districts: districts.features.length, cities: cityData?.features.length ?? 0, infra: infraData?.features.length ?? 0 });

        const render = () => {
          const m = modeRef.current;
          const filter = regionFilterRef.current;
          if (!map) return;
          if (districtLayer) map.removeLayer(districtLayer);
          if (labelLayer) map.removeLayer(labelLayer);

          const feats =
            filter === "ALL" ? districts.features : districts.features.filter((f) => f.properties.region === filter);

          districtLayer = L.geoJSON({ type: "FeatureCollection", features: feats } as unknown as GeoJSON.GeoJsonObject, {
            style: (f) => {
              const p = (f as GeoJSON.Feature).properties as DistrictProps;
              return {
                fillColor: colorFor(m, p),
                fillOpacity: m === "plain" ? 0.18 : 0.74,
                color: p.region === "GB" ? "#8a6d2f" : "#3a463d",
                weight: p.region === "GB" ? 1.5 : 1,
              };
            },
            onEachFeature: (f, layer) => {
              const p = (f as GeoJSON.Feature).properties as DistrictProps;
              layer.on("click", () => setSelected(p));
              layer.on("mouseover", (e) => {
                (e.target as import("leaflet").Path).setStyle({ weight: 2.4, color: "#d6ad58" });
                const ev = (e as import("leaflet").LeafletMouseEvent).originalEvent;
                const rect = containerRef.current?.getBoundingClientRect();
                if (rect && ev) {
                  setHover({
                    p,
                    x: Math.min(ev.clientX - rect.left + 14, Math.max(8, rect.width - 244)),
                    y: Math.min(ev.clientY - rect.top + 12, Math.max(8, rect.height - 160)),
                  });
                }
              });
              layer.on("mouseout", (e) => {
                districtLayer?.resetStyle(e.target as import("leaflet").Path);
                setHover(null);
              });
            },
          }).addTo(map);

          labelLayer = L.layerGroup();
          for (const f of feats) {
            if (f.labelPoint && (m === "election" || m === "region" || m === "pop")) {
              const p = f.properties;
              const txt = m === "election" && p.election2024 ? `${p.name} · ${PARTY_META[p.winnerParty2024 ?? "IND"]?.short ?? ""}` : p.name;
              L.marker(f.labelPoint as [number, number], {
                interactive: false,
                icon: L.divIcon({ className: "district-label", html: txt }),
              }).addTo(labelLayer);
            }
          }
          labelLayerRef.current = labelLayer;
          updateLabelZoom();
        };
        renderRef.current = render;
        render();

        const buildCityLayer = (filter: string) => {
          const g = L.layerGroup();
          if (cityData) {
            for (const f of cityData.features) {
              if (filter !== "ALL" && (f.properties.region ?? "") !== filter) continue;
              const p = f.properties;
              L.circleMarker([p.lat, p.lng], {
                radius: p.pop2023 && p.pop2023 > 500000 ? 8 : p.pop2023 && p.pop2023 > 100000 ? 6 : 4.5,
                color: "#d6ad58", weight: 1.4, fillColor: "#0c110e", fillOpacity: 0.85,
              })
                .bindPopup(
                  `<b>${p.name}</b>${p.region ? ` <span style="color:#9aa69b">(${p.region})</span>` : ""}` +
                  (p.pop2023 ? `<br>Population 2023: <b>${p.pop2023.toLocaleString()}</b>` : "") +
                  `<br><span style="color:#5f6d60;font-size:10px">${p.confidence ?? ""}</span>`
                )
                .addTo(g);
            }
          }
          return g;
        };

        const cityLayer = buildCityLayer(regionFilterRef.current);

        const infraLayer = L.layerGroup();
        if (infraData) {
          for (const f of infraData.features) {
            const p = f.properties as Record<string, unknown>;
            const [lng, lat] = f.geometry.coordinates;
            L.marker([lat, lng], {
              icon: L.divIcon({
                className: "",
                html: `<div style="width:11px;height:11px;border:1.6px solid #e0be73;background:#121814;transform:rotate(45deg);box-shadow:0 0 6px rgba(214,173,88,.6)"></div>`,
                iconSize: [12, 12],
              }),
            })
              .bindPopup(
                `<b>${p.Asset}</b><br><span style="color:#9aa69b">${p.Type}</span>` +
                `<br><span style="color:#4e9c6f;font-size:10.5px">status: ${p.Status}</span><br>${p["Verified facts"] ?? ""}` +
                `<br><span style="color:#5f6d60;font-size:10px">source: ${p.Source} · verified ${p["Last verified"]}</span>`
              )
              .addTo(infraLayer);
          }
        }

        cityRebuildRef.current = () => {
          if (!map) return;
          const old = layerRefs.current.city;
          if (old) map.removeLayer(old);
          layerRefs.current.city = buildCityLayer(regionFilterRef.current);
        };

        layerRefs.current = { map, city: cityLayer, infra: infraLayer };
        syncLayers();
        setReady(true);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();

    function syncLayers() {
      const { map, city, infra } = layerRefs.current;
      if (!map || !city || !infra) return;
      if (showCities && !map.hasLayer(city)) city.addTo(map);
      if (!showCities && map.hasLayer(city)) map.removeLayer(city);
      if (showInfra && !map.hasLayer(infra)) infra.addTo(map);
      if (!showInfra && map.hasLayer(infra)) map.removeLayer(infra);
    }
    layerRefs.current.sync = syncLayers;

    // labels visible only at zoom >= 7
    function updateLabelZoom() {
      if (!map) return;
      const ll = labelLayerRef.current;
      if (!ll) return;
      if (map.getZoom() >= 7) {
        if (!map.hasLayer(ll)) ll.addTo(map);
      } else if (map.hasLayer(ll)) {
        map.removeLayer(ll);
      }
    }

    return () => {
      cancelled = true;
      renderRef.current = null;
      cityRebuildRef.current = null;
      labelLayerRef.current = null;
      if (map) map.remove();
    };
  }, []);

  // re-render choropleth when mode changes
  useEffect(() => {
    renderRef.current?.();
  }, [mode]);

  // sync marker layer visibility
  useEffect(() => {
    layerRefs.current.sync?.();
  }, [showCities, showInfra]);

  // province filter: re-render district polygons + rebuild settlement markers
  useEffect(() => {
    renderRef.current?.();
    cityRebuildRef.current?.();
    layerRefs.current.sync?.();
  }, [regionFilter]);

  const meta = MODES.find((m) => m.id === mode)!;

  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-4">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Province filter">
          {(["ALL", "KP", "GB", "AJK"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRegionFilter(r)}
              aria-pressed={regionFilter === r}
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-[12px] border transition-colors ${
                regionFilter === r
                  ? "border-[#d6ad58] text-[#d6ad58] bg-[#1a221c] font-semibold"
                  : "border-[#26302a] text-[#9aa69b] hover:text-[#edf2ec] hover:bg-[#121814]"
              }`}
            >
              {r === "ALL" ? "All provinces" : r}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Map layer selector">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`px-3 py-1.5 rounded-lg text-[12px] border transition-colors ${
                mode === m.id
                  ? "border-[#d6ad58] text-[#d6ad58] bg-[#1a221c] font-semibold"
                  : "border-[#26302a] text-[#9aa69b] hover:text-[#edf2ec] hover:bg-[#121814]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="font-data text-[10.5px] text-[#7d8a7f]">{meta.desc}</div>
          <div className="flex gap-3 text-[11.5px]">
            <label className="flex items-center gap-1.5 cursor-pointer text-[#9aa69b]">
              <input type="checkbox" checked={showCities} onChange={(e) => setShowCities(e.target.checked)} className="accent-[#d6ad58]" /> settlements
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-[#9aa69b]">
              <input type="checkbox" checked={showInfra} onChange={(e) => setShowInfra(e.target.checked)} className="accent-[#d6ad58]" /> infrastructure
            </label>
          </div>
        </div>
        <div
          className="relative border border-[#26302a] rounded-xl overflow-hidden"
          style={{ height: 560 }}
          onMouseLeave={() => setHover(null)}
        >
          <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />
          {hover && (
            <div
              className="absolute z-[950] pointer-events-none w-56 border border-[#3a463d] bg-[#121814]/95 backdrop-blur rounded-lg shadow-xl p-3"
              style={{ left: hover.x, top: hover.y }}
              role="status"
            >
              <div className="font-display text-[15px] leading-tight">{hover.p.name}</div>
              <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">
                {hover.p.region} · {hover.p.division}
              </div>
              <dl className="mt-1.5 space-y-0.5 text-[10.5px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7d8a7f]">Pop 2023</dt>
                  <dd className="font-data">
                    {hover.p.pop2023 ? fmtNum(hover.p.pop2023) : hover.p.pop2017 ? `${fmtNum(hover.p.pop2017)} (2017)` : "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7d8a7f]">Literacy</dt>
                  <dd className="font-data">{hover.p.literacy != null ? `${hover.p.literacy}%` : "—"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7d8a7f]">2024 winner</dt>
                  <dd
                    className="font-data"
                    style={{ color: (PARTY_META[hover.p.winnerParty2024 ?? "IND"] ?? PARTY_META.IND).color }}
                  >
                    {hover.p.winnerParty2024
                      ? (PARTY_META[hover.p.winnerParty2024]?.short ?? hover.p.winnerParty2024)
                      : "n/a"}
                  </dd>
                </div>
              </dl>
            </div>
          )}
          <div
            className="absolute top-2.5 right-2.5 z-[900] font-data text-[9px] tracking-wider text-[#9aa69b] border border-[#26302a] bg-[#0c110e]/90 backdrop-blur rounded px-2 py-1 pointer-events-none"
            aria-label="Data currency stamp"
          >
            DATA AS OF 17 DEC 2026 · SOURCES LIVE-VERIFIED
          </div>
          <div
            className="absolute bottom-3 left-3 z-[900] hidden md:block border border-[#26302a] bg-[#0c110e]/90 backdrop-blur rounded-lg p-3 w-48"
            aria-label="Map legend"
          >
            <div className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[#d6ad58] mb-1.5">Legend</div>
            <div className="space-y-0.5">
              {["PTI", "JUI_F", "PML_N", "PPP", "PTI_P", "ANP", "IND"].map((k) => (
                <div key={k} className="flex items-center gap-2 text-[10px] text-[#9aa69b]">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: (PARTY_META[k] ?? PARTY_META.IND).color }} />
                  {(PARTY_META[k] ?? PARTY_META.IND).short}
                </div>
              ))}
            </div>
            <div className="mt-2 pt-2 border-t border-[#1a221c] space-y-0.5">
              <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">regions</div>
              {Object.entries(REGION_COLORS).map(([k, c]) => (
                <div key={k} className="flex items-center gap-2 text-[10px] text-[#9aa69b]">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: c }} />
                  {k}
                </div>
              ))}
            </div>
          </div>
          {!ready && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0c110e]/80">
              <div className="font-data text-[12px] text-[#d6ad58] animate-pulse">loading GIS layers…</div>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0c110e] text-[12px] text-[#b3543c] font-data px-6 text-center">
              map error: {error}
            </div>
          )}
        </div>
        <p className="text-[10.5px] text-[#5f6d60] leading-snug">
          Basemap © OpenStreetMap contributors · boundaries UN OCHA COD-AB current admin-3 (36 KP + 14 GB + 10 AJK units) ·
          districts created Oct 2025 (Allai, Central Dir, Upper/Lower Swat, Paharpur) are not yet in COD-AB and appear in the Districts tab ·
          {ready ? ` ${counts.districts} polygons · ${counts.cities} settlements · ${counts.infra} verified infrastructure landmarks` : " loading…"}
        </p>
      </div>

      <aside className="border border-[#26302a] bg-[#121814] rounded-xl p-4 h-fit lg:sticky lg:top-28 max-h-[620px] overflow-y-auto scroll-slim">
        {selected ? (
          <DistrictPanel p={selected} onClose={() => setSelected(null)} />
        ) : (
          <div className="text-[12.5px] text-[#7d8a7f] leading-relaxed">
            <div className="font-display text-lg text-[#edf2ec] mb-2">District inspector</div>
            Click any district to open its intelligence profile: census series 1998→2023, literacy, area, and the 2024
            general-election seat split (KP). Toggle cities and infrastructure layers above.
            <div className="mt-4 border-t border-[#26302a] pt-3">
              <div className="font-data text-[10px] text-[#7d8a7f] uppercase tracking-wider mb-2">Party legend</div>
              {["PTI", "JUI_F", "PML_N", "PPP", "PTI_P", "ANP", "IND"].map((k) => (
                <div key={k} className="flex items-center gap-2 text-[11px] text-[#9aa69b] py-0.5">
                  <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: (PARTY_META[k] ?? PARTY_META.IND).color }} />
                  {(PARTY_META[k] ?? PARTY_META.IND).label}
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

function DistrictPanel({ p, onClose }: { p: DistrictProps; onClose: () => void }) {
  const el = p.election2024;
  return (
    <div>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-xl">{p.name}</h3>
          <div className="font-data text-[10.5px] text-[#7d8a7f]">
            {p.region} · {p.division} · {p.pcode}
          </div>
        </div>
        <button onClick={onClose} className="text-[#7d8a7f] hover:text-[#edf2ec] text-lg leading-none" aria-label="Close">✕</button>
      </div>
      <dl className="mt-4 space-y-1.5 text-[12px]">
        <Row k="Population 2023" v={p.pop2023 ? fmtNum(p.pop2023) : p.pop2017 ? `${fmtNum(p.pop2017)} (2017)` : "—"} />
        {p.pop2017 && p.pop2023 ? <Row k="Population 2017" v={fmtNum(p.pop2017)} /> : null}
        {p.pop1998 ? <Row k="Population 1998" v={fmtNum(p.pop1998)} /> : null}
        {p.growth1998_2023 !== undefined && p.growth1998_2023 !== null ? <Row k="Growth 1998→2023" v={`+${p.growth1998_2023}%`} /> : null}
        <Row k="Density" v={p.density ? `${p.density} /km²` : "—"} />
        <Row k="Literacy" v={p.literacy ? `${p.literacy}%` : "—"} />
        <Row k="Area" v={p.areaKm2 ? `${fmtNum(Math.round(p.areaKm2))} km²` : p.areaKm2Wiki ? `${fmtNum(p.areaKm2Wiki)} km²` : "—"} />
        <Row k="Headquarters" v={p.hq ?? "—"} />
        {p.tehsils ? <Row k="Tehsils" v={String(p.tehsils)} /> : null}
      </dl>
      {el && (
        <div className="mt-4 border-t border-[#26302a] pt-3">
          <div className="font-data text-[10px] text-[#7d8a7f] uppercase tracking-wider mb-2">General Election 2024 — district seats</div>
          <div className="space-y-1">
            {Object.entries(el)
              .filter(([k]) => k !== "seats" && (el as unknown as Record<string, number>)[k] > 0)
              .sort((a, b) => (b[1] as number) - (a[1] as number))
              .map(([k, v]) => {
                const pm = PARTY_META[k] ?? PARTY_META.IND;
                const pct = Math.round(((v as number) / el.seats) * 100);
                return (
                  <div key={k} className="flex items-center gap-2 text-[11.5px]">
                    <span className="w-14 shrink-0" style={{ color: pm.color }}>{pm.short}</span>
                    <div className="flex-1 h-2 bg-[#1a221c] rounded-sm overflow-hidden">
                      <div className="h-full rounded-sm" style={{ width: `${pct}%`, background: pm.color }} />
                    </div>
                    <span className="font-data w-16 text-right text-[#c3cdc2]">{v as number} seat{(v as number) > 1 ? "s" : ""}</span>
                  </div>
                );
              })}
          </div>
          <div className="mt-2 font-data text-[10px] text-[#5f6d60]">
            won by {PARTY_META[p.winnerParty2024 ?? "IND"]?.label ?? "Independents"} · {p.winner2024}
          </div>
        </div>
      )}
      <div className="mt-4 border-t border-[#26302a] pt-3 text-[10.5px] text-[#5f6d60] leading-snug">
        <div><b className="text-[#7d8a7f]">Sources:</b> {p.popSource ?? "—"}</div>
        <div className="mt-1"><b className="text-[#7d8a7f]">Confidence:</b> {p.dataConfidence ?? "—"} · boundaries: {p.src}</div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-[#7d8a7f] shrink-0">{k}</dt>
      <dd className="font-data text-[#edf2ec] text-right">{v}</dd>
    </div>
  );
}
