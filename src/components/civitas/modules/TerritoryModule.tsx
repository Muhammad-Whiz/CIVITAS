"use client";

/**
 * MODULE: TERRITORY — GEOGRAPHY, EVENTS AND INFRASTRUCTURE
 * Administrative geography, the public event register — every jalsa, visit and
 * gathering — and the infrastructure layer.
 *
 * Bands: geography KPI strip (computed from mapped polygons) · Leaflet event map
 * (markers only where the record names a real place; unlocated events stay off-map,
 * grade U, side-listed) · public event register (type/region/year/search filters,
 * expandable sources) · research-eras strip (click = ledger window filter) ·
 * infrastructure layer (infra.geojson) · settlement explorer (478 settlements).
 * Geolocation policy: settlement-name match against cities.json (location field
 * first, then title; institutional compound names like "Gilgit-Baltistan" are
 * excluded). Coordinates are never invented.
 * Data: watch.json · research_eras.json · geo/northern_districts.geojson ·
 * geo/cities.geojson · geo/infra.geojson · district_deep.json · cities.json.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Flag, MapPin, RotateCw, Search, X } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { fetchJson, fmtNum, fmtPop, type DistrictProps } from "@/lib/civitas";
import {
  GradeChip, Loading, MonoTag, Panel, SectionTitle, SourceNote, Stat, StatusChip, UnknownChip,
} from "../ui/primitives";

/* ============================== types ============================== */

type WatchRecord = {
  id: string;
  title: string;
  date: string | null;
  province: string | null;
  eventType: string;
  description: string;
  location: string | null;
  sources: string[];
  sourceCount: number | null;
  confidence: string | null;
  retrieved?: string | null;
  provenance?: string | null;
};
type WatchFile = {
  meta: { recordCount?: number; eventTypeCounts?: Record<string, number>; principle?: string; updated?: string };
  records: WatchRecord[];
};
type Era = { id: string; label: string; from: string; to: string; summary: string };
type EraEvent = { id: string; date: string; title: string };
type ErasFile = { eras: Era[]; events: EraEvent[] };
type Settlement = {
  id: string; name: string; type: string; region: string; district: string;
  lat: number | null; lng: number | null;
  population: number | null; populationYear: string | null;
  popConfidence?: string; coordSource: string | null; districtMapMethod?: string;
};
type InfraProps = {
  Asset?: string; Type?: string; Location?: string; Status?: string;
  "Verified facts"?: string; Source?: string; Confidence?: string;
  "Last verified"?: string; lat?: number; lng?: number; coordConfidence?: string;
};
type InfraFile = { features: { properties: InfraProps; geometry: { type: string; coordinates: [number, number] } }[] };
type DistrictGeoFile = { features: { properties: DistrictProps }[] };

type GeoHit = { lat: number; lng: number; matched: string; field: "location" | "title" };
type TerritoryData = {
  watch: WatchFile; eras: ErasFile; dist: DistrictGeoFile; cities: Settlement[]; infra: InfraFile;
};

/* ============================== constants ============================== */

/** Gold family + neutral tones + rust for harm classes. No blue/indigo decoration. */
const EVENT_TYPES: Record<string, { color: string; label: string }> = {
  "public-gathering": { color: "#e2b96c", label: "public gathering" },
  electoral: { color: "#d4a656", label: "electoral" },
  "public-visit": { color: "#b98a3e", label: "public visit" },
  "public-communication": { color: "#cf9d43", label: "public communication" },
  governance: { color: "#a38a5a", label: "governance" },
  institutional: { color: "#7d8590", label: "institutional" },
  "documented-event": { color: "#98a1ad", label: "documented event" },
  security: { color: "#c05546", label: "security" },
  disaster: { color: "#b04a3f", label: "disaster" },
};
const FALLBACK_TYPE = EVENT_TYPES["documented-event"];

const CONF_TO_GRADE: Record<string, "A" | "B" | "C" | "U"> = { high: "A", medium: "B", low: "C" };
function confidenceGrade(c: string | null | undefined): "A" | "B" | "C" | "U" {
  if (!c) return "U";
  return CONF_TO_GRADE[c.toLowerCase()] ?? "U";
}

const REGIONS = ["KP", "GB", "AJK"] as const;
const PROVINCE_TONE: Record<string, "gold" | "verified" | "pending" | "blue" | "unknown"> = {
  KP: "verified", GB: "gold", AJK: "pending", FEDERAL: "blue",
};

const YEAR_MIN = 1998;
const YEAR_MAX = 2026;

/** Institutional compound names — never read "Gilgit" inside them as Gilgit city. */
const COMPOUND_NAMES = ["gilgit-baltistan"];

/* ============================== helpers ============================== */

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function eventYear(rec: WatchRecord): number | null {
  if (!rec.date || rec.date.length < 4) return null;
  const y = Number(rec.date.slice(0, 4));
  return Number.isFinite(y) ? y : null;
}
function eventMonth(rec: WatchRecord): string | null {
  return rec.date && rec.date.length >= 7 ? rec.date.slice(0, 7) : null;
}

function buildCityIndex(cities: Settlement[]): Map<string, Settlement> {
  const idx = new Map<string, Settlement>();
  for (const c of cities) {
    if (typeof c.lat !== "number" || typeof c.lng !== "number") continue;
    const key = c.name.toLowerCase();
    const prev = idx.get(key);
    if (!prev) { idx.set(key, c); continue; }
    const better =
      (c.type === "city" && prev.type !== "city") ||
      (c.type === prev.type && (c.population ?? 0) > (prev.population ?? 0));
    if (better) idx.set(key, c);
  }
  return idx;
}

/**
 * Resolve a real coordinate ONLY from place names the record itself carries.
 * location field first, then title; leftmost (then longest) settlement match wins.
 * Compound institutional names are stripped first. No record match → null (stays off-map).
 */
function resolveGeoHit(rec: WatchRecord, idx: Map<string, Settlement>): GeoHit | null {
  const fields: ("location" | "title")[] = ["location", "title"];
  for (const field of fields) {
    const raw = rec[field];
    if (!raw) continue;
    let hay = raw.toLowerCase();
    for (const cp of COMPOUND_NAMES) hay = hay.split(cp).join(" ");
    let best: { pos: number; name: string } | null = null;
    for (const [name] of idx) {
      const m = new RegExp(`(?<![a-z])${escapeRe(name)}(?![a-z])`, "i").exec(hay);
      if (!m) continue;
      if (!best || m.index < best.pos || (m.index === best.pos && name.length > best.name.length)) {
        best = { pos: m.index, name };
      }
    }
    if (best) {
      const c = idx.get(best.name);
      if (c && typeof c.lat === "number" && typeof c.lng === "number") {
        return { lat: c.lat, lng: c.lng, matched: c.name, field };
      }
    }
  }
  return null;
}

