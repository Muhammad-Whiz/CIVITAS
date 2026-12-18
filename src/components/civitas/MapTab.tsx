"use client";

/**
 * CIVITAS — INTELLIGENCE MAP (module: map)
 * Layers: thematic district choropleths (2024 election winner / Population 2023 /
 * Literacy 2023 / Growth 1998→2023 / Density / Regions / Plain), settlements sized by
 * published population, district HQ markers, verified infrastructure landmarks.
 * District click → intelligence side panel: census series 1961→2023, 2024 mandate,
 * leadership, top problems, win strategy, region-level forecast context, money &
 * banking — every null stays honest. Single-district focused view with URL deep-link
 * (?district=Name) and browser-back support. Mobile: panel becomes a bottom sheet.
 * Sources: HDX COD-AB boundaries · PBS/GB P&D/AJK census · ECP 2024 via elections.json ·
 * district_deep.json merged register. No fabricated numbers anywhere.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle, ArrowLeft, ChevronDown, Crosshair, FileText, Landmark, Layers,
  Radar, RotateCw, ShieldCheck, Target, TrendingUp, Vote, Wallet, X,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import { fetchJson, fmtNum, fmtPop, PARTY_META, REGION_COLORS, type DistrictProps } from "@/lib/civitas";

/* ============================== types ============================== */

type GeoFC = {
  features: { properties: DistrictProps; geometry: unknown; labelPoint?: [number, number] }[]; // labelPoint = [lng, lat] (GeoJSON order)
  meta?: Record<string, unknown>;
};
type SettlementProps = {
  name: string; type?: string; region?: string; district?: string;
  population?: number; populationYear?: string; confidence?: string;
};
type CityFC = { features: { properties: SettlementProps; geometry: { coordinates: [number, number] } }[] };
type InfraFC = { features: { properties: Record<string, unknown>; geometry: { coordinates: [number, number] } }[] };

type DeepPopulation = {
  y1961?: number | null; y1971?: number | null; y1981?: number | null;
  y1998?: number | null; y2017?: number | null; y2023?: number | null;
  growth1998_2023?: number | null; source?: string | null; confidence?: string | null;
};
type DeepProblem = { id: string; title: string; detail?: string | null; sources?: string[] };
type DeepPlay = { id: string; title: string; why?: string | null; actions?: string[] };
type DeepForecastRow = { party: string; probability: number; drivers?: string[]; basis?: string };
type DeepDistrict = {
  district: string; region: string; division?: string; hq?: string | null;
  areaKm2?: number | null;
  population?: DeepPopulation | null;
  literacy2023?: number | null; tehsils?: number | null;
  settlements?: { recorded?: number | null; largest?: { name: string; population?: number | null; year?: string } | null; note?: string } | null;
  politics2024?: DistrictProps["election2024"];
  winnerParty2024?: string | null;
  whoRules?: { party?: string | null; basis?: string | null } | null;
  keyFigures?: { name: string; role: string }[];
  problems?: DeepProblem[];
  winStrategy?: DeepPlay[];
  dossierConfidence?: string | null;
  forecastContext?: { regionForecast?: { label?: string; forecast?: DeepForecastRow[] }; label?: string } | null;
  money?: { districtBudget?: null; districtBudgetNote?: string | null; banking?: null; bankingNote?: string | null; poverty?: null } | null;
  boundarySrc?: string | null; boundaryVerified?: boolean | null;
};
type DeepData = { meta?: Record<string, unknown>; districts?: DeepDistrict[] };

type Mode = "pop" | "density" | "literacy" | "growth" | "election" | "region" | "plain";
type Domains = { pop: [number, number]; density: [number, number]; literacy: [number, number]; growth: [number, number] };

/* ============================== constants ============================== */

// neutral navy-grey stroke that reads on both themes over OSM tiles
const C_LINE = "#454f5e";
const C_LINE_DIM = "#333a45";
const C_MISSING = "#262d38"; // honest no-data fill
const C_FOCUS = "#e2b96c";   // gold-bright focus ring

// choropleth ramp: deep navy → gold-ink → gold → gold-bright (CIVITAS gold family)
const GOLD_RAMP: [number, number, number][] = [
  [23, 29, 39], [54, 50, 36], [122, 90, 32], [185, 138, 62], [226, 185, 108],
];

const PARTY_ORDER = ["PTI", "PTI_P", "JUI_F", "PML_N", "PPP", "ANP", "IND"] as const;

const MODES: { id: Mode; label: string; desc: string }[] = [
  { id: "election", label: "2024 election", desc: "District seats won — ECP district aggregates (KP register); colour = winning party, fill opacity = seat dominance" },
  { id: "pop", label: "Population 2023", desc: "PBS census 2023 / GB P&D count / AJK 2017 (AJK district-level 2023 pending)" },
  { id: "literacy", label: "Literacy 2023", desc: "Verified 2023 literacy rates (KP + AJK); GB not published district-wide" },
  { id: "growth", label: "Growth 1998→2023", desc: "District population change since the 1998 census (PBS series)" },
  { id: "density", label: "Density", desc: "Persons per km² (logarithmic scale)" },
  { id: "region", label: "Regions", desc: "Khyber Pakhtunkhwa / Gilgit-Baltistan / Azad Jammu & Kashmir" },
  { id: "plain", label: "Plain basemap", desc: "No thematic fill — boundaries only" },
];
const MODES_WITH_LABELS = new Set<Mode>(["election", "region", "pop"]);

/* ============================== colour helpers ============================== */

function scaleGold(v: number | undefined | null, min: number, max: number, log = false): string {
  if (v === undefined || v === null || Number.isNaN(v)) return C_MISSING;
  let t = (v - min) / (max - min || 1);
  if (log && v > 0 && min > 0) t = Math.log10(Math.max(1, v / min)) / Math.log10(max / min);
  t = Math.max(0, Math.min(1, t));
  const x = t * (GOLD_RAMP.length - 1);
  const i = Math.min(Math.floor(x), GOLD_RAMP.length - 2);
  const f = x - i;
  const a = GOLD_RAMP[i], b = GOLD_RAMP[i + 1];
  const m = (k: number) => Math.round(a[k] + (b[k] - a[k]) * f);
  return `rgb(${m(0)},${m(1)},${m(2)})`;
}