/* ============================== inline SVG motif ============================== */

function TerritoryMotif() {
  const peaks: [number, number][] = [[240, 26], [410, 40], [560, 18], [740, 36], [930, 30], [1110, 44]];
  return (
    <svg viewBox="0 0 1200 110" className="mt-3 h-[62px] w-full sm:h-[78px]" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="tmg-ridge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--cv-gold)" stopOpacity="0.85" />
          <stop offset="65%" stopColor="var(--cv-gold)" stopOpacity="0.32" />
          <stop offset="100%" stopColor="var(--cv-gold)" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {[80, 160, 240, 320, 400, 480, 560, 640, 720, 800, 880, 960, 1040, 1120].map((x) => (
        <line key={x} x1={x} y1="6" x2={x} y2="104" stroke="var(--cv-line)" strokeWidth="0.5" opacity="0.3" />
      ))}
      <path d="M0 88 L70 62 L128 74 L196 40 L262 68 L322 52 L386 72 L452 44 L520 70 L588 50 L660 76 L732 56 L806 78 L872 60 L944 80 L1010 62 L1080 82 L1146 70 L1200 80"
        fill="none" stroke="var(--cv-gold)" strokeOpacity="0.26" strokeWidth="1.1" />
      <path d="M0 84 L96 44 L158 64 L244 24 L330 60 L414 38 L478 68 L564 16 L656 56 L748 34 L838 64 L934 28 L1026 60 L1116 42 L1200 66"
        fill="none" stroke="url(#tmg-ridge)" strokeWidth="1.6" />
      <path d="M0 104 C 180 92, 330 110, 505 97 S 825 83, 1025 101 S 1160 95, 1200 99"
        fill="none" stroke="var(--cv-gold)" strokeOpacity="0.5" strokeWidth="1.1" strokeDasharray="7 5" />
      {peaks.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="5.5" fill="var(--cv-gold)" opacity="0.18" />
          <circle cx={x} cy={y} r="2.2" fill="var(--cv-gold-bright)" opacity="0.9" />
        </g>
      ))}
    </svg>
  );
}

/* ============================== event detail card ============================== */

function EventDetailBody({ rec, hit }: { rec: WatchRecord; hit: GeoHit | null }) {
  const tmeta = EVENT_TYPES[rec.eventType] ?? FALLBACK_TYPE;
  const gatheringish = rec.eventType === "public-gathering" || rec.eventType === "public-visit" || rec.eventType === "public-communication";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-[4px] border px-1.5 py-[2px] font-data text-[9px] uppercase tracking-[0.12em]"
          style={{ color: tmeta.color, borderColor: `${tmeta.color}55`, background: `${tmeta.color}14` }}>
          <span aria-hidden="true" className={`inline-block h-[7px] w-[7px] ${rec.eventType === "public-gathering" ? "rotate-45 rounded-[1px]" : "rounded-full"}`} style={{ background: tmeta.color }} />
          {tmeta.label}
        </span>
        {rec.province ? <StatusChip tone={PROVINCE_TONE[rec.province] ?? "unknown"}>{rec.province}</StatusChip> : <UnknownChip label="province unattributed" />}
        <GradeChip grade={confidenceGrade(rec.confidence)} title={`confidence: ${rec.confidence ?? "ungraded"}`} />
        <span className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">{rec.sourceCount ?? (rec.sources?.length ?? 0)} source(s)</span>
      </div>
      {rec.location ? (
        <p className="mt-2 text-[10.5px] text-[var(--cv-ink-soft)]">
          <span className="font-data uppercase tracking-[0.12em] text-[var(--cv-grey)]">record location&nbsp;</span>{rec.location}
        </p>
      ) : null}
      <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{rec.description}</p>
      {gatheringish ? (
        <p className="mt-2"><UnknownChip label="attendance not published (grade U)" /></p>
      ) : null}
      <div className="mt-2 rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2 py-1.5">
        {hit ? (
          <p className="font-data text-[9.5px] leading-relaxed text-[var(--cv-ink-soft)]">
            geolocated via record {hit.field} → settlement &quot;{hit.matched}&quot; · {hit.lat.toFixed(3)}, {hit.lng.toFixed(3)}
          </p>
        ) : (
          <p className="font-data text-[9.5px] leading-relaxed text-[var(--cv-unknown)]">
            not geolocated — no real place named in the record · stays off the map (grade U)
          </p>
        )}
      </div>
      {rec.sources && rec.sources.length > 0 ? (
        <div className="mt-2">
          <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-grey)]">sources</div>
          <ol className="mt-1 space-y-1">
            {rec.sources.map((s, i) => (
              <li key={i} className="border-l-2 border-[var(--cv-line)] pl-2 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                <span className="font-data text-[9px] text-[var(--cv-gold)]">{String(i + 1).padStart(2, "0")} </span>{s}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="mt-2"><UnknownChip label="no source list on record" /></p>
      )}
      <p className="mt-2 font-data text-[8.5px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">
        {rec.provenance ?? "provenance unrecorded"}{rec.retrieved ? ` · retrieved ${rec.retrieved}` : ""}
      </p>
    </div>
  );
}

/* ============================== main module ============================== */

export default function TerritoryModule({ regionFilter }: { regionFilter: string }) {
  const [data, setData] = useState<TerritoryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  /* ledger filters */
  const [regRegion, setRegRegion] = useState(regionFilter || "ALL");
  const [regType, setRegType] = useState<string>("all");
  const [yearSel, setYearSel] = useState<"all" | number>("all");
  const [eraSel, setEraSel] = useState<string | null>(null);
  const [regQ, setRegQ] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  /* map controls */
  const [mapYear, setMapYear] = useState<number>(YEAR_MAX);
  const [mapSpread, setMapSpread] = useState<number>(0);
  const [mapAllYears, setMapAllYears] = useState<boolean>(false);
  const [showInfra, setShowInfra] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  /* settlement explorer filters */
  const [settleRegion, setSettleRegion] = useState(regionFilter || "ALL");
  const [settleDistrict, setSettleDistrict] = useState<string>("all");
  const [settleType, setSettleType] = useState<string>("all");
  const [settleQ, setSettleQ] = useState("");

  /* ---------------- data load ---------------- */
  useEffect(() => {
    let alive = true;
    setError(null);
    setData(null);
    Promise.all([
      fetchJson<WatchFile>("/data/watch.json"),
      fetchJson<ErasFile>("/data/research_eras.json"),
      fetchJson<DistrictGeoFile>("/data/geo/northern_districts.geojson"),
      fetchJson<Settlement[]>("/data/cities.json"),
      fetchJson<InfraFile>("/data/geo/infra.geojson"),
    ])
      .then(([watch, eras, dist, cities, infra]) => {
        if (!alive) return;
        setData({ watch, eras, dist, cities, infra });
      })
      .catch((e: unknown) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "failed to load territory registers");
      });
    return () => { alive = false; };
  }, [reload]);

  /* ---------------- derived geography ---------------- */
  const districts = useMemo(() => (data ? data.dist.features.map((f) => f.properties) : []), [data]);
  const inViewDistricts = useMemo(
    () => districts.filter((d) => regRegion === "ALL" || d.region === regRegion),
    [districts, regRegion],
  );
  const areaByRegion = useMemo(() => {
    const m = new Map<string, { sum: number; n: number }>();
    for (const d of districts) {
      const cur = m.get(d.region) ?? { sum: 0, n: 0 };
      if (typeof d.areaKm2 === "number") { cur.sum += d.areaKm2; cur.n += 1; }
      m.set(d.region, cur);
    }
    return m;
  }, [districts]);
  const areaTotal = useMemo(
    () => inViewDistricts.reduce((a, d) => (typeof d.areaKm2 === "number" ? a + d.areaKm2 : a), 0),
    [inViewDistricts],
  );
  const areaKnown = useMemo(
    () => inViewDistricts.filter((d) => typeof d.areaKm2 === "number").length,
    [inViewDistricts],
  );
  const divisionsCount = useMemo(() => new Set(inViewDistricts.map((d) => d.division || "—")).size, [inViewDistricts]);

  const settlements = useMemo(() => (data ? data.cities : []), [data]);
  const largestSettlement = useMemo(() => {
    let best: Settlement | null = null;
    for (const c of settlements) {
      if (regRegion !== "ALL" && c.region !== regRegion) continue;
      if (typeof c.population !== "number") continue;
      if (!best || (best.population ?? 0) < c.population) best = c;
    }
    return best;
  }, [settlements, regRegion]);

  /* ---------------- geolocation index ---------------- */
  const cityIndex = useMemo(() => (data ? buildCityIndex(data.cities) : new Map<string, Settlement>()), [data]);
  const locatedById = useMemo(() => {
    const m = new Map<string, GeoHit>();
    if (!data) return m;
    for (const rec of data.watch.records) {
      const hit = resolveGeoHit(rec, cityIndex);
      if (hit) m.set(rec.id, hit);
    }
    return m;
  }, [data, cityIndex]);

  const records = useMemo(() => {
    if (!data) return [];
    return [...data.watch.records].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  }, [data]);

  const typeCounts = useMemo(() => {
    const src = data?.watch.meta.eventTypeCounts ?? {};
    return Object.entries(src).sort((a, b) => b[1] - a[1]);
  }, [data]);
  const totalRecords = data?.watch.meta.recordCount ?? records.length;

  /* ---------------- ledger window (era or year) ---------------- */
  const era = useMemo(() => (data && eraSel ? data.eras.eras.find((e) => e.id === eraSel) ?? null : null), [data, eraSel]);

  const filteredRecords = useMemo(() => {
    let list = records;
    if (regRegion === "NONE") list = list.filter((r) => !r.province);
    else if (regRegion !== "ALL") list = list.filter((r) => r.province === regRegion);
    if (regType !== "all") list = list.filter((r) => r.eventType === regType);
    if (era) {
      list = list.filter((r) => {
        const mo = eventMonth(r);
        return mo !== null && mo >= era.from && mo <= era.to;
      });
    } else if (yearSel !== "all") {
      list = list.filter((r) => eventYear(r) === yearSel);
    }
    const q = regQ.trim().toLowerCase();
    if (q.length >= 2) {
      list = list.filter((r) =>
        r.title.toLowerCase().includes(q) ||
        (r.description ?? "").toLowerCase().includes(q) ||
        (r.location ?? "").toLowerCase().includes(q) ||
        (r.province ?? "").toLowerCase().includes(q));
    }
    return list;
  }, [records, regRegion, regType, yearSel, era, regQ]);

  /* ---------------- map scope (region + year window; ledger search/type not applied) ---------------- */
  const mapScope = useMemo(() => {
    let list = records;
    if (regRegion === "NONE") list = list.filter((r) => !r.province);
    else if (regRegion !== "ALL") list = list.filter((r) => r.province === regRegion);
    if (mapAllYears) return list;
    const y0 = mapYear - mapSpread;
    const y1 = mapYear + mapSpread;
    return list.filter((r) => {
      const y = eventYear(r);
      return y !== null && y >= y0 && y <= y1;
    });
  }, [records, regRegion, mapYear, mapSpread, mapAllYears]);

  const mapLocated = useMemo(() => mapScope.filter((r) => locatedById.has(r.id)), [mapScope, locatedById]);
  const mapUnlocated = useMemo(() => mapScope.filter((r) => !locatedById.has(r.id)), [mapScope, locatedById]);

  const selectedRecord = useMemo(
    () => (data ? data.watch.records.find((r) => r.id === selectedId) ?? null : null),
    [data, selectedId],
  );

  /* era → ledger event counts (research_eras.json events inside each window) */
  const eraCounts = useMemo(() => {
    if (!data) return new Map<string, number>();
    const m = new Map<string, number>();
    for (const e of data.eras.eras) {
      m.set(e.id, data.eras.events.filter((ev) => {
        const mo = ev.date.slice(0, 7);
        return mo >= e.from && mo <= e.to;
      }).length);
    }
    return m;
  }, [data]);

  /* ---------------- settlement explorer ---------------- */
  const settleDistrictOptions = useMemo(() => {
    const set = new Set<string>();
    for (const c of settlements) {
      if (settleRegion !== "ALL" && c.region !== settleRegion) continue;
      if (c.district) set.add(c.district);
    }
    return Array.from(set).sort();
  }, [settlements, settleRegion]);
  const settleTypeOptions = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of settlements) {
      if (settleRegion !== "ALL" && c.region !== settleRegion) continue;
      const t = c.type || "unclassified";
      m.set(t, (m.get(t) ?? 0) + 1);
    }
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [settlements, settleRegion]);
  const filteredSettlements = useMemo(() => {
    let list = settlements;
    if (settleRegion !== "ALL") list = list.filter((c) => c.region === settleRegion);
    if (settleDistrict !== "all") list = list.filter((c) => c.district === settleDistrict);
    if (settleType !== "all") list = list.filter((c) => (c.type || "unclassified") === settleType);
    const q = settleQ.trim().toLowerCase();
    if (q.length >= 2) list = list.filter((c) => c.name.toLowerCase().includes(q) || c.district.toLowerCase().includes(q));
    return list;
  }, [settlements, settleRegion, settleDistrict, settleType, settleQ]);

  /* ---------------- leaflet ---------------- */
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const LRef = useRef<typeof import("leaflet") | null>(null);
  const markersRef = useRef<import("leaflet").LayerGroup | null>(null);
  const infraLayerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const didFitRef = useRef(false);
  const showInfraRef = useRef(showInfra);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => { showInfraRef.current = showInfra; }, [showInfra]);

  useEffect(() => {
    if (!data || !containerRef.current) return;
    let cancelled = false;
    let map: import("leaflet").Map | null = null;
    didFitRef.current = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      LRef.current = L;
      map = L.map(containerRef.current, { minZoom: 6, maxZoom: 13, zoomControl: true });
      map.setView([34.9, 73.2], 7);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 13,
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);
      L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);

      // faint district outlines — geographic context only (never clickable)
      L.geoJSON({ type: "FeatureCollection", features: data.dist.features } as unknown as GeoJSON.GeoJsonObject, {
        interactive: false,
        style: () => ({ color: "#3a4553", weight: 0.7, fill: false, opacity: 0.8 }),
      }).addTo(map);

      // infrastructure assets (toggleable overlay)
      const infraLayer = L.layerGroup();
      for (const f of data.infra.features) {
        const p = f.properties;
        if (typeof p.lat !== "number" || typeof p.lng !== "number") continue;
        L.marker([p.lat, p.lng], {
          title: p.Asset ?? "infrastructure asset",
          icon: L.divIcon({
            className: "",
            html: `<div style="width:10px;height:10px;border:1.5px solid var(--cv-gold);background:var(--cv-navy-2);transform:rotate(45deg);box-shadow:0 0 6px color-mix(in srgb, var(--cv-gold) 45%, transparent)"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6],
          }),
        })
          .bindPopup(`<b>${esc(p.Asset ?? "Asset")}</b><br><span style="color:var(--cv-ink-soft);font-size:11px">${esc(p.Type ?? "")} · ${esc(p.Status ?? "status unverified")}</span>`)
          .addTo(infraLayer);
      }
      infraLayerRef.current = infraLayer;
      if (showInfraRef.current) infraLayer.addTo(map);

      mapRef.current = map;
      setMapReady(true);
    })();
    return () => {
      cancelled = true;
      setMapReady(false);
      if (map) map.remove();
      mapRef.current = null;
      markersRef.current = null;
      infraLayerRef.current = null;
      LRef.current = null;
    };
  }, [data]);

  /* infrastructure toggle */
  useEffect(() => {
    const map = mapRef.current;
    const layer = infraLayerRef.current;
    if (!mapReady || !map || !layer) return;
    if (showInfra && !map.hasLayer(layer)) layer.addTo(map);
    if (!showInfra && map.hasLayer(layer)) map.removeLayer(layer);
  }, [showInfra, mapReady]);

  /* event markers — rebuilt on scope / selection change */
  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    if (!mapReady || !L || !map) return;
    if (markersRef.current) { map.removeLayer(markersRef.current); markersRef.current = null; }
    const group = L.featureGroup();
    for (const rec of mapLocated) {
      const hit = locatedById.get(rec.id);
      if (!hit) continue;
      const tmeta = EVENT_TYPES[rec.eventType] ?? FALLBACK_TYPE;
      const isGathering = rec.eventType === "public-gathering";
      const sel = rec.id === selectedId;
      const html =
        `<div style="position:relative;width:14px;height:14px;${sel ? "box-shadow:0 0 0 2.5px var(--cv-gold-bright);border-radius:9999px;" : ""}">` +
        `<div style="position:absolute;inset:2.5px;${isGathering ? "transform:rotate(45deg);border-radius:2px;" : "border-radius:9999px;"}` +
        `background:${tmeta.color};border:1.2px solid #101a28;box-shadow:0 0 7px ${tmeta.color}88"></div></div>`;
      const marker = L.marker([hit.lat, hit.lng], {
        icon: L.divIcon({ className: "", html, iconSize: [14, 14], iconAnchor: [7, 7] }),
        title: `${rec.title} · ${tmeta.label}`,
        zIndexOffset: sel ? 800 : 0,
      });
      marker.on("click", () => setSelectedId(rec.id));
      marker.addTo(group);
    }
    group.addTo(map);
    markersRef.current = group;
    if (!didFitRef.current && mapLocated.length > 0) {
      didFitRef.current = true;
      map.fitBounds(group.getBounds().pad(0.3), { maxZoom: 8 });
    }
  }, [mapReady, mapLocated, locatedById, selectedId]);

  /* ---------------- handlers ---------------- */
  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const openFromLedger = (rec: WatchRecord) => {
    setSelectedId((cur) => (cur === rec.id ? null : rec.id));
    const hit = locatedById.get(rec.id);
    const map = mapRef.current;
    if (hit && map) map.flyTo([hit.lat, hit.lng], Math.max(map.getZoom(), 8), { duration: 0.7 });
  };
  const toggleEra = (id: string) => {
    setEraSel((cur) => (cur === id ? null : id));
    setYearSel("all");
  };
  const clearWindow = () => { setEraSel(null); setYearSel("all"); };

  /* ---------------- render ---------------- */
  if (error) {
    return (
      <div className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-surface)] p-6">
        <div className="font-data text-[10px] uppercase tracking-[0.16em] text-[var(--cv-hazard)]">register load failed</div>
        <p className="mt-1 text-[12px] text-[var(--cv-ink-soft)]">{error}</p>
        <button
          onClick={() => setReload((r) => r + 1)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] px-3 py-1.5 font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold)] hover:bg-[var(--cv-navy)]"
        >
          <RotateCw size={12} /> retry
        </button>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="space-y-4">
        <Loading what="territory — geography, events and infrastructure" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-[74px] rounded-[8px]" />)}
        </div>
        <div className="skeleton h-[460px] rounded-[10px]" />
      </div>
    );
  }

  const regionChipRow = REGIONS.filter((r) => areaByRegion.has(r));
  const settlePublished = filteredSettlements.filter((c) => typeof c.population === "number").length;

  return (
    <div className="space-y-6">
      {/* masthead */}
      <div>
        <div className="flex items-center gap-2">
          <span className="h-[2px] w-6 rounded bg-[var(--cv-gold)]" />
          <span className="font-data text-[10px] uppercase tracking-[0.22em] text-[var(--cv-gold)]">module 02t · territory</span>
        </div>
        <h1 className="mt-1.5 text-[21px] font-bold leading-tight tracking-tight text-[var(--cv-ink)]">
          TERRITORY — GEOGRAPHY, EVENTS AND INFRASTRUCTURE
        </h1>
        <p className="mt-1 max-w-3xl text-[12px] leading-relaxed text-[var(--cv-ink-soft)]">
          Administrative geography, the public event register — every jalsa, visit and gathering — and the
          infrastructure layer. Events are mapped only where the record names a real place; everything else
          stays honestly off-map.
        </p>
      </div>

      {/* ============ 1. GEOGRAPHY BAND ============ */}
      <Panel>
        <div className="p-4">
          <SectionTitle
            kicker="geography band"
            title="Administrative geography — the mapped north"
            right={<MonoTag>{regRegion === "ALL" ? "all administrations" : `${regRegion} scope`}</MonoTag>}
          />
          <TerritoryMotif />
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Stat label="Regions" value={regionChipRow.length} tone="gold" sub="KP province · GB · AJK administrations" />
            <Stat label="Divisions" value={divisionsCount} sub="commissionerates in view" />
            <Stat label="Districts" value={inViewDistricts.length} tone="verified" sub="boundary-versioned polygons" />
            <Stat label="Settlements" value={settleRegion === "ALL" ? settlements.length : settlements.filter((c) => c.region === settleRegion).length} sub={`${settlements.filter((c) => typeof c.population === "number").length} with published population`} />
            <Stat
              label="Mapped area"
              value={areaKnown > 0 ? `${fmtNum(Math.round(areaTotal))} km²` : null}
              tone="blue"
              sub={`sum of mapped polygons · ${areaKnown}/${inViewDistricts.length} districts publish area`}
            />
            <Stat
              label="Largest settlement"
              value={largestSettlement?.name ?? null}
              sub={largestSettlement ? `${fmtPop(largestSettlement.population)} (${largestSettlement.populationYear ?? "year unrecorded"})` : "no published population"}
            />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            {regionChipRow.map((r) => {
              const a = areaByRegion.get(r);
              const dd = districts.filter((d) => d.region === r);
              const divs = new Set(dd.map((d) => d.division || "—")).size;
              const st = settlements.filter((c) => c.region === r);
              const lg = st.reduce<Settlement | null>((b, c) => (!b || (b.population ?? 0) < (c.population ?? 0) ? c : b), null);
              return (
                <div key={r} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <StatusChip tone={PROVINCE_TONE[r] ?? "unknown"}>{r}</StatusChip>
                    <span className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">{dd.length} districts · {divs} divisions</span>
                  </div>
                  <div className="mt-2 font-data text-[13px] font-bold text-[var(--cv-ink)]">
                    {a && a.n > 0 ? `${fmtNum(Math.round(a.sum))} km²` : "area not published"}
                  </div>
                  <div className="font-data text-[8.5px] uppercase tracking-[0.14em] text-[var(--cv-grey)]">
                    sum of mapped polygons{a ? ` · ${a.n}/${dd.length} districts` : ""}
                  </div>
                  <div className="mt-2 text-[10.5px] text-[var(--cv-ink-soft)]">
                    {st.length} settlements in register{lg && typeof lg.population === "number" ? ` · largest ${lg.name} ${fmtPop(lg.population)}` : ""}
                  </div>
                </div>
              );
            })}
          </div>
          <SourceNote>
            northern_districts.geojson — UN OCHA HDX COD-AB boundaries (60 polygons; areaKm2 per polygon summed above);
            cities.json — 478 settlements, Wikidata P625 + Wikipedia coordinates, PBS 2023 census populations where published
          </SourceNote>
        </div>
      </Panel>

      {/* ============ 2. EVENT MAP SYSTEM ============ */}
      <Panel>
        <div className="p-4">
          <SectionTitle
            kicker="event map system"
            title="Every jalsa and gathering — geolocated where the record allows"
            right={<MonoTag>watch.json · {totalRecords} public records</MonoTag>}
          />
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
            {/* map column */}
            <div>
              <div className="relative h-[420px] overflow-hidden rounded-[10px] border border-[var(--cv-line)] sm:h-[520px]">
                <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />

                {/* event detail card overlay */}
                {selectedRecord ? (
                  <div
                    className="scroll-slim absolute inset-x-2 bottom-2 z-[900] max-h-[82%] overflow-y-auto rounded-[10px] border border-[var(--cv-line-strong)] p-3 sm:inset-x-auto sm:bottom-auto sm:right-3 sm:top-3 sm:w-[340px]"
                    style={{ background: "color-mix(in srgb, var(--cv-surface) 96%, transparent)", backdropFilter: "blur(6px)" }}
                    role="dialog"
                    aria-label="Event detail"
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h3 className="text-[13px] font-bold leading-snug text-[var(--cv-ink)]">{selectedRecord.title}</h3>
                      <button onClick={() => setSelectedId(null)} aria-label="Close event detail"
                        className="shrink-0 rounded border border-[var(--cv-line)] p-1 text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]">
                        <X size={12} />
                      </button>
                    </div>
                    <div className="font-data text-[10px] text-[var(--cv-gold-bright)]">{selectedRecord.date ?? "date unrecorded"}</div>
                    <div className="mt-2">
                      <EventDetailBody rec={selectedRecord} hit={locatedById.get(selectedRecord.id) ?? null} />
                    </div>
                  </div>
                ) : null}
              </div>

              {/* legend — gold family + neutral tones */}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2">
                <span className="font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-grey)]">marker legend · event type</span>
                {typeCounts.map(([t, n]) => {
                  const tmeta = EVENT_TYPES[t] ?? FALLBACK_TYPE;
                  const isGathering = t === "public-gathering";
                  return (
                    <span key={t} className="inline-flex items-center gap-1.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                      <span
                        aria-hidden="true"
                        className={`inline-block h-[8px] w-[8px] ${isGathering ? "rotate-45 rounded-[1.5px]" : "rounded-full"}`}
                        style={{ background: tmeta.color, boxShadow: `0 0 4px ${tmeta.color}66` }}
                      />
                      {tmeta.label} · {n}
                    </span>
                  );
                })}
                <span className="inline-flex items-center gap-1.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                  <span aria-hidden="true" className="inline-block h-[8px] w-[8px] rotate-45 border border-[var(--cv-gold)] bg-[var(--cv-navy-2)]" />
                  infrastructure (toggle)
                </span>
              </div>
            </div>

            {/* sidebar: year dial + unlocated ledger */}
            <aside className="space-y-3">
              <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
                <div className="font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-grey)]">
                  select a year and see the public geographic history
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-data text-[26px] font-bold leading-none text-[var(--cv-gold)]">
                    {mapAllYears ? "1998–2026" : mapYear}
                  </span>
                  {!mapAllYears && <span className="font-data text-[10px] text-[var(--cv-ink-soft)]">± {mapSpread} yr</span>}
                </div>
                <input
                  type="range"
                  min={YEAR_MIN}
                  max={YEAR_MAX}
                  step={1}
                  value={mapYear}
                  disabled={mapAllYears}
                  onChange={(e) => setMapYear(Number(e.target.value))}
                  aria-label="Map year selector"
                  className="mt-2.5 w-full accent-[var(--cv-gold)] disabled:opacity-40"
                />
                <div className="flex justify-between font-data text-[8.5px] text-[var(--cv-grey)]">
                  <span>1998</span><span>2026</span>
                </div>
                <div className="mt-2 space-y-1.5 border-t border-[var(--cv-line)] pt-2">
                  <label className="flex cursor-pointer items-center gap-2 text-[10.5px] text-[var(--cv-ink-soft)]">
                    <input type="checkbox" checked={mapSpread === 1} onChange={(e) => setMapSpread(e.target.checked ? 1 : 0)} className="accent-[var(--cv-gold)]" />
                    include adjacent years (±1)
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-[10.5px] text-[var(--cv-ink-soft)]">
                    <input type="checkbox" checked={mapAllYears} onChange={(e) => setMapAllYears(e.target.checked)} className="accent-[var(--cv-gold)]" />
                    show all years 1998–2026
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-[10.5px] text-[var(--cv-ink-soft)]">
                    <input type="checkbox" checked={showInfra} onChange={(e) => setShowInfra(e.target.checked)} className="accent-[var(--cv-gold)]" />
                    infrastructure assets layer ({data.infra.features.length})
                  </label>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5 border-t border-[var(--cv-line)] pt-2 text-center">
                  <div>
                    <div className="font-data text-[15px] font-bold text-[var(--cv-ink)]">{mapScope.length}</div>
                    <div className="font-data text-[8px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">in scope</div>
                  </div>
                  <div>
                    <div className="font-data text-[15px] font-bold text-[var(--cv-gold)]">{mapLocated.length}</div>
                    <div className="font-data text-[8px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">mapped</div>
                  </div>
                  <div>
                    <div className="font-data text-[15px] font-bold text-[var(--cv-unknown)]">{mapUnlocated.length}</div>
                    <div className="font-data text-[8px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">off-map · U</div>
                  </div>
                </div>
              </div>

              {/* unlocated events — never invented coordinates */}
              <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-data text-[8.5px] uppercase tracking-[0.16em] text-[var(--cv-grey)]">unlocated events</span>
                  <GradeChip grade="U" title="no honest coordinate — kept off-map" />
                </div>
                <p className="mt-1 text-[9.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                  No real place is named in these records; coordinates are never invented.
                </p>
                <ul className="scroll-slim mt-2 max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
                  {mapUnlocated.map((r) => (
                    <li key={r.id}>
                      <button
                        onClick={() => setSelectedId(r.id === selectedId ? null : r.id)}
                        className={`w-full rounded-[6px] border px-2 py-1.5 text-left transition-colors ${
                          r.id === selectedId
                            ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)]"
                            : "border-[var(--cv-line)] hover:border-[var(--cv-line-strong)] hover:bg-[var(--cv-surface-2)]"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="font-data text-[9px] text-[var(--cv-gold-bright)]">{r.date ?? "—"}</span>
                          <GradeChip grade={confidenceGrade(r.confidence)} title={`confidence: ${r.confidence ?? "ungraded"}`} />
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[10.5px] font-semibold leading-snug text-[var(--cv-ink)]">{r.title}</span>
                        <span className="mt-0.5 block font-data text-[8.5px] text-[var(--cv-grey)]">
                          {r.province ?? "unattributed"}{r.location ? ` · ${r.location}` : ""}
                        </span>
                      </button>
                    </li>
                  ))}
                  {mapUnlocated.length === 0 && (
                    <li className="py-2 text-center text-[10.5px] text-[var(--cv-ink-soft)]">
                      every event in scope is geolocated
                    </li>
                  )}
                </ul>
              </div>
            </aside>
          </div>
          <SourceNote>
            watch.json — public-source register ({data.watch.meta.updated ?? "date unrecorded"}); marker coordinates resolved from
            settlement names the records themselves carry (cities.json lat/lng, Wikidata P625). Principle: {data.watch.meta.principle ?? "public-source only"}
          </SourceNote>
        </div>
      </Panel>

      {/* ============ 3. RESEARCH ERAS STRIP ============ */}
      <Panel>
        <div className="p-4">
          <SectionTitle
            kicker="research eras"
            title="Six eras of northern political history"
            right={<MonoTag>click an era to window the ledger</MonoTag>}
          />
          <div className="scroll-slim flex gap-3 overflow-x-auto pb-1">
            {data.eras.eras.map((e) => {
              const active = eraSel === e.id;
              return (
                <button
                  key={e.id}
                  onClick={() => toggleEra(e.id)}
                  aria-pressed={active}
                  className={`w-[248px] shrink-0 rounded-[8px] border p-3 text-left transition-colors ${
                    active
                      ? "border-[var(--cv-gold)]/60 bg-[var(--cv-navy-2)] ring-1 ring-[var(--cv-gold)]/30"
                      : "border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 hover:border-[var(--cv-line-strong)]"
                  }`}
                >
                  <div className="font-data text-[9.5px] tracking-[0.12em] text-[var(--cv-gold)]">{e.from} → {e.to}</div>
                  <div className={`mt-1 text-[12px] font-bold leading-snug ${active ? "text-[var(--cv-gold)]" : "text-[var(--cv-ink)]"}`}>{e.label}</div>
                  <p className="mt-1.5 line-clamp-3 text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">{e.summary}</p>
                  <div className="mt-2 font-data text-[8.5px] uppercase tracking-[0.12em] text-[var(--cv-grey)]">
                    {eraCounts.get(e.id) ?? 0} register events {active ? "· filtering ledger" : ""}
                  </div>
                </button>
              );
            })}
          </div>
          <SourceNote>research_eras.json — 6 eras, 42 multi-source political events, CIVITAS 14-class source protocol</SourceNote>
        </div>
      </Panel>

      {/* ============ 4. PUBLIC EVENT REGISTER ============ */}
      <Panel>
        <div className="p-4">
          <SectionTitle
            kicker="public event register · §6.4"
            title="The event ledger — every record carries its source"
            right={
              <div className="relative">
                <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-[var(--cv-grey)]" aria-hidden="true" />
                <input
                  value={regQ}
                  onChange={(e) => setRegQ(e.target.value)}
                  placeholder="search title, description, location…"
                  aria-label="Search event register"
                  className="w-[220px] rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)] py-1 pl-7 pr-2 text-[11.5px] text-[var(--cv-ink)] placeholder:text-[var(--cv-grey)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
                />
              </div>
            }
          />
          {/* filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setRegType("all")}
              aria-pressed={regType === "all"}
              className={`rounded-[5px] border px-2 py-[3px] font-data text-[9.5px] uppercase tracking-[0.1em] ${
                regType === "all" ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
              }`}
            >
              all · {totalRecords}
            </button>
            {typeCounts.map(([t, n]) => (
              <button
                key={t}
                onClick={() => setRegType(regType === t ? "all" : t)}
                aria-pressed={regType === t}
                className={`inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-[3px] font-data text-[9.5px] uppercase tracking-[0.1em] ${
                  regType === t ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
                }`}
              >
                <span aria-hidden="true" className={`inline-block h-[7px] w-[7px] ${t === "public-gathering" ? "rotate-45 rounded-[1px]" : "rounded-full"}`}
                  style={{ background: (EVENT_TYPES[t] ?? FALLBACK_TYPE).color }} />
                {(EVENT_TYPES[t] ?? FALLBACK_TYPE).label} · {n}
              </button>
            ))}
            <select
              value={regRegion}
              onChange={(e) => setRegRegion(e.target.value)}
              aria-label="Filter register by region"
              className="rounded-[5px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-[4px] font-data text-[9.5px] uppercase tracking-[0.1em] text-[var(--cv-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
            >
              <option value="ALL">all regions</option>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              <option value="FEDERAL">FEDERAL</option>
              <option value="NONE">unattributed</option>
            </select>
            <select
              value={eraSel ?? (yearSel === "all" ? "all" : `y${yearSel}`)}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "all") clearWindow();
                else if (v.startsWith("y")) { setEraSel(null); setYearSel(Number(v.slice(1))); }
                else { setEraSel(v); setYearSel("all"); }
              }}
              aria-label="Filter register by year or era window"
              className="rounded-[5px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-[4px] font-data text-[9.5px] uppercase tracking-[0.1em] text-[var(--cv-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
            >
              <option value="all">all years</option>
              {Array.from({ length: YEAR_MAX - YEAR_MIN + 1 }, (_, i) => YEAR_MAX - i).map((y) => (
                <option key={y} value={`y${y}`}>{y}</option>
              ))}
              {data.eras.eras.map((e) => (
                <option key={e.id} value={e.id}>era: {e.label.slice(0, 38)}</option>
              ))}
            </select>
            {(eraSel || yearSel !== "all") && (
              <button onClick={clearWindow}
                className="inline-flex items-center gap-1 rounded-[5px] border border-[var(--cv-gold)]/40 bg-[var(--cv-navy-2)] px-2 py-[3px] font-data text-[9px] uppercase tracking-[0.1em] text-[var(--cv-gold)]">
                <X size={10} /> {era ? `era ${era.from} → ${era.to}` : `year ${yearSel}`}
              </button>
            )}
            <span className="ml-auto font-data text-[9.5px] text-[var(--cv-ink-soft)]">{filteredRecords.length} of {totalRecords} records</span>
          </div>

          {/* ledger rows */}
          <div className="mt-3">
            {filteredRecords.map((rec) => {
              const open = expanded.has(rec.id);
              const isGathering = rec.eventType === "public-gathering";
              const tmeta = EVENT_TYPES[rec.eventType] ?? FALLBACK_TYPE;
              const hit = locatedById.get(rec.id) ?? null;
              return (
                <div key={rec.id} className={`border-t border-[var(--cv-line)] ${isGathering ? "bg-[var(--cv-gold)]/[0.045]" : ""}`}>
                  <button
                    onClick={() => toggleExpand(rec.id)}
                    aria-expanded={open}
                    className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 px-3 py-2 text-left hover:bg-[var(--cv-surface-2)]/50"
                  >
                    <span
                      className="inline-flex items-center gap-1.5 rounded-[4px] border px-1.5 py-[2px] font-data text-[8.5px] uppercase tracking-[0.1em]"
                      style={{ color: tmeta.color, borderColor: `${tmeta.color}55`, background: `${tmeta.color}12` }}
                    >
                      <span aria-hidden="true" className={`inline-block h-[7px] w-[7px] ${isGathering ? "rotate-45 rounded-[1px]" : "rounded-full"}`} style={{ background: tmeta.color }} />
                      {tmeta.label}
                    </span>
                    {isGathering ? <Flag size={11} className="shrink-0 text-[var(--cv-gold-bright)]" aria-label="public gathering" /> : null}
                    <span className="font-data text-[10.5px] font-semibold text-[var(--cv-gold-bright)]">{rec.date ?? "—"}</span>
                    <span className="min-w-[200px] flex-1 text-[12px] font-semibold leading-snug text-[var(--cv-ink)]">{rec.title}</span>
                    {rec.province
                      ? <StatusChip tone={PROVINCE_TONE[rec.province] ?? "unknown"}>{rec.province}</StatusChip>
                      : <UnknownChip label="no province" />}
                    {rec.location ? (
                      <span className="inline-flex max-w-[200px] items-center gap-1 rounded-[4px] border border-[var(--cv-line)] px-1.5 py-[1px] font-data text-[9px] text-[var(--cv-ink-soft)]">
                        <MapPin size={9} aria-hidden="true" /><span className="truncate">{rec.location}</span>
                      </span>
                    ) : null}
                    <GradeChip grade={confidenceGrade(rec.confidence)} title={`confidence: ${rec.confidence ?? "ungraded"}`} />
                    <span className="font-data text-[9px] text-[var(--cv-ink-soft)]">{rec.sourceCount ?? (rec.sources?.length ?? 0)} src</span>
                    <ChevronDown size={12} className={`shrink-0 text-[var(--cv-grey)] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {open ? (
                    <div className="px-3 pb-3 pt-1">
                      <EventDetailBody rec={rec} hit={hit} />
                      {hit ? (
                        <button
                          onClick={() => openFromLedger(rec)}
                          className="mt-2 inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] px-2.5 py-1.5 font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-gold)] hover:bg-[var(--cv-navy)]"
                        >
                          <MapPin size={11} /> locate on map
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
            {filteredRecords.length === 0 && (
              <div className="border-t border-[var(--cv-line)] px-3 py-6 text-center text-[11.5px] text-[var(--cv-ink-soft)]">
                No records match this filter — the register never pads itself.
              </div>
            )}
          </div>
          <SourceNote>
            watch.json ({totalRecords} records) merged from research_eras.json + timeline.json verified registers;
            attendance figures are never estimated — absent attendance reads &quot;not published (grade U)&quot;
          </SourceNote>
        </div>
      </Panel>

      {/* ============ 5. INFRASTRUCTURE LAYER ============ */}
      <Panel>
        <div className="p-4">
          <SectionTitle
            kicker="infrastructure layer"
            title="Verified assets — energy, corridors, crossings"
            right={<MonoTag>{data.infra.features.length} assets · coords OSM-derived approximate</MonoTag>}
          />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {data.infra.features.map((f, i) => {
              const p = f.properties;
              const status = (p.Status ?? "").toLowerCase();
              const tone: "verified" | "pending" | "hazard" | "unknown" =
                status.includes("operational") || status.includes("open") ? "verified"
                : status.includes("destroyed") ? "hazard"
                : status.includes("construction") || status.includes("closing") || status.includes("restarted") ? "pending"
                : "unknown";
              return (
                <div key={i} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[12.5px] font-bold leading-snug text-[var(--cv-ink)]">{p.Asset ?? "Asset"}</h3>
                    {p.Status ? <StatusChip tone={tone}>{p.Status}</StatusChip> : <UnknownChip label="status unverified" />}
                  </div>
                  <div className="mt-1 font-data text-[9.5px] text-[var(--cv-gold)]">{p.Type ?? "type unrecorded"}</div>
                  {p.Location ? <div className="mt-1 text-[10.5px] text-[var(--cv-ink-soft)]">{p.Location}</div> : null}
                  {p["Verified facts"] ? (
                    <p className="mt-1.5 line-clamp-4 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">{p["Verified facts"]}</p>
                  ) : null}
                  <div className="mt-2 border-t border-[var(--cv-line)] pt-1.5 font-data text-[8.5px] leading-relaxed text-[var(--cv-grey)]">
                    {p.Source ? `src: ${p.Source}` : "src unrecorded"}
                    {p["Last verified"] ? ` · verified ${p["Last verified"]}` : ""}
                    {p.coordConfidence ? ` · ${p.coordConfidence}` : ""}
                  </div>
                </div>
              );
            })}
          </div>
          <SourceNote>geo/infra.geojson — Suki Kinari 884 MW, Dasu, Diamer-Bhasha, Lowari Tunnel, Swat Motorway, KKH realignment, Skardu airport, Hassanabad bridge and more</SourceNote>
        </div>
      </Panel>

      {/* ============ 6. SETTLEMENT EXPLORER ============ */}
      <Panel>
        <div className="p-4">
          <SectionTitle
            kicker="settlement explorer"
            title="478 settlements — coordinates verified, unknowns preserved"
            right={<MonoTag>{filteredSettlements.length} shown · {settlePublished} published populations</MonoTag>}
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={settleRegion}
              onChange={(e) => { setSettleRegion(e.target.value); setSettleDistrict("all"); }}
              aria-label="Filter settlements by region"
              className="rounded-[5px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-[4px] font-data text-[9.5px] uppercase tracking-[0.1em] text-[var(--cv-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
            >
              <option value="ALL">all regions</option>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select
              value={settleDistrict}
              onChange={(e) => setSettleDistrict(e.target.value)}
              aria-label="Filter settlements by district"
              className="max-w-[180px] rounded-[5px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-[4px] font-data text-[9.5px] uppercase tracking-[0.1em] text-[var(--cv-ink)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
            >
              <option value="all">all districts</option>
              {settleDistrictOptions.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {settleTypeOptions.map(([t, n]) => (
              <button
                key={t}
                onClick={() => setSettleType(settleType === t ? "all" : t)}
                aria-pressed={settleType === t}
                className={`rounded-[5px] border px-2 py-[3px] font-data text-[9.5px] uppercase tracking-[0.1em] ${
                  settleType === t ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
                }`}
              >
                {t} · {n}
              </button>
            ))}
            <input
              value={settleQ}
              onChange={(e) => setSettleQ(e.target.value)}
              placeholder="filter name or district…"
              aria-label="Filter settlements"
              className="w-[180px] rounded-[6px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-1 text-[11.5px] text-[var(--cv-ink)] placeholder:text-[var(--cv-grey)] focus:outline-none focus:ring-1 focus:ring-[var(--cv-gold)]/40"
            />
          </div>
          <div className="scroll-slim mt-3 max-h-96 overflow-y-auto rounded-[8px] border border-[var(--cv-line)]">
            <table className="w-full min-w-[680px] text-left">
              <thead className="sticky top-0 bg-[var(--cv-navy)]">
                <tr className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                  <th className="px-3 py-2">Settlement</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">District</th>
                  <th className="px-3 py-2">Region</th>
                  <th className="px-3 py-2">Population</th>
                  <th className="px-3 py-2">Coordinate source</th>
                  <th className="px-3 py-2">Conf.</th>
                </tr>
              </thead>
              <tbody>
                {filteredSettlements.map((c) => (
                  <tr key={c.id} className="border-t border-[var(--cv-line)] hover:bg-[var(--cv-surface-2)]/60">
                    <td className="px-3 py-1.5 text-[12px] font-semibold text-[var(--cv-ink)]">{c.name}</td>
                    <td className="px-3 py-1.5 font-data text-[10px] uppercase tracking-[0.08em] text-[var(--cv-ink-soft)]">{c.type || "unclassified"}</td>
                    <td className="px-3 py-1.5 text-[11.5px] text-[var(--cv-ink-soft)]">{c.district}</td>
                    <td className="px-3 py-1.5 font-data text-[10px] text-[var(--cv-ink-soft)]">{c.region}</td>
                    <td className="whitespace-nowrap px-3 py-1.5 font-data text-[11px] text-[var(--cv-ink)]">
                      {typeof c.population === "number"
                        ? <>{fmtPop(c.population)} <span className="text-[9px] text-[var(--cv-grey)]">({c.populationYear ?? "year unrecorded"})</span></>
                        : <UnknownChip label="not published (U)" />}
                    </td>
                    <td className="max-w-[210px] truncate px-3 py-1.5 font-data text-[9.5px] text-[var(--cv-grey)]" title={c.coordSource ?? "coordinate source unrecorded"}>
                      {c.coordSource ?? "—"}
                    </td>
                    <td className="px-3 py-1.5">
                      <GradeChip grade={confidenceGrade(c.popConfidence)} title={`population confidence: ${c.popConfidence ?? "unknown"}`} />
                    </td>
                  </tr>
                ))}
                {filteredSettlements.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-4 text-center text-[11.5px] text-[var(--cv-ink-soft)]">No settlements match this filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <SourceNote>
            cities.json — Wikidata P625 coordinates with per-row coordSource; populations from PBS 2023 census where published;
            every unknown preserved as null, mapped district assignment via point-in-polygon (districtMapMethod per row)
          </SourceNote>
        </div>
      </Panel>
    </div>
  );
}