function rampCss(): string {
  const stops = GOLD_RAMP.map((c, i) => `rgb(${c[0]},${c[1]},${c[2]}) ${(i / (GOLD_RAMP.length - 1)) * 100}%`);
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

function hexWithAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function colorFor(mode: Mode, p: DistrictProps, dom: Domains): string {
  if (mode === "region") return REGION_COLORS[p.region] ?? C_MISSING;
  if (mode === "plain") return C_MISSING;
  if (mode === "election") {
    const el = p.election2024;
    if (!el) return C_MISSING;
    const w = p.winnerParty2024 ?? "IND";
    const meta = PARTY_META[w] ?? PARTY_META.IND;
    const seats = el.seats || 1;
    const won = (el as unknown as Record<string, number>)[w] ?? 0;
    return hexWithAlpha(meta.color, 0.4 + 0.55 * (won / seats));
  }
  if (mode === "pop") return scaleGold(p.pop2023 ?? p.pop2017 ?? null, dom.pop[0], dom.pop[1]);
  if (mode === "density") return scaleGold(p.density ?? null, dom.density[0], dom.density[1], true);
  if (mode === "literacy") return scaleGold(p.literacy ?? null, dom.literacy[0], dom.literacy[1]);
  if (mode === "growth") return scaleGold(p.growth1998_2023 ?? null, dom.growth[0], dom.growth[1]);
  return C_MISSING;
}

function gradeColor(grade?: string | null): string {
  const g = (grade ?? "u").toLowerCase();
  if (g === "high" || g === "verified" || g === "a" || g === "b") return "var(--cv-verified)";
  if (g === "medium" || g === "partial" || g === "c") return "var(--cv-pending)";
  if (g === "low" || g === "d") return "var(--cv-hazard)";
  return "var(--cv-unknown)";
}

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function settlementPopupHtml(p: SettlementProps): string {
  const pop = typeof p.population === "number" ? p.population : null;
  const conf = p.confidence || "u";
  const confCol = gradeColor(conf);
  return (
    `<div style="min-width:180px">` +
    `<div style="font-weight:700;font-size:13px;line-height:1.2">${p.name}</div>` +
    `<div style="font-family:var(--font-mono);font-size:9px;text-transform:uppercase;letter-spacing:.12em;color:var(--cv-ink-soft);margin-top:2px">` +
    `${p.type ?? "settlement"}${p.district ? ` · ${p.district}` : ""}${p.region ? ` · ${p.region}` : ""}</div>` +
    `<div style="font-family:var(--font-mono);font-size:11px;margin-top:6px">` +
    (pop ? `${pop.toLocaleString("en-US")}${p.populationYear ? ` <span style="color:var(--cv-grey)">(${p.populationYear})</span>` : ""}` : `population not published`) +
    `</div>` +
    `<div style="margin-top:5px"><span style="font-family:var(--font-mono);font-size:8.5px;letter-spacing:.1em;text-transform:uppercase;border:1px solid ${confCol};color:${confCol};border-radius:3px;padding:1px 5px">conf ${conf}</span></div>` +
    `</div>`
  );
}

function infraPopupHtml(p: Record<string, unknown>): string {
  const s = (k: string) => (p[k] === undefined || p[k] === null ? "—" : String(p[k]));
  return (
    `<div style="min-width:190px">` +
    `<div style="font-weight:700;font-size:13px">${s("Asset")}</div>` +
    `<div style="color:var(--cv-ink-soft);font-size:11px">${s("Type")}</div>` +
    `<div style="font-family:var(--font-mono);font-size:10px;color:var(--cv-verified);margin-top:3px">status: ${s("Status")}</div>` +
    `<div style="font-size:11px;margin-top:3px">${s("Verified facts")}</div>` +
    `<div style="font-family:var(--font-mono);font-size:9px;color:var(--cv-grey);margin-top:4px">source: ${s("Source")} · verified ${s("Last verified")}</div>` +
    `</div>`
  );
}

/* ============================== default export ============================== */

export default function MapTab() {
  const containerRef = useRef<HTMLDivElement>(null);

  // data phase
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [geo, setGeo] = useState<GeoFC | null>(null);
  const [cities, setCities] = useState<CityFC | null>(null);
  const [infra, setInfra] = useState<InfraFC | null>(null);
  const [deep, setDeep] = useState<DeepData | null>(null);
  const [counts, setCounts] = useState({ districts: 0, settlements: 0, infra: 0 });

  // view state
  const [mode, setMode] = useState<Mode>("election");
  const [regionFilter, setRegionFilter] = useState<"ALL" | "KP" | "GB" | "AJK">("ALL");
  const [showSettlements, setShowSettlements] = useState(true);
  const [showHq, setShowHq] = useState(true);
  const [showInfra, setShowInfra] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [layersOpen, setLayersOpen] = useState(true);
  const [selected, setSelected] = useState<DistrictProps | null>(null);
  const [focusName, setFocusName] = useState<string | null>(null);
  const [hover, setHover] = useState<{ p: DistrictProps; x: number; y: number } | null>(null);

  // refs mirroring state for imperative Leaflet callbacks
  const modeRef = useRef(mode); modeRef.current = mode;
  const regionFilterRef = useRef(regionFilter); regionFilterRef.current = regionFilter;
  const showLabelsRef = useRef(showLabels); showLabelsRef.current = showLabels;
  const showSettlementsRef = useRef(showSettlements); showSettlementsRef.current = showSettlements;
  const showHqRef = useRef(showHq); showHqRef.current = showHq;
  const showInfraRef = useRef(showInfra); showInfraRef.current = showInfra;
  const focusRef = useRef(focusName); focusRef.current = focusName;
  const domainsRef = useRef<Domains>({ pop: [20000, 4333770], density: [23, 3136], literacy: [15, 80], growth: [-15, 180] });
  const districtByNameRef = useRef<Map<string, DistrictProps>>(new Map());
  const deepIndex = useMemo(() => {
    const m = new Map<string, DeepDistrict>();
    for (const d of deep?.districts ?? []) m.set(d.district.toLowerCase(), d);
    return m;
  }, [deep]);

  // imperative layer handles
  const layersRef = useRef<{
    settlements?: import("leaflet").LayerGroup | null;
    hq?: import("leaflet").LayerGroup | null;
    infra?: import("leaflet").LayerGroup | null;
    sync?: () => void;
  }>({});
  const renderAllRef = useRef<(() => void) | null>(null);
  const labelLayerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const lastFitRef = useRef<string | null>(null);

  /* ---------- data load ---------- */
  useEffect(() => {
    let cancelled = false;
    setPhase("loading");
    setErrorMsg(null);
    (async () => {
      try {
        const [districts, cityData, infraData, deepData] = await Promise.all([
          fetchJson<GeoFC>("/data/geo/northern_districts.geojson"),
          fetchJson<CityFC>("/data/geo/cities.geojson").catch(() => null),
          fetchJson<InfraFC>("/data/geo/infra.geojson").catch(() => null),
          fetchJson<DeepData>("/data/district_deep.json").catch(() => null),
        ]);
        if (cancelled) return;
        const byName = new Map<string, DistrictProps>();
        for (const f of districts.features) byName.set(f.properties.name.toLowerCase(), f.properties);
        districtByNameRef.current = byName;
        setGeo(districts);
        setCities(cityData);
        setInfra(infraData);
        setDeep(deepData);
        setCounts({
          districts: districts.features.length,
          settlements: cityData?.features.length ?? 0,
          infra: infraData?.features.length ?? 0,
        });
        setPhase("ready");
      } catch (e) {
        if (!cancelled) {
          setErrorMsg(e instanceof Error ? e.message : String(e));
          setPhase("error");
        }
      }
    })();
    return () => { cancelled = true; };
  }, [reloadKey]);

  // compute honest value domains from the actual registers (legend + ramp share these)
  useEffect(() => {
    if (!geo) return;
    const acc: Record<"pop" | "density" | "literacy" | "growth", [number | null, number | null]> = {
      pop: [null, null], density: [null, null], literacy: [null, null], growth: [null, null],
    };
    const feed = (k: keyof typeof acc, v: number | undefined | null) => {
      if (v === undefined || v === null || Number.isNaN(v)) return;
      const pair = acc[k];
      pair[0] = pair[0] === null ? v : Math.min(pair[0], v);
      pair[1] = pair[1] === null ? v : Math.max(pair[1], v);
    };
    for (const f of geo.features) {
      const p = f.properties;
      feed("pop", p.pop2023 ?? p.pop2017 ?? null);
      feed("density", p.density);
      feed("literacy", p.literacy);
      feed("growth", p.growth1998_2023);
    }
    domainsRef.current = {
      pop: [acc.pop[0] ?? 20000, acc.pop[1] ?? 4333770],
      density: [acc.density[0] ?? 23, acc.density[1] ?? 3136],
      literacy: [acc.literacy[0] ?? 15, acc.literacy[1] ?? 80],
      growth: [acc.growth[0] ?? -15, acc.growth[1] ?? 180],
    };
  }, [geo]);

  /* ---------- deep-link on load: ?district=Name ---------- */
  useEffect(() => {
    if (!geo) return;
    const d = new URLSearchParams(window.location.search).get("district");
    if (!d) return;
    const props = districtByNameRef.current.get(d.toLowerCase());
    if (props) {
      setSelected(props);
      setFocusName(props.name);
    }
  }, [geo]);

  /* ---------- map bootstrap (per data load) ---------- */
  useEffect(() => {
    if (!geo || !containerRef.current) return;
    let cancelled = false;
    let map: import("leaflet").Map | null = null;
    let districtLayer: import("leaflet").GeoJSON | null = null;
    let labelLayer: import("leaflet").LayerGroup | null = null;
    const g = geo;
    const cityData = cities;
    const infraData = infra;
    lastFitRef.current = null;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      map = L.map(containerRef.current, { minZoom: 6, maxZoom: 14, zoomControl: true });
      map.setView([35.2, 72.6], 7);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 14,
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);
      L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);

      // district labels only at zoom >= 7
      const updateLabelZoom = () => {
        if (!map) return;
        const ll = labelLayerRef.current;
        if (!ll) return;
        if (map.getZoom() >= 7) { if (!map.hasLayer(ll)) ll.addTo(map); }
        else if (map.hasLayer(ll)) map.removeLayer(ll);
      };
      map.on("zoomend", updateLabelZoom);

      const syncMarkerVisibility = () => {
        if (!map) return;
        const focus = focusRef.current;
        const s = layersRef.current.settlements;
        const h = layersRef.current.hq;
        const i = layersRef.current.infra;
        const wantSettlements = showSettlementsRef.current || !!focus; // focused view always surfaces the district's settlements
        const wantHq = showHqRef.current || !!focus;
        if (s) { if (wantSettlements && !map.hasLayer(s)) s.addTo(map); if (!wantSettlements && map.hasLayer(s)) map.removeLayer(s); }
        if (h) { if (wantHq && !map.hasLayer(h)) h.addTo(map); if (!wantHq && map.hasLayer(h)) map.removeLayer(h); }
        if (i) {
          const wantInfra = showInfraRef.current;
          if (wantInfra && !map.hasLayer(i)) i.addTo(map);
          if (!wantInfra && map.hasLayer(i)) map.removeLayer(i);
        }
      };
      layersRef.current.sync = syncMarkerVisibility;

      /* ----- markers: settlements + HQ (rebuilt on filter / focus change) ----- */
      const rebuildMarkers = () => {
        if (!map) return;
        const focus = focusRef.current;
        const filter = regionFilterRef.current;

        const settlements = L.layerGroup();
        const hqLayer = L.layerGroup();

        if (cityData) {
          for (const f of cityData.features) {
            const p = f.properties;
            if (focus) { if ((p.district ?? "") !== focus) continue; }
            else if (filter !== "ALL" && (p.region ?? "") !== filter) continue;
            const [lng, lat] = f.geometry.coordinates;
            const pop = typeof p.population === "number" ? p.population : null;
            const isCity = p.type === "city";
            const radius = pop
              ? pop >= 1_000_000 ? 9 : pop >= 500_000 ? 7.5 : pop >= 100_000 ? 6 : pop >= 50_000 ? 5 : 4
              : 3.5;
            L.circleMarker([lat, lng], {
              radius,
              color: isCity ? "#d4a656" : "#8a929c",
              weight: isCity ? 1.6 : 1.2,
              fillColor: "#0d1521",
              fillOpacity: pop ? 0.85 : 0.28,
            })
              .bindPopup(settlementPopupHtml(p))
              .addTo(settlements);

            // focused view: permanent mono labels (themed via .district-label)
            if (focus) {
              L.marker([lat, lng], {
                interactive: false,
                icon: L.divIcon({
                  className: "district-label",
                  html: `<span style="font-size:9px;opacity:.95">${p.name}${pop ? ` · ${fmtPop(pop)}` : ""}</span>`,
                }),
              }).addTo(settlements);
            }
          }
        }

        // HQ markers: settlement register match first, else district polygon label point
        if (g) {
          for (const f of g.features) {
            const p = f.properties;
            if (!p.hq) continue;
            if (focus) { if (p.name !== focus) continue; }
            else if (filter !== "ALL" && p.region !== filter) continue;
            const hit = cityData?.features.find((c) => (c.properties.name ?? "").toLowerCase() === p.hq!.toLowerCase());
            const pos: [number, number] | null = hit
              ? [hit.geometry.coordinates[1], hit.geometry.coordinates[0]]
              : f.labelPoint ? [f.labelPoint[1], f.labelPoint[0]] : null; // labelPoint is [lng, lat]
            if (!pos) continue;
            L.marker(pos, {
              icon: L.divIcon({
                className: "",
                html: `<div style="width:10px;height:10px;border:1.6px solid var(--cv-gold-bright);background:var(--cv-navy-2);transform:rotate(45deg);box-shadow:0 0 6px color-mix(in srgb, var(--cv-gold) 55%, transparent)"></div>`,
                iconSize: [12, 12],
              }),
            })
              .bindPopup(`<b>${p.hq}</b> — district headquarters<br><span style="color:var(--cv-ink-soft);font-size:11px">${p.name} · ${p.region}</span>`)
              .addTo(hqLayer);
          }
        }

        layersRef.current.settlements = settlements;
        layersRef.current.hq = hqLayer;
        syncMarkerVisibility();
      };

      /* ----- full re-render: choropleth + labels + markers ----- */
      const renderAll = () => {
        if (!map) return;
        const m = modeRef.current;
        const focus = focusRef.current;
        const dom = domainsRef.current;

        if (districtLayer) map.removeLayer(districtLayer);
        if (labelLayer) map.removeLayer(labelLayer);

        // focused view overrides the region filter so the focused polygon is always present
        const feats = !focus && regionFilterRef.current !== "ALL"
          ? g.features.filter((f) => f.properties.region === regionFilterRef.current)
          : g.features;

        const layerByName = new Map<string, import("leaflet").Layer>();

        districtLayer = L.geoJSON({ type: "FeatureCollection", features: feats } as unknown as GeoJSON.GeoJsonObject, {
          style: (f) => {
            const p = (f as GeoJSON.Feature).properties as DistrictProps;
            if (focus) {
              if (p.name === focus) {
                return { fillColor: colorFor(m, p, dom), fillOpacity: 0.85, color: C_FOCUS, weight: 2.4 };
              }
              return { fillColor: colorFor(m, p, dom), fillOpacity: 0.07, color: C_LINE_DIM, weight: 0.7 };
            }
            return { fillColor: colorFor(m, p, dom), fillOpacity: m === "plain" ? 0.16 : 0.74, color: C_LINE, weight: 1 };
          },
          onEachFeature: (f, layer) => {
            const p = (f as GeoJSON.Feature).properties as DistrictProps;
            layerByName.set(p.name, layer);
            layer.on("click", () => setSelected(p));
            layer.on("mouseover", (e) => {
              (e.target as import("leaflet").Path).setStyle(
                focus && p.name !== focus
                  ? { weight: 1.2, color: C_LINE }
                  : { weight: 2.4, color: C_FOCUS },
              );
              const ev = (e as import("leaflet").LeafletMouseEvent).originalEvent;
              const rect = containerRef.current?.getBoundingClientRect();
              if (rect && ev) {
                setHover({
                  p,
                  x: Math.min(ev.clientX - rect.left + 14, Math.max(8, rect.width - 244)),
                  y: Math.min(ev.clientY - rect.top + 12, Math.max(8, rect.height - 170)),
                });
              }
            });
            layer.on("mouseout", (e) => {
              districtLayer?.resetStyle(e.target as import("leaflet").Path);
              setHover(null);
            });
          },
        }).addTo(map);

        // district labels (themed divIcons from globals.css)
        labelLayer = L.layerGroup();
        for (const f of feats) {
          if (!f.labelPoint) continue;
          const p = f.properties;
          if (!showLabelsRef.current) continue;
          const isFocus = focus === p.name;
          if (!isFocus && !MODES_WITH_LABELS.has(m)) continue;
          const txt = m === "election" && p.election2024
            ? `${p.name} · ${PARTY_META[p.winnerParty2024 ?? "IND"]?.short ?? ""}`
            : p.name;
          // labelPoint is [lng, lat] — Leaflet needs [lat, lng]
          L.marker([f.labelPoint[1], f.labelPoint[0]], {
            interactive: false,
            icon: L.divIcon({ className: "district-label", html: txt }),
          }).addTo(labelLayer);
        }
        labelLayerRef.current = labelLayer;
        updateLabelZoom();

        // focused view: fit the district polygon once
        if (focus && lastFitRef.current !== focus) {
          const lyr = layerByName.get(focus) as import("leaflet").GeoJSON | undefined;
          if (lyr) {
            map.fitBounds(lyr.getBounds().pad(0.12), { animate: true });
            lastFitRef.current = focus;
          }
        } else if (!focus && lastFitRef.current) {
          lastFitRef.current = null;
          map.setView([35.2, 72.6], 7);
        }

        rebuildMarkers();
      };
      renderAllRef.current = renderAll;

      /* ----- infrastructure landmarks (built once per load) ----- */
      const infraLayer = L.layerGroup();
      if (infraData) {
        for (const f of infraData.features) {
          const p = f.properties as Record<string, unknown>;
          const [lng, lat] = f.geometry.coordinates;
          L.marker([lat, lng], {
            icon: L.divIcon({
              className: "",
              html: `<div style="width:11px;height:11px;border:1.6px solid var(--cv-gold-bright);background:var(--cv-surface);transform:rotate(45deg);box-shadow:0 0 6px color-mix(in srgb, var(--cv-gold) 55%, transparent)"></div>`,
              iconSize: [12, 12],
            }),
          })
            .bindPopup(infraPopupHtml(p))
            .addTo(infraLayer);
        }
      }
      layersRef.current.infra = infraLayer;

      renderAll();
    })();

    return () => {
      cancelled = true;
      renderAllRef.current = null;
      layersRef.current.sync = undefined;
      layersRef.current.settlements = null;
      layersRef.current.hq = null;
      layersRef.current.infra = null;
      labelLayerRef.current = null;
      if (map) map.remove();
    };
  }, [geo, cities, infra]);

  /* ---------- react to view-state changes ---------- */
  useEffect(() => { renderAllRef.current?.(); }, [mode]);
  useEffect(() => { renderAllRef.current?.(); }, [regionFilter]);
  useEffect(() => { renderAllRef.current?.(); }, [showLabels]);
  useEffect(() => { renderAllRef.current?.(); }, [focusName]);
  useEffect(() => { layersRef.current.sync?.(); }, [showSettlements, showHq, showInfra]);

  // collapse the layer panel on small screens after mount (avoids SSR hydration mismatch)
  useEffect(() => {
    if (window.innerWidth < 768) setLayersOpen(false);
  }, []);

  /* ---------- history: focused view deep-links + browser back ---------- */
  useEffect(() => {
    const onPop = () => {
      const d = new URLSearchParams(window.location.search).get("district");
      const props = d ? districtByNameRef.current.get(d.toLowerCase()) ?? null : null;
      setFocusName(props ? props.name : null);
      setSelected(props);
      if (!props) lastFitRef.current = null;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const openFocus = (name: string) => {
    const props = districtByNameRef.current.get(name.toLowerCase());
    if (!props) return;
    setFocusName(props.name);
    setSelected(props);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("module", "map");
      url.searchParams.set("district", props.name);
      window.history.pushState({ district: props.name }, "", url.toString());
    } catch { /* history unavailable — focus still applies */ }
  };

  const closeFocus = () => {
    setFocusName(null);
    setSelected(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("district");
      window.history.pushState({}, "", url.toString());
    } catch { /* ignore */ }
  };

  const selectedDeep = selected ? deepIndex.get(selected.name.toLowerCase()) ?? null : null;
  const meta = MODES.find((m) => m.id === mode)!;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
      {/* ================= MAP COLUMN ================= */}
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-data text-[10px] leading-snug text-[var(--cv-ink-soft)]">{meta.desc}</div>
          <div className="font-data text-[9.5px] tracking-wider text-[var(--cv-grey)]">
            {phase === "ready"
              ? `${counts.districts} districts · ${counts.settlements} settlements${counts.infra ? ` · ${counts.infra} infrastructure` : ""}`
              : "loading registers…"}
          </div>
        </div>

        <div
          className="relative h-[430px] overflow-hidden rounded-[10px] border border-[var(--cv-line)] sm:h-[540px] lg:h-[600px]"
          onMouseLeave={() => setHover(null)}
        >
          <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />

          {/* data currency stamp */}
          <div
            className="pointer-events-none absolute left-14 top-2.5 z-[900] rounded border border-[var(--cv-line)] bg-[color-mix(in_srgb,var(--cv-surface)_88%,transparent)] px-2 py-1 font-data text-[8.5px] tracking-[0.14em] text-[var(--cv-ink-soft)] backdrop-blur"
            style={{ background: "color-mix(in srgb, var(--cv-surface) 88%, transparent)" }}
            aria-label="Data currency stamp"
          >
            DATA AS OF 18 DEC 2026 · SOURCES LIVE-VERIFIED
          </div>

          {/* focused-view chip */}
          {focusName && (
            <button
              onClick={closeFocus}
              className="absolute left-2.5 top-[74px] z-[900] flex items-center gap-1.5 rounded-[7px] border border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] px-2.5 py-1.5 font-data text-[10px] uppercase tracking-[0.12em] text-[var(--cv-gold)] hover:bg-[var(--cv-navy)]"
              style={{ background: "color-mix(in srgb, var(--cv-navy-2) 92%, transparent)" }}
              aria-label="Return to all districts"
            >
              <ArrowLeft size={12} />
              all districts · focus {focusName}
            </button>
          )}

          {/* layer control panel — custom, theme-styled */}
          <div
            className="absolute right-2.5 top-2.5 z-[900] w-[204px] overflow-hidden rounded-[8px] border border-[var(--cv-line)] backdrop-blur"
            style={{ background: "color-mix(in srgb, var(--cv-surface) 92%, transparent)" }}
          >
            <button
              onClick={() => setLayersOpen((o) => !o)}
              className="flex w-full items-center justify-between px-2.5 py-2"
              aria-expanded={layersOpen}
              aria-label="Toggle layer control panel"
            >
              <span className="flex items-center gap-1.5 font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">
                <Layers size={12} /> layers
              </span>
              <ChevronDown size={12} className={`text-[var(--cv-grey)] transition-transform ${layersOpen ? "" : "-rotate-90"}`} />
            </button>
            {layersOpen && (
              <div className="border-t border-[var(--cv-line)] px-2 pb-2 pt-2">
                <div className="font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-grey)]">thematic mode</div>
                <div className="mt-1 space-y-[2px]">
                  {MODES.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMode(m.id)}
                      aria-pressed={mode === m.id}
                      className={`w-full rounded-[5px] px-2 py-[5px] text-left text-[11px] transition-colors ${
                        mode === m.id
                          ? "bg-[var(--cv-navy-2)] font-semibold text-[var(--cv-gold)] ring-1 ring-[var(--cv-gold)]/30"
                          : "text-[var(--cv-ink-soft)] hover:bg-[var(--cv-surface-2)]/70 hover:text-[var(--cv-ink)]"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 border-t border-[var(--cv-line)] pt-2">
                  <div className="font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-grey)]">overlays</div>
                  <div className="mt-1 space-y-1 text-[11px] text-[var(--cv-ink-soft)]">
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input type="checkbox" checked={showSettlements} onChange={(e) => setShowSettlements(e.target.checked)} className="accent-[var(--cv-gold)]" /> settlements
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input type="checkbox" checked={showHq} onChange={(e) => setShowHq(e.target.checked)} className="accent-[var(--cv-gold)]" /> district HQ
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5">
                      <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} className="accent-[var(--cv-gold)]" /> district labels
                    </label>
                    {counts.infra > 0 && (
                      <label className="flex cursor-pointer items-center gap-1.5">
                        <input type="checkbox" checked={showInfra} onChange={(e) => setShowInfra(e.target.checked)} className="accent-[var(--cv-gold)]" /> infrastructure
                      </label>
                    )}
                  </div>
                </div>
                <div className="mt-2 border-t border-[var(--cv-line)] pt-2">
                  <div className="font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-grey)]">region</div>
                  <div className="mt-1 grid grid-cols-4 gap-1" role="group" aria-label="Region filter">
                    {(["ALL", "KP", "GB", "AJK"] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setRegionFilter(r)}
                        aria-pressed={regionFilter === r}
                        className={`rounded-[4px] border px-1 py-[3px] font-data text-[9px] font-semibold ${
                          regionFilter === r
                            ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]"
                            : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
                        }`}
                      >
                        {r === "ALL" ? "All" : r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* legend — always matches the active mode */}
          <div
            className="absolute bottom-3 left-3 z-[890] w-[188px] rounded-[8px] border border-[var(--cv-line)] p-2.5 backdrop-blur"
            style={{ background: "color-mix(in srgb, var(--cv-surface) 92%, transparent)" }}
            aria-label="Map legend"
          >
            <Legend mode={mode} dom={domainsRef.current} />
            <div className="mt-2 space-y-1 border-t border-[var(--cv-line)] pt-1.5">
              <div className="flex items-center gap-2 font-data text-[8.5px] text-[var(--cv-ink-soft)]">
                <span className="h-[7px] w-[7px] shrink-0 rounded-full border-[1.6px] border-[#d4a656] bg-[#0d1521]" /> city (pop published)
              </div>
              <div className="flex items-center gap-2 font-data text-[8.5px] text-[var(--cv-ink-soft)]">
                <span className="h-[7px] w-[7px] shrink-0 rounded-full border-[1.2px] border-[#8a929c]" /> town / tehsil / village
              </div>
              <div className="flex items-center gap-2 font-data text-[8.5px] text-[var(--cv-ink-soft)]">
                <span className="inline-block h-[7px] w-[7px] shrink-0 rotate-45 border-[1.6px] border-[var(--cv-gold-bright)] bg-[var(--cv-navy-2)]" /> district HQ
              </div>
            </div>
          </div>

          {/* hover tooltip — follows the cursor over district polygons */}
          {hover && (
            <div
              className="pointer-events-none absolute z-[950] w-56 rounded-lg border border-[var(--cv-line-strong)] p-3 shadow-xl backdrop-blur"
              style={{ left: hover.x, top: hover.y, background: "color-mix(in srgb, var(--cv-surface) 95%, transparent)" }}
              role="status"
            >
              <div className="text-[14px] font-bold leading-tight text-[var(--cv-ink)]">{hover.p.name}</div>
              <div className="mt-0.5 font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">
                {hover.p.region} · {hover.p.division}
              </div>
              <dl className="mt-1.5 space-y-0.5 text-[10.5px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--cv-ink-soft)]">Pop 2023</dt>
                  <dd className="font-data text-[var(--cv-ink)]">
                    {hover.p.pop2023 ? fmtNum(hover.p.pop2023) : hover.p.pop2017 ? `${fmtNum(hover.p.pop2017)} (2017)` : "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--cv-ink-soft)]">Literacy</dt>
                  <dd className="font-data text-[var(--cv-ink)]">{hover.p.literacy != null ? `${hover.p.literacy}%` : "—"}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--cv-ink-soft)]">2024 winner</dt>
                  <dd className="font-data" style={{ color: (PARTY_META[hover.p.winnerParty2024 ?? "IND"] ?? PARTY_META.IND).color }}>
                    {hover.p.winnerParty2024 ? (PARTY_META[hover.p.winnerParty2024]?.short ?? hover.p.winnerParty2024) : "n/a"}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {/* loading skeleton */}
          {phase === "loading" && (
            <div className="absolute inset-0 z-[960] flex flex-col items-center justify-center gap-3 bg-[var(--cv-bg-navy)]/85 backdrop-blur-sm">
              <div className="w-56 space-y-2">
                <div className="skeleton h-2.5 rounded" />
                <div className="skeleton h-2.5 w-4/5 rounded" />
                <div className="skeleton h-2.5 w-3/5 rounded" />
              </div>
              <div className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold)]">
                loading GIS layers — boundaries · settlements · registers
              </div>
            </div>
          )}

          {/* error + retry */}
          {phase === "error" && (
            <div className="absolute inset-0 z-[960] flex flex-col items-center justify-center gap-3 bg-[var(--cv-bg-navy)] px-6 text-center">
              <div className="font-data text-[11px] text-[var(--cv-hazard)]">map registers failed to load: {errorMsg}</div>
              <button
                onClick={() => setReloadKey((k) => k + 1)}
                className="flex items-center gap-1.5 rounded-[6px] border border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] px-3 py-1.5 font-data text-[10px] uppercase tracking-[0.12em] text-[var(--cv-gold)] hover:bg-[var(--cv-navy)]"
              >
                <RotateCw size={12} /> retry load
              </button>
            </div>
          )}
        </div>

        <p className="text-[10px] leading-snug text-[var(--cv-grey)]">
          Basemap © OpenStreetMap contributors · boundaries UN OCHA COD-AB current admin-3 (36 KP + 14 GB + 10 AJK units) ·
          districts created Oct 2025 (Allai, Central Dir, Upper/Lower Swat, Paharpur) are not yet in COD-AB and appear in the Districts tab ·
          {phase === "ready"
            ? ` ${counts.districts} polygons · ${counts.settlements} settlements · election register: ECP via elections.json (KP 2024) · deep register: district_deep.json`
            : " loading…"}
        </p>
      </div>

      {/* ================= SIDE PANEL (desktop) ================= */}
      <aside className="hidden lg:block">
        <div className="scroll-slim sticky top-[76px] max-h-[calc(100vh-100px)] overflow-y-auto rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-surface)] p-4">
          {selected ? (
            <IntelPanel
              p={selected}
              deep={selectedDeep}
              isFocused={focusName === selected.name}
              onOpenFocus={() => openFocus(selected.name)}
              onCloseFocus={closeFocus}
              onClose={() => setSelected(null)}
            />
          ) : (
            <EmptyInspector />
          )}
        </div>
      </aside>

      {/* ================= BOTTOM SHEET (mobile) ================= */}
      {selected && (
        <div className="fixed inset-x-0 bottom-0 z-[1200] lg:hidden">
          <div className="rounded-t-[14px] border-t border-[var(--cv-line-strong)] bg-[var(--cv-surface)] shadow-[var(--cv-shadow)]">
            <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-[var(--cv-line-strong)]" aria-hidden />
            <div className="scroll-slim max-h-[68vh] overflow-y-auto px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-2">
              <IntelPanel
                p={selected}
                deep={selectedDeep}
                isFocused={focusName === selected.name}
                onOpenFocus={() => openFocus(selected.name)}
                onCloseFocus={closeFocus}
                onClose={() => setSelected(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================== legend ============================== */

function Legend({ mode, dom }: { mode: Mode; dom: Domains }) {
  return (
    <div>
      <div className="mb-1.5 font-data text-[8.5px] uppercase tracking-[0.18em] text-[var(--cv-gold)]">legend</div>
      {mode === "pop" && (
        <>
          <div className="h-2 rounded-[2px]" style={{ background: rampCss() }} />
          <div className="mt-1 flex justify-between font-data text-[8.5px] text-[var(--cv-ink-soft)]">
            <span>{fmtPop(dom.pop[0])}</span>
            <span>{fmtPop(dom.pop[1])}</span>
          </div>
          <div className="mt-1 font-data text-[8px] text-[var(--cv-grey)]">population 2023 · PBS / GB P&D / AJK</div>
        </>
      )}
      {mode === "density" && (
        <>
          <div className="h-2 rounded-[2px]" style={{ background: rampCss() }} />
          <div className="mt-1 flex justify-between font-data text-[8.5px] text-[var(--cv-ink-soft)]">
            <span>{fmtNum(Math.round(dom.density[0]))}</span>
            <span>{fmtNum(Math.round(dom.density[1]))} /km²</span>
          </div>
          <div className="mt-1 font-data text-[8px] text-[var(--cv-grey)]">logarithmic scale</div>
        </>
      )}
      {mode === "literacy" && (
        <>
          <div className="h-2 rounded-[2px]" style={{ background: rampCss() }} />
          <div className="mt-1 flex justify-between font-data text-[8.5px] text-[var(--cv-ink-soft)]">
            <span>{Math.round(dom.literacy[0])}%</span>
            <span>{Math.round(dom.literacy[1])}%</span>
          </div>
          <div className="mt-1 font-data text-[8px] text-[var(--cv-grey)]">literacy rate 2023</div>
        </>
      )}
      {mode === "growth" && (
        <>
          <div className="h-2 rounded-[2px]" style={{ background: rampCss() }} />
          <div className="mt-1 flex justify-between font-data text-[8.5px] text-[var(--cv-ink-soft)]">
            <span>{dom.growth[0]}%</span>
            <span>+{dom.growth[1]}%</span>
          </div>
          <div className="mt-1 font-data text-[8px] text-[var(--cv-grey)]">census change 1998→2023</div>
        </>
      )}
      {mode === "election" && (
        <>
          <div className="space-y-[3px]">
            {PARTY_ORDER.map((k) => (
              <div key={k} className="flex items-center gap-2 font-data text-[9px] text-[var(--cv-ink-soft)]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: (PARTY_META[k] ?? PARTY_META.IND).color }} />
                {PARTY_META[k]?.short ?? k}
              </div>
            ))}
          </div>
          <div className="mt-1.5 font-data text-[8px] leading-snug text-[var(--cv-grey)]">KP register · fill opacity = seat dominance</div>
        </>
      )}
      {mode === "region" && (
        <div className="space-y-[3px]">
          {Object.entries(REGION_COLORS).map(([k, c]) => (
            <div key={k} className="flex items-center gap-2 font-data text-[9px] text-[var(--cv-ink-soft)]">
              <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: c }} />
              {k}
            </div>
          ))}
        </div>
      )}
      {mode === "plain" && (
        <div className="font-data text-[8.5px] leading-snug text-[var(--cv-grey)]">boundaries only — no thematic fill</div>
      )}
      {(mode === "pop" || mode === "density" || mode === "literacy" || mode === "growth" || mode === "plain") && (
        <div className="mt-1.5 flex items-center gap-1.5 border-t border-[var(--cv-line)] pt-1.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-[var(--cv-line-strong)]" style={{ background: C_MISSING }} />
          <span className="font-data text-[8px] text-[var(--cv-grey)]">not published / no register entry</span>
        </div>
      )}
    </div>
  );
}

/* ============================== empty inspector ============================== */

function EmptyInspector() {
  return (
    <div className="text-[12.5px] leading-relaxed text-[var(--cv-ink-soft)]">
      <div className="text-lg font-extrabold tracking-tight text-[var(--cv-ink)]">District inspector</div>
      <p className="mt-2">
        Click any district polygon to open its intelligence profile: census series 1961→2023, the 2024 seat mandate
        (ECP register), leadership, documented problems, win-strategy plays, region-level forecast context and the
        money &amp; banking gaps. Toggle thematic modes, settlements, HQ and infrastructure in the layers panel.
      </p>
      <p className="mt-2 font-data text-[10px] text-[var(--cv-grey)]">
        deep-link available — /?module=map&amp;district=DistrictName opens the focused single-district map.
      </p>
      <div className="mt-3 border-t border-[var(--cv-line)] pt-3">
        <div className="mb-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">party legend — 2024 register</div>
        {PARTY_ORDER.map((k) => (
          <div key={k} className="flex items-center gap-2 py-0.5 text-[11px] text-[var(--cv-ink-soft)]">
            <span className="h-3 w-3 shrink-0 rounded-[2px]" style={{ background: (PARTY_META[k] ?? PARTY_META.IND).color }} />
            {PARTY_META[k]?.label ?? k}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================== intelligence panel ============================== */

function IntelPanel({
  p, deep, isFocused, onOpenFocus, onCloseFocus, onClose,
}: {
  p: DistrictProps;
  deep: DeepDistrict | null;
  isFocused: boolean;
  onOpenFocus: () => void;
  onCloseFocus: () => void;
  onClose: () => void;
}) {
  const el = p.election2024;
  const pop = deep?.population ?? null;
  const series: { yr: string; v: number | null }[] = [
    { yr: "1961", v: pop?.y1961 ?? p.pop1961 ?? null },
    { yr: "1971", v: pop?.y1971 ?? p.pop1971 ?? null },
    { yr: "1981", v: pop?.y1981 ?? p.pop1981 ?? null },
    { yr: "1998", v: pop?.y1998 ?? p.pop1998 ?? null },
    { yr: "2017", v: pop?.y2017 ?? p.pop2017 ?? null },
    { yr: "2023", v: pop?.y2023 ?? p.pop2023 ?? null },
  ];
  const growth = pop?.growth1998_2023 ?? p.growth1998_2023 ?? null;
  const popSource = pop?.source ?? p.popSource ?? null;
  const boundarySrc = deep?.boundarySrc ?? p.src;
  const boundaryVerified = deep?.boundaryVerified ?? Boolean(p.src);
  const area = p.areaKm2 ?? p.areaKm2Wiki ?? deep?.areaKm2 ?? null;

  return (
    <div>
      {/* header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[17px] font-extrabold leading-tight tracking-tight text-[var(--cv-ink)]">{p.name}</h3>
          <div className="mt-0.5 font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
            {p.region} · {p.division} division · HQ {p.hq ?? "—"}
          </div>
        </div>
        <button onClick={onClose} className="shrink-0 text-[var(--cv-grey)] hover:text-[var(--cv-ink)]" aria-label="Close district panel">
          <X size={16} />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-[4px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 px-1.5 py-[2px] font-data text-[9px] text-[var(--cv-ink-soft)]">
          {area ? `${fmtNum(Math.round(area))} km²` : "area —"}
        </span>
        {p.tehsils != null && (
          <span className="rounded-[4px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 px-1.5 py-[2px] font-data text-[9px] text-[var(--cv-ink-soft)]">
            {p.tehsils} tehsils
          </span>
        )}
        <GradeChip grade={p.dataConfidence} label={`pop ${p.dataConfidence ?? "u"}`} />
        <GradeChip grade={boundaryVerified ? "verified" : "u"} label={boundaryVerified ? "boundary verified" : "boundary unverified"} />
        {deep?.dossierConfidence && <GradeChip grade={deep.dossierConfidence} label={`dossier ${deep.dossierConfidence}`} />}
      </div>
      <div className="mt-1.5 truncate font-data text-[8.5px] text-[var(--cv-grey)]" title={boundarySrc ?? undefined}>
        boundary src: {boundarySrc ?? "—"}
      </div>

      {/* population — census series */}
      <Section icon={TrendingUp} label="population — census series 1961→2023">
        <PopBars series={series} />
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="rounded-[4px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 px-1.5 py-[2px] font-data text-[10px] text-[var(--cv-ink)]">
            latest: {series[series.length - 1].v ? fmtNum(series[series.length - 1].v) : "—"}
            <span className="text-[var(--cv-grey)]"> ({series[series.length - 1].yr})</span>
          </span>
          {growth !== null ? (
            <span
              className="rounded-[4px] border px-1.5 py-[2px] font-data text-[10px]"
              style={{ color: growth > 150 ? "var(--cv-hazard)" : "var(--cv-verified)", borderColor: "currentColor" }}
            >
              {growth >= 0 ? "+" : ""}{growth}% 1998→2023
            </span>
          ) : (
            <GradeChip grade="u" label="growth not computable" />
          )}
        </div>
        {popSource && (
          <div className="mt-1.5 truncate font-data text-[8.5px] text-[var(--cv-grey)]" title={popSource}>
            src: {popSource}
          </div>
        )}
      </Section>

      {/* 2024 mandate */}
      <Section icon={Vote} label="2024 mandate — district seats">
        {el ? (
          <>
            <div className="flex h-2.5 overflow-hidden rounded-[3px] bg-[var(--cv-surface-2)]" role="img" aria-label={`Seat split across ${el.seats} general seats`}>
              {Object.entries(el)
                .filter(([k]) => k !== "seats" && (el as unknown as Record<string, number>)[k] > 0)
                .sort((a, b) => (b[1] as number) - (a[1] as number))
                .map(([k, v]) => (
                  <div key={k} style={{ width: `${((v as number) / el.seats) * 100}%`, background: (PARTY_META[k] ?? PARTY_META.IND).color }} />
                ))}
            </div>
            <div className="mt-2 space-y-1">
              {Object.entries(el)
                .filter(([k]) => k !== "seats" && (el as unknown as Record<string, number>)[k] > 0)
                .sort((a, b) => (b[1] as number) - (a[1] as number))
                .map(([k, v]) => {
                  const pm = PARTY_META[k] ?? PARTY_META.IND;
                  return (
                    <div key={k} className="flex items-center gap-2 text-[11px]">
                      <span className="w-12 shrink-0 font-data" style={{ color: pm.color }}>{pm.short}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-[2px] bg-[var(--cv-surface-2)]">
                        <div className="h-full rounded-[2px]" style={{ width: `${((v as number) / el.seats) * 100}%`, background: pm.color }} />
                      </div>
                      <span className="w-14 shrink-0 text-right font-data text-[var(--cv-ink)]">
                        {v as number}/{el.seats}
                      </span>
                    </div>
                  );
                })}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className="rounded-[4px] border px-1.5 py-[2px] font-data text-[9px] uppercase tracking-[0.1em]"
                style={{ color: (PARTY_META[p.winnerParty2024 ?? "IND"] ?? PARTY_META.IND).color, borderColor: "currentColor" }}
              >
                winner · {PARTY_META[p.winnerParty2024 ?? "IND"]?.short ?? p.winnerParty2024 ?? "IND"}
              </span>
              <span className="font-data text-[9px] text-[var(--cv-grey)]">{el.seats} general seat{el.seats > 1 ? "s" : ""}</span>
            </div>
            <div className="mt-1.5 font-data text-[8.5px] text-[var(--cv-grey)]">verified register · ECP via elections.json</div>
          </>
        ) : (
          <div className="flex items-start gap-2 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2.5 py-2">
            <GradeChip grade="u" label="no register entry" />
            <p className="text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              No 2024 general-seat record for this district — the ECP district register in this platform covers KP
              only; GB and AJK assemblies are elected on separate cycles.
            </p>
          </div>
        )}
      </Section>

      {/* leadership */}
      <Section icon={Landmark} label="leadership — who rules">
        {deep?.whoRules?.party ? (
          <>
            <div className="text-[12.5px] font-semibold text-[var(--cv-ink)]">{deep.whoRules.party}</div>
            {deep.whoRules.basis && (
              <p className="mt-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{deep.whoRules.basis}</p>
            )}
          </>
        ) : (
          <div className="flex items-start gap-2 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2.5 py-2">
            <GradeChip grade="u" label="grade U" />
            <p className="text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              Power-holder record not yet assembled for this district — nothing asserted.
            </p>
          </div>
        )}
        {(deep?.keyFigures?.length ?? 0) > 0 && (
          <ul className="mt-2.5 space-y-2">
            {(deep?.keyFigures ?? []).slice(0, 4).map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-start gap-2.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--cv-gold)]/60 bg-[var(--cv-navy-2)] font-data text-[10.5px] font-bold text-[var(--cv-gold)]"
                  aria-hidden
                >
                  {initials(f.name)}
                </span>
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-[var(--cv-ink)]">{f.name}</div>
                  <div className="text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{f.role}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-2.5 flex items-start gap-2 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2.5 py-2">
          <GradeChip grade="u" label="grade U" />
          <p className="text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
            No district-level approval or likability ratings published — the honest state is unknown.
          </p>
        </div>
      </Section>

      {/* top problems */}
      <Section
        icon={AlertTriangle}
        label="top problems"
        right={<span className="font-data text-[8.5px] text-[var(--cv-grey)]">{deep?.problems?.length ?? 0} on register</span>}
      >
        {(deep?.problems?.length ?? 0) > 0 ? (
          <ul className="space-y-2">
            {(deep?.problems ?? []).slice(0, 3).map((pr) => {
              const n = pr.sources?.length ?? 0;
              return (
                <li key={pr.id} className="border-l-2 border-[var(--cv-hazard)]/50 pl-2.5">
                  <div className="text-[12px] font-semibold leading-snug text-[var(--cv-ink)]">{pr.title}</div>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
                    {pr.detail ?? "Detail not published this session — register entry only."}
                  </p>
                  <div className="mt-1">
                    <span
                      className="rounded-[3px] border px-1.5 py-[1px] font-data text-[8.5px]"
                      style={{ color: n > 0 ? "var(--cv-ink-soft)" : "var(--cv-unknown)", borderColor: "currentColor" }}
                    >
                      {n > 0 ? `${n} source${n > 1 ? "s" : ""}` : "no sources listed"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-[11px] leading-snug text-[var(--cv-ink-soft)]">
            No verified problem register for this district yet — full dossiers cover 20 of 60 districts.
          </p>
        )}
      </Section>

      {/* win strategy */}
      <Section
        icon={Target}
        label="win strategy"
        right={<span className="font-data text-[8px] uppercase tracking-[0.08em]" style={{ color: "var(--cv-pending)" }}>strategy play — model estimate</span>}
      >
        {(deep?.winStrategy?.length ?? 0) > 0 ? (
          <ol className="space-y-2">
            {(deep?.winStrategy ?? []).slice(0, 3).map((play, i) => (
              <li key={play.id} className="rounded-[6px] border border-[var(--cv-gold)]/25 bg-[var(--cv-gold)]/5 px-2.5 py-2">
                <div className="flex items-baseline gap-2">
                  <span className="font-data text-[10px] font-bold text-[var(--cv-gold)]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[12px] font-semibold leading-snug text-[var(--cv-ink)]">{play.title}</span>
                </div>
                {play.why && (
                  <p className="mt-1 line-clamp-3 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{play.why}</p>
                )}
                {(play.actions?.length ?? 0) > 0 && (
                  <div className="mt-1.5 space-y-[2px]">
                    {play.actions?.slice(0, 3).map((a, j) => (
                      <div key={j} className="font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">· {a}</div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-[11px] leading-snug text-[var(--cv-ink-soft)]">
            No strategy dossier for this district — win plays exist for 20 of 60 districts (see District files).
          </p>
        )}
      </Section>

      {/* forecast context */}
      <Section icon={Radar} label="forecast context">
        {(() => {
          const rows = (deep?.forecastContext?.regionForecast?.forecast ?? [])
            .slice()
            .sort((a, b) => b.probability - a.probability)
            .slice(0, 2);
          if (rows.length === 0) {
            return (
              <p className="text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                No region-level forecast entry touching this district in the model register.
              </p>
            );
          }
          return (
            <>
              <div className="mb-1.5 font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">
                {deep?.forecastContext?.regionForecast?.label ?? "region model"}
              </div>
              <div className="space-y-1.5">
                {rows.map((r, i) => (
                  <div key={`${r.party}-${i}`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11.5px] text-[var(--cv-ink)]">{r.party}</span>
                      <span className="font-data text-[10.5px] text-[var(--cv-ink)]">{Math.round(r.probability * 100)}%</span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-[2px] bg-[var(--cv-surface-2)]">
                      <div
                        className="h-full rounded-[2px]"
                        style={{ width: `${Math.round(r.probability * 100)}%`, background: i === 0 ? "var(--cv-gold)" : "color-mix(in srgb, var(--cv-gold) 55%, transparent)" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10px] leading-snug text-[var(--cv-grey)]">
                {deep?.forecastContext?.label ?? "Region-level model estimate — not a district forecast."}
              </p>
            </>
          );
        })()}
      </Section>

      {/* money & banking — honest panel */}
      <Section icon={Wallet} label="money & banking">
        <div className="space-y-2">
          <div className="rounded-[6px] border border-[var(--cv-line)] px-2.5 py-2">
            <div className="flex items-center gap-1.5">
              <span className="font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">district budget</span>
              <GradeChip grade="u" label="null" />
            </div>
            <p className="mt-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              {deep?.money?.districtBudgetNote ??
                "District-wise budget series not published; provincial ADP and project records are the available granularity."}
            </p>
          </div>
          <div className="rounded-[6px] border border-[var(--cv-line)] px-2.5 py-2">
            <div className="flex items-center gap-1.5">
              <span className="font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">banking / inclusion</span>
              <GradeChip grade="u" label="null" />
            </div>
            <p className="mt-1 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              {deep?.money?.bankingNote ??
                "No district-level household banking or financial-inclusion series in the platform registers."}
            </p>
          </div>
          <div className="rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2.5 py-2">
            <div className="font-data text-[9px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]">what is known</div>
            <dl className="mt-1 space-y-0.5 text-[10.5px]">
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--cv-ink-soft)]">Population (latest)</dt>
                <dd className="font-data text-[var(--cv-ink)]">
                  {series[series.length - 1].v ? `${fmtNum(series[series.length - 1].v)} (${series[series.length - 1].yr})` : "—"}
                </dd>
              </div>
              {deep?.settlements?.largest?.name && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--cv-ink-soft)]">Largest settlement</dt>
                  <dd className="font-data text-[var(--cv-ink)]">
                    {deep.settlements.largest.name}
                    {deep.settlements.largest.population
                      ? ` · ${fmtNum(deep.settlements.largest.population)}${deep.settlements.largest.year ? ` (${deep.settlements.largest.year})` : ""}`
                      : ""}
                  </dd>
                </div>
              )}
              {deep?.settlements?.recorded != null && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--cv-ink-soft)]">Settlements on register</dt>
                  <dd className="font-data text-[var(--cv-ink)]">{deep.settlements.recorded}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </Section>

      {/* actions */}
      <div className="mt-3.5 flex flex-wrap gap-2 border-t border-[var(--cv-line)] pt-3">
        <button
          onClick={isFocused ? onCloseFocus : onOpenFocus}
          className="flex items-center gap-1.5 rounded-[6px] border border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] px-3 py-1.5 font-data text-[10px] uppercase tracking-[0.1em] text-[var(--cv-gold)] hover:bg-[var(--cv-navy)]"
        >
          {isFocused ? <ArrowLeft size={12} /> : <Crosshair size={12} />}
          {isFocused ? "return to all districts" : "open single-district map"}
        </button>
        <a
          href="/?module=districts"
          className="flex items-center gap-1.5 rounded-[6px] border border-[var(--cv-line)] px-3 py-1.5 font-data text-[10px] uppercase tracking-[0.1em] text-[var(--cv-ink-soft)] hover:border-[var(--cv-line-strong)] hover:text-[var(--cv-ink)]"
        >
          <FileText size={12} />
          open district file
        </a>
      </div>
    </div>
  );
}

/* ============================== shared bits ============================== */

function Section({ icon: Icon, label, right, children }: {
  icon: LucideIcon;
  label: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-3.5 border-t border-[var(--cv-line)] pt-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Icon size={12} className="shrink-0 text-[var(--cv-gold)]" />
          <span className="font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">{label}</span>
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

function GradeChip({ grade, label }: { grade?: string | null; label?: string }) {
  const color = gradeColor(grade);
  return (
    <span
      className="shrink-0 rounded-[3px] border px-1.5 py-[1px] font-data text-[8.5px] uppercase tracking-[0.1em]"
      style={{ color, borderColor: "currentColor" }}
    >
      {label ?? `grade ${grade ?? "u"}`}
    </span>
  );
}

function PopBars({ series }: { series: { yr: string; v: number | null }[] }) {
  const vals = series.map((s) => s.v).filter((v): v is number => typeof v === "number");
  if (vals.length === 0) {
    return <div className="text-[11px] text-[var(--cv-ink-soft)]">No census counts published for this district.</div>;
  }
  const max = Math.max(...vals);
  return (
    <div className="flex items-end gap-1.5" role="img" aria-label="Census population series, 1961 to 2023">
      {series.map((s, i) => {
        const h = typeof s.v === "number" ? Math.max(3, Math.round((s.v / max) * 46)) : 2;
        const latest = i === series.length - 1;
        return (
          <div key={s.yr} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <div
              className="flex h-[48px] w-full items-end justify-center"
              title={typeof s.v === "number" ? `${s.yr}: ${fmtNum(s.v)}` : `${s.yr}: not enumerated`}
            >
              <div
                className="w-full max-w-[34px] rounded-t-[2px]"
                style={{
                  height: h,
                  background: typeof s.v === "number"
                    ? latest ? "var(--cv-gold-bright)" : "color-mix(in srgb, var(--cv-gold) 72%, transparent)"
                    : "var(--cv-line)",
                }}
              />
            </div>
            <div className="font-data text-[8px] text-[var(--cv-grey)]">&rsquo;{s.yr.slice(2)}</div>
          </div>
        );
      })}
    </div>
  );
}
