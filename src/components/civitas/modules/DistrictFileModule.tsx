"use client";

/**
 * MODULE: DISTRICT INTELLIGENCE FILES — the complete district engine (directive §7).
 *
 * Left rail = searchable 60-district register (region chips seeded from the global
 * regionFilter prop, population chip per row, DOSSIER badge for the 20 dossiered
 * districts). Right surface = the full profile: illustrated header, Leaflet mini-map,
 * census bar chart, 2024 mandate, literacy vs platform-computed regional mean,
 * who-rules + key figures, problems register, win-strategy plays, regional forecast
 * context, honest money/banking missing-data panel, district-adjacent event mentions,
 * and a source documents panel with print-to-PDF + copy-brief downloads.
 *
 * Honesty rules enforced throughout: nulls render as grade-U states, sources only
 * link out when the register carries a real URL, severity/approval are never
 * invented, all means/percentiles are labelled "platform-computed".
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Copy, Download, ExternalLink, FileText, RefreshCw, Search } from "lucide-react";
import { fetchJson, fmtNum, fmtPop, PARTY_META } from "@/lib/civitas";
import {
  GradeChip,
  HonestEmpty,
  Loading,
  MiniBar,
  MonoTag,
  Panel,
  SectionTitle,
  SourceNote,
  Stat,
  StatusChip,
  UnknownChip,
} from "../ui/primitives";

/* ------------------------------------------------------------------ types */

type PopSeries = {
  y1961: number | null;
  y1971: number | null;
  y1981: number | null;
  y1998: number | null;
  y2017: number | null;
  y2023: number | null;
  growth1998_2023: number | null;
  source: string;
  confidence: string;
};

type SeatRow = {
  seats: number;
  PTI: number;
  JUI_F: number;
  PML_N: number;
  PPP: number;
  PTI_P: number;
  ANP: number;
  IND: number;
};

type StrategyPlay = { id: string; title: string; why: string; actions: string[] };

type DistrictRecord = {
  district: string;
  region: "KP" | "GB" | "AJK";
  division: string | null;
  hq: string | null;
  areaKm2: number | null;
  population: PopSeries;
  literacy2023: number | null;
  tehsils: number | null;
  settlements: { recorded: number; largest: { name: string; population: number | null; year: string | null } | null };
  politics2024: SeatRow | null;
  winnerParty2024: string | null;
  whoRules: { party: string; basis: string } | null;
  keyFigures: { name: string; role: string }[];
  problems: { id: string; title: string; detail: string | null; sources: string[] }[];
  winStrategy: StrategyPlay[] | null;
  dossierConfidence: string | null;
  forecastContext: {
    regionForecast: { label: string; forecast: { party: string; probability: number; drivers: string[]; basis: string }[] };
    label: string;
  };
  money: { districtBudget: number | string | null; districtBudgetNote: string; banking: number | string | null; bankingNote: string; poverty: number | string | null };
  boundarySrc: string;
};

type DistrictDeep = {
  meta: { title?: string; updated?: string; districtCount?: number; dossierCount?: number; provenance?: string };
  districts: DistrictRecord[];
};

type CityFeature = {
  properties: { name: string; type: string; district: string; region: string; population: number | string | null; populationYear: string | null; confidence: string };
  geometry: { coordinates: [number, number] };
};
type CityFC = { features: CityFeature[] };

type DistrictFeature = {
  properties: { name: string; region: string; division: string; pcode: string };
  geometry: unknown;
  labelPoint?: [number, number];
};
type GeoFC = { features: DistrictFeature[] };

type EraEvent = { id: string; date: string; title: string; description?: string | null; category?: string | null };
type ErasFile = { events: EraEvent[] };

type WatchRecord = { id: string; title: string; date: string; eventType: string; description?: string | null; location?: string | null; confidence?: string };
type WatchFile = { records: WatchRecord[] };

type BriefPayload = {
  district: DistrictRecord;
  regionMean: number | null;
  litN: number;
  growthPct: number | null;
  growthN: number;
  updated: string;
  generated: string;
  mentionsTotal: number;
};

/* -------------------------------------------------------------- constants */

const REGIONS: { key: "ALL" | "KP" | "GB" | "AJK"; label: string }[] = [
  { key: "ALL", label: "ALL" },
  { key: "KP", label: "KP" },
  { key: "GB", label: "GB" },
  { key: "AJK", label: "AJK" },
];

const REGION_FULL: Record<string, string> = {
  KP: "Khyber Pakhtunkhwa",
  GB: "Gilgit-Baltistan",
  AJK: "Azad Jammu & Kashmir",
};

const MANDATE_KEYS = ["PTI", "JUI_F", "PML_N", "PPP", "PTI_P", "ANP", "IND"] as const;

/* dark-terminal literals for SVG internals (recharts attributes cannot take var()) */
const INK = "#e8ecf1";
const INK_SOFT = "#9aa4b0";
const GREY = "#6d7682";
const LINE = "#262c35";
const LINE_STRONG = "#333a45";
const GOLD = "#d4a656";
const VERIFIED = "#4e9c6f";

const TOOLTIP_STYLE = {
  background: "#172334",
  border: `1px solid ${LINE_STRONG}`,
  borderRadius: 8,
  padding: "6px 10px",
  fontSize: 11,
  color: INK,
} as const;
const TOOLTIP_LABEL = { color: INK, fontWeight: 700, fontSize: 11 } as const;
const TOOLTIP_ITEM = { color: INK_SOFT, fontSize: 11 } as const;

/* --------------------------------------------------------------- helpers */

function partyColor(key: string): string {
  return PARTY_META[key]?.color ?? "#8a9188";
}

function partyShort(key: string): string {
  return PARTY_META[key]?.short ?? key.replace(/_/g, "-");
}

function extractUrl(s: string): string | null {
  const m = s.match(/https?:\/\/[^\s)"']+/);
  return m ? m[0] : null;
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const out = parts.slice(0, 2).map((w) => (w[0] ?? "").toUpperCase()).join("");
  return out || "?";
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function hasDossier(x: DistrictRecord): boolean {
  return Array.isArray(x.winStrategy) && x.winStrategy.length > 0;
}

/* ---------------------------------------------------------- small pieces */

/** Original gold line-art terrain motif — subtle, aria-hidden. */
function TerrainMark() {
  return (
    <svg viewBox="0 0 132 60" className="h-[52px] w-[116px] shrink-0 opacity-90" aria-hidden="true">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="106" cy="15" r="7.5" style={{ stroke: "var(--cv-gold)" }} strokeWidth="1.4" opacity="0.85" />
        <path d="M2 50 L30 20 L48 40 L66 10 L88 36 L106 22 L130 48" style={{ stroke: "var(--cv-gold)" }} strokeWidth="1.8" />
        <path d="M66 10 L60 22 L66 26 L72 18 Z" style={{ stroke: "var(--cv-gold)" }} strokeWidth="0.9" opacity="0.55" />
        <path d="M2 56 L26 38 L50 52 L72 34 L96 50 L118 40 L130 52" style={{ stroke: "var(--cv-gold)" }} strokeWidth="1" opacity="0.4" />
        <path d="M14 47 h10 M120 45 h8" style={{ stroke: "var(--cv-gold)" }} strokeWidth="1" opacity="0.5" />
      </g>
    </svg>
  );
}

function ChartHead({ title, subtitle, right }: { title: string; subtitle: string; right?: React.ReactNode }) {
  return (
    <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="font-data text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--cv-ink)]">{title}</div>
        <div className="mt-0.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{subtitle}</div>
      </div>
      {right}
    </div>
  );
}

function ChartSource({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-2.5 border-t border-[var(--cv-line)] pt-2 font-data text-[9px] uppercase leading-relaxed tracking-[0.06em] text-[var(--cv-grey)]">
      source · {children}
    </p>
  );
}

/** Source chip: a real external link when the register carries a URL, otherwise an honest non-link citation. */
function SourceChip({ source }: { source: string }) {
  const url = extractUrl(source);
  const label = source.length > 44 ? `${source.slice(0, 44)}…` : source;
  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        title={`Open external source: ${url}`}
        className="inline-flex max-w-full items-center gap-1 rounded-[4px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/10 px-1.5 py-[2px] font-data text-[9px] text-[var(--cv-gold)] transition-colors hover:bg-[var(--cv-gold)]/20"
      >
        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </a>
    );
  }
  return (
    <span
      title="Citation registered without a URL — platform register reference; no link is fabricated"
      className="inline-flex max-w-full items-center gap-1 rounded-[4px] border border-dashed border-[var(--cv-unknown)]/40 bg-transparent px-1.5 py-[2px] font-data text-[9px] text-[var(--cv-ink-soft)]"
    >
      <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
}

function SourceLinkButton({ source }: { source: string }) {
  const url = extractUrl(source);
  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        title={`Open external source: ${url}`}
        className="inline-flex shrink-0 items-center gap-1 rounded-[5px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/10 px-1.5 py-[3px] font-data text-[9px] font-bold uppercase tracking-wider text-[var(--cv-gold)] transition-colors hover:bg-[var(--cv-gold)]/20"
      >
        <ExternalLink className="h-3 w-3" aria-hidden="true" /> open
      </a>
    );
  }
  return (
    <span
      title="No URL recorded in the register — citation kept verbatim, never linked to a guessed address"
      className="inline-flex shrink-0 items-center rounded-[5px] border border-dashed border-[var(--cv-unknown)]/40 px-1.5 py-[3px] font-data text-[9px] uppercase tracking-wider text-[var(--cv-unknown)]"
    >
      no url
    </span>
  );
}

function Monogram({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--cv-gold)]/60 bg-[var(--cv-gold)]/10 font-data text-[10.5px] font-bold text-[var(--cv-gold)]"
    >
      {initials(name)}
    </span>
  );
}

/* ------------------------------------------------------------ mini map */

function DistrictMiniMap({
  name,
  geo,
  cities,
  onShown,
}: {
  name: string;
  geo: GeoFC;
  cities: CityFeature[];
  onShown: (v: { name: string; n: number }) => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let map: import("leaflet").Map | null = null;

    (async () => {
      try {
        const L = (await import("leaflet")).default;
        if (cancelled || !boxRef.current) return;
        map = L.map(boxRef.current, { zoomControl: true, scrollWheelZoom: false });
        map.setView([35.1, 72.7], 7);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 12,
          attribution: "© OpenStreetMap contributors",
        }).addTo(map);

        const others = {
          type: "FeatureCollection",
          features: geo.features.filter((f) => f.properties.name !== name),
        } as unknown as GeoJSON.GeoJsonObject;
        L.geoJSON(others, {
          style: () => ({ color: "#39463b", weight: 0.7, fillColor: "#1d241f", fillOpacity: 0.5 }),
        }).addTo(map);

        const sel = geo.features.find((f) => f.properties.name === name);
        let fitted = false;
        if (sel) {
          const layer = L.geoJSON(sel as unknown as GeoJSON.GeoJsonObject, {
            style: () => ({ color: GOLD, weight: 2, fillColor: GOLD, fillOpacity: 0.24 }),
          }).addTo(map);
          const b = layer.getBounds();
          if (b.isValid()) {
            map.fitBounds(b.pad(0.3), { animate: false });
            fitted = true;
          }
        }
        if (!fitted) map.setView([35.1, 72.7], 6);

        let drawn = 0;
        for (const c of cities) {
          const [lng, lat] = c.geometry.coordinates;
          const pop = typeof c.properties.population === "number" ? c.properties.population : null;
          const r = pop !== null ? Math.max(3.5, Math.min(14, Math.sqrt(pop) / 95)) : 3.5;
          L.circleMarker([lat, lng], {
            radius: r,
            color: pop !== null ? GOLD : "#5f6d60",
            weight: 1.2,
            fillColor: pop !== null ? "#e2b96c" : "#39463b",
            fillOpacity: pop !== null ? 0.8 : 0.6,
          })
            .bindTooltip(
              pop !== null
                ? `${c.properties.name} · ${fmtNum(pop)} (${c.properties.populationYear ?? "year n/a"})`
                : `${c.properties.name} · population not published`,
              { direction: "top" },
            )
            .addTo(map);
          drawn += 1;
        }
        if (!cancelled) onShown({ name, n: drawn });
      } catch {
        if (!cancelled) onShown({ name, n: 0 });
      }
    })();

    return () => {
      cancelled = true;
      if (map) map.remove();
    };
  }, [geo, name, cities, onShown]);

  return (
    <div className="relative overflow-hidden rounded-[8px] border border-[var(--cv-line)]">
      <div ref={boxRef} className="h-[260px] w-full" role="application" aria-label={`Mini map of ${name} district and its registered settlements`} />
    </div>
  );
}

/* ------------------------------------------------------- brief builders */

function buildBriefText(p: BriefPayload): string {
  const d = p.district;
  const L: string[] = [];
  const push = (s = "") => L.push(s);

  push("CIVITAS — NORTHERN INTELLIGENCE TERMINAL");
  push(`DISTRICT BRIEF — ${d.district.toUpperCase()} (${REGION_FULL[d.region] ?? d.region})`);
  push(`Register updated ${p.updated} · Generated ${p.generated}`);
  push("");
  push("IDENTITY");
  push(
    `  Division: ${d.division ?? "unknown"} | HQ: ${d.hq ?? "unknown"} | Area: ${
      d.areaKm2 != null ? `${fmtNum(Math.round(d.areaKm2))} km2` : "unknown"
    }${d.tehsils != null ? ` | Tehsils: ${d.tehsils}` : " | Tehsils: not published"}`,
  );
  push(`  Boundary source: ${d.boundarySrc}`);
  push("");
  push("POPULATION (PBS/GB P&D/AJK census series, as published)");
  const years: [string, number | null][] = [
    ["1961", d.population.y1961],
    ["1971", d.population.y1971],
    ["1981", d.population.y1981],
    ["1998", d.population.y1998],
    ["2017", d.population.y2017],
    ["2023", d.population.y2023],
  ];
  for (const [yr, v] of years) if (v != null) push(`  ${yr}: ${fmtNum(v)}`);
  if (d.population.growth1998_2023 != null) push(`  Growth 1998-2023: +${d.population.growth1998_2023.toFixed(1)}%`);
  push(`  Census data confidence: ${d.population.confidence}`);
  push(`  Source: ${d.population.source}`);
  push("");
  push("LITERACY & GROWTH CONTEXT (platform-computed, not official)");
  if (d.literacy2023 != null) push(`  Literacy 2023: ${d.literacy2023}%`);
  else push("  Literacy 2023: not published (grade U)");
  if (p.regionMean != null) push(`  Regional mean literacy: ${p.regionMean.toFixed(2)}% (platform-computed over n=${p.litN} districts)`);
  if (p.growthPct != null) push(`  Growth percentile within region: ~p${p.growthPct} (platform-computed, n=${p.growthN})`);
  push("");
  push("2024 MANDATE");
  if (d.politics2024) {
    for (const k of MANDATE_KEYS) {
      const v = d.politics2024[k];
      if (v > 0) push(`  ${partyShort(k)}: ${v} seat${v === 1 ? "" : "s"}`);
    }
    push(`  Total general seats: ${d.politics2024.seats} | Winner: ${d.winnerParty2024 ?? "recorded plurality tie"}`);
    push("  Register: ECP 8 Feb 2024 district aggregates");
  } else {
    push("  2024 general seats not applicable / not published for this region (grade U).");
  }
  push("");
  push("GOVERNANCE");
  if (d.whoRules) {
    push(`  Who rules: ${d.whoRules.party}`);
    push(`  Basis: ${d.whoRules.basis}`);
  } else push("  Who-rules record: not assembled for this district (grade U)");
  if (d.keyFigures.length > 0) {
    push("  Key figures:");
    for (const k of d.keyFigures) push(`    - ${k.name} — ${k.role}`);
  } else push("  Key figures: none registered");
  push("");
  push("SETTLEMENTS");
  push(`  Recorded in register: ${d.settlements.recorded} (register counts, not exhaustive gazetteer lists)`);
  if (d.settlements.largest) {
    const lg = d.settlements.largest;
    push(`  Largest: ${lg.name}${lg.population != null ? ` — ${fmtNum(lg.population)}` : " — population not published"}${lg.year != null ? ` (${lg.year})` : ""}`);
  } else push("  Largest: not registered");
  push("");
  push("PROBLEMS REGISTER");
  if (d.problems.length === 0) push("  No documented problems registered for this district yet (grade U).");
  d.problems.forEach((prob, i) => {
    push(`  ${i + 1}. ${prob.title}`);
    push(`     ${prob.detail ?? "Detail not yet researched — recorded as known issue (grade U)."}`);
    if (prob.sources.length > 0) for (const s of prob.sources) push(`     source: ${s}`);
  });
  push("");
  push("WIN STRATEGY (analysis, not a poll)");
  if (hasDossier(d) && d.winStrategy) {
    d.winStrategy.forEach((play, i) => {
      push(`  Play ${i + 1}: ${play.title}`);
      push(`    ${play.why}`);
      for (const a of play.actions) push(`    action: ${a}`);
    });
  } else push("  No win-strategy dossier assembled for this district yet (grade U).");
  push("");
  push("FORECAST CONTEXT (region-level model estimate — not a district forecast)");
  push(`  Label: ${d.forecastContext.label}`);
  for (const f of d.forecastContext.regionForecast.forecast.slice(0, 3)) {
    push(`  ${f.party}: ${(f.probability * 100).toFixed(0)}% — ${f.drivers.join(" | ")}`);
  }
  push("");
  push("MONEY & BANKING (honest missing-data panel)");
  push(`  District budget: ${d.money.districtBudget ?? "null (grade U)"} — ${d.money.districtBudgetNote}`);
  push(`  Banking: ${d.money.banking ?? "null (grade U)"} — ${d.money.bankingNote}`);
  push(`  Poverty: ${d.money.poverty ?? "null (grade U)"}`);
  push("");
  push(`EVENT MENTIONS: ${p.mentionsTotal} registered event(s) reference "${d.district}" by name (client-side text match).`);
  push("");
  push("SOURCES CITED IN THIS FILE");
  const seen = new Set<string>();
  d.problems.forEach((prob) => prob.sources.forEach((s) => seen.add(s)));
  if (d.boundarySrc) seen.add(d.boundarySrc);
  if (d.population.source) seen.add(d.population.source);
  [...seen].forEach((s, i) => push(`  [${i + 1}] ${s}`));
  push("");
  push("Generated by CIVITAS from cited public sources — not an official government document.");
  return L.join("\n");
}

function buildBriefHtml(p: BriefPayload): string {
  const d = p.district;
  const years: [string, number | null][] = [
    ["1961", d.population.y1961],
    ["1971", d.population.y1971],
    ["1981", d.population.y1981],
    ["1998", d.population.y1998],
    ["2017", d.population.y2017],
    ["2023", d.population.y2023],
  ];
  const censusRows = years
    .filter(([, v]) => v != null)
    .map(([yr, v]) => `<tr><td class="mono">${yr}</td><td class="mono">${fmtNum(v as number)}</td></tr>`)
    .join("");
  const mandateRows = d.politics2024
    ? MANDATE_KEYS.filter((k) => d.politics2024![k] > 0)
        .map((k) => `<tr><td>${esc(partyShort(k))}</td><td class="mono">${d.politics2024![k]}</td></tr>`)
        .join("") +
      `<tr><td><b>Total general seats</b></td><td class="mono">${d.politics2024.seats}</td></tr>` +
      `<tr><td><b>Winner (plurality)</b></td><td>${esc(d.winnerParty2024 ? partyShort(d.winnerParty2024) : "recorded plurality tie")}</td></tr>`
    : `<tr><td colspan="2" class="u">2024 general seats not applicable / not published for this region (grade U)</td></tr>`;

  const problemsHtml = d.problems.length
    ? d.problems
        .map(
          (prob) =>
            `<li><b>${esc(prob.title)}</b><br/><span class="muted">${
              prob.detail ? esc(prob.detail) : "Detail not yet researched — recorded as known issue (grade U)."
            }</span>${
              prob.sources.length
                ? `<br/><span class="mono small">sources: ${esc(prob.sources.join(" · "))}</span>`
                : ""
            }</li>`,
        )
        .join("")
    : `<li class="u">No documented problems registered for this district yet (grade U)</li>`;

  const playsHtml = hasDossier(d) && d.winStrategy
    ? d.winStrategy
        .map(
          (play, i) =>
            `<li><b>Play ${i + 1} — ${esc(play.title)}</b> <span class="badge">model estimate — not a poll</span><br/><span class="muted">${esc(
              play.why,
            )}</span><br/><span class="small">actions: ${esc(play.actions.join(" · "))}</span></li>`,
        )
        .join("")
    : `<li class="u">No win-strategy dossier assembled for this district yet (grade U)</li>`;

  const forecastHtml = d.forecastContext.regionForecast.forecast
    .slice(0, 3)
    .map(
      (f) =>
        `<li><b>${esc(f.party)}</b> — <span class="mono">${(f.probability * 100).toFixed(0)}%</span><br/><span class="muted small">${esc(
          f.drivers.join(" | "),
        )}</span></li>`,
    )
    .join("");

  const sourcesSet = new Set<string>();
  d.problems.forEach((prob) => prob.sources.forEach((s) => seenAdd(sourcesSet, s)));
  if (d.boundarySrc) seenAdd(sourcesSet, d.boundarySrc);
  if (d.population.source) seenAdd(sourcesSet, d.population.source);
  const sourcesHtml = [...sourcesSet].map((s) => `<li class="small">${esc(s)}</li>`).join("");

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<title>CIVITAS — District Brief — ${esc(d.district)}</title>
<style>
  body { font-family: Georgia, "Times New Roman", serif; color: #14202e; background: #ffffff; margin: 30px 34px; line-height: 1.45; }
  .brand { font-family: ui-monospace, "Courier New", monospace; font-size: 10px; letter-spacing: .22em; text-transform: uppercase; color: #7a5a20; border-bottom: 2px solid #7a5a20; padding-bottom: 6px; }
  h1 { font-size: 24px; margin: 14px 0 2px; }
  h2 { font-size: 12px; text-transform: uppercase; letter-spacing: .16em; font-family: ui-monospace, "Courier New", monospace; color: #7a5a20; margin: 22px 0 6px; border-bottom: 1px solid #c6cbd2; padding-bottom: 3px; }
  table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
  th, td { border: 1px solid #98a1ad; padding: 3px 7px; text-align: left; vertical-align: top; }
  th { background: #f0ead8; font-family: ui-monospace, "Courier New", monospace; font-size: 10px; text-transform: uppercase; letter-spacing: .08em; }
  .mono { font-family: ui-monospace, "Courier New", monospace; font-size: 11px; }
  .muted { color: #5c6672; font-size: 11px; }
  .small { font-size: 10px; }
  .u { color: #7d8590; font-style: italic; }
  .meta { color: #5c6672; font-size: 11.5px; margin: 2px 0 0; }
  ul { margin: 4px 0; padding-left: 18px; }
  li { margin-bottom: 6px; font-size: 11.5px; }
  .badge { font-family: ui-monospace, "Courier New", monospace; font-size: 8.5px; text-transform: uppercase; letter-spacing: .1em; border: 1px solid #c9963c; color: #7a5a20; padding: 1px 5px; border-radius: 8px; }
  .footer { margin-top: 26px; border-top: 1px solid #98a1ad; padding-top: 8px; font-size: 10px; color: #5c6672; }
  .cols { display: flex; gap: 26px; flex-wrap: wrap; }
  .cols > div { flex: 1 1 260px; }
</style></head>
<body>
  <div class="brand">CIVITAS — Northern Intelligence Terminal · District Brief</div>
  <h1>${esc(d.district)} District — ${esc(REGION_FULL[d.region] ?? d.region)}</h1>
  <p class="meta">Division ${esc(d.division ?? "unknown")} · HQ ${esc(d.hq ?? "unknown")} · ${
    d.areaKm2 != null ? `${fmtNum(Math.round(d.areaKm2))} km²` : "area unknown"
  }${d.tehsils != null ? ` · ${d.tehsils} tehsils` : ""} · Register updated ${esc(p.updated)} · Generated ${esc(p.generated)}</p>

  <h2>Population — census series (as published)</h2>
  <table><thead><tr><th>Census year</th><th>Persons</th></tr></thead><tbody>${censusRows}${
    d.population.growth1998_2023 != null
      ? `<tr><td><b>Growth 1998–2023</b></td><td class="mono">+${d.population.growth1998_2023.toFixed(1)}%</td></tr>`
      : ""
  }</tbody></table>
  <p class="meta small">Data confidence: ${esc(d.population.confidence)} · Source: ${esc(d.population.source)}${
    years.filter(([, v]) => v != null).length < 6 ? " · Partial series — missing census years are null in the register, never interpolated." : ""
  }</p>

  <h2>Literacy &amp; growth context (platform-computed)</h2>
  <p class="small">Literacy 2023: <b class="mono">${d.literacy2023 != null ? `${d.literacy2023}%` : "not published (grade U)"}</b>${
    p.regionMean != null
      ? ` · regional mean ${p.regionMean.toFixed(2)}% (platform-computed over n=${p.litN} districts, not an official statistic)`
      : ""
  }${p.growthPct != null ? ` · growth percentile within region ≈ p${p.growthPct} (platform-computed, n=${p.growthN})` : ""}</p>

  <h2>2024 mandate — general seats by party</h2>
  <table><thead><tr><th>Party</th><th>Seats</th></tr></thead><tbody>${mandateRows}</tbody></table>
  <p class="meta small">Verified register · ECP 8 Feb 2024 district aggregates.</p>

  <h2>Governance</h2>
  ${
    d.whoRules
      ? `<p class="small"><b>Who rules:</b> ${esc(d.whoRules.party)}<br/><span class="muted">${esc(d.whoRules.basis)}</span></p>`
      : `<p class="small u">Who-rules record not assembled for this district (grade U).</p>`
  }
  ${
    d.keyFigures.length
      ? `<ul>${d.keyFigures.map((k) => `<li><b>${esc(k.name)}</b> — <span class="muted">${esc(k.role)}</span></li>`).join("")}</ul>`
      : `<p class="small u">No key figures registered (grade U).</p>`
  }

  <h2>Settlements</h2>
  <p class="small">Recorded in register: <b class="mono">${d.settlements.recorded}</b> (register counts, not exhaustive gazetteer lists)${
    d.settlements.largest
      ? ` · Largest: <b>${esc(d.settlements.largest.name)}</b>${
          d.settlements.largest.population != null ? ` — ${fmtNum(d.settlements.largest.population)}` : " — population not published"
        }${d.settlements.largest.year != null ? ` (${esc(d.settlements.largest.year)})` : ""}`
      : " · Largest: not registered"
  }</p>

  <h2>Problems register</h2>
  <ul>${problemsHtml}</ul>

  <h2>Win strategy (analysis, not a poll)</h2>
  <ul>${playsHtml}</ul>

  <h2>Forecast context — region-level model estimate (not a district forecast)</h2>
  <p class="meta small">Label: ${esc(d.forecastContext.label)} · Scope: ${esc(d.forecastContext.regionForecast.label)}</p>
  <ul>${forecastHtml}</ul>

  <h2>Money &amp; banking — honest missing-data panel</h2>
  <p class="small"><b>District budget</b> <span class="badge">grade U</span> — ${esc(d.money.districtBudgetNote)}</p>
  <p class="small"><b>Banking</b> <span class="badge">grade U</span> — ${esc(d.money.bankingNote)}</p>
  <p class="small"><b>Poverty</b> <span class="badge">grade U</span> — not researched in this register.</p>
  <p class="small">Known instead: population 2023 ${
    d.population.y2023 != null ? fmtNum(d.population.y2023) : "not published"
  } · settlements recorded ${d.settlements.recorded}.</p>

  <h2>Event mentions</h2>
  <p class="small">${p.mentionsTotal} registered event(s) in research_eras.json / watch.json reference "${esc(
    d.district,
  )}" by name (client-side text match, labelled "event mentions this district").</p>

  <h2>Sources cited in this file</h2>
  <ul>${sourcesHtml}</ul>

  <div class="footer">Generated by CIVITAS from cited public sources — not an official government document.<br/>
  Boundary source: ${esc(d.boundarySrc)} · Figures shown only from the platform's loaded register state; gaps are declared, never filled.</div>
</body></html>`;
}

function seenAdd(set: Set<string>, s: string) {
  if (s) set.add(s);
}

/* -------------------------------------------------------- main component */

export default function DistrictFileModule({ regionFilter }: { regionFilter: string }) {
  const [deep, setDeep] = useState<DistrictDeep | null>(null);
  const [geo, setGeo] = useState<GeoFC | null>(null);
  const [cities, setCities] = useState<CityFC | null>(null);
  const [eras, setEras] = useState<ErasFile | null>(null);
  const [watch, setWatch] = useState<WatchFile | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [reloadTick, setReloadTick] = useState(0);

  // region chips: null = follow the app-wide regionFilter prop; a click pins an override
  const [regionOverride, setRegionOverride] = useState<"ALL" | "KP" | "GB" | "AJK" | null>(null);
  const region: "ALL" | "KP" | "GB" | "AJK" =
    regionOverride ?? (regionFilter === "KP" || regionFilter === "GB" || regionFilter === "AJK" ? regionFilter : "ALL");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("Abbottabad");
  const [mapShown, setMapShown] = useState<{ name: string; n: number } | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const [popupNote, setPopupNote] = useState<string | null>(null);

  useEffect(() => {
    // phase is already "loading" on mount and is re-armed by the retry handler;
    // this effect only transitions forward via async callbacks.
    let alive = true;
    const core = Promise.all([
      fetchJson<DistrictDeep>("/data/district_deep.json"),
      fetchJson<GeoFC>("/data/geo/northern_districts.geojson"),
    ]);
    const aux = Promise.all([
      fetchJson<CityFC>("/data/geo/cities.geojson").catch(() => null),
      fetchJson<ErasFile>("/data/research_eras.json").catch(() => null),
      fetchJson<WatchFile>("/data/watch.json").catch(() => null),
    ]);
    core
      .then(([dd, gg]) => {
        if (!alive) return;
        setDeep(dd);
        setGeo(gg);
        return aux.then(([cc, ee, ww]) => {
          if (!alive) return;
          setCities(cc);
          setEras(ee);
          setWatch(ww);
          setPhase("ready");
        });
      })
      .catch(() => {
        if (alive) setPhase("error");
      });
    return () => {
      alive = false;
    };
  }, [reloadTick]);

  const all = useMemo(() => deep?.districts ?? [], [deep]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all
      .filter((x) => region === "ALL" || x.region === region)
      .filter((x) => !q || x.district.toLowerCase().includes(q))
      .sort((a, b) => a.district.localeCompare(b.district));
  }, [all, region, query]);

  const d = useMemo(() => list.find((x) => x.district === selected) ?? list[0] ?? null, [list, selected]);

  const districtCities = useMemo(
    () => (cities?.features ?? []).filter((c) => c.properties.district === d?.district),
    [cities, d],
  );
  const shownForSelected = mapShown && mapShown.name === d?.district ? mapShown.n : null;

  const dossierCount = useMemo(() => all.filter(hasDossier).length, [all]);

  const ctx = useMemo(() => {
    if (!d) return { litMean: null as number | null, litN: 0, growthPct: null as number | null, growthN: 0 };
    const lit = all.filter((x) => x.region === d.region && typeof x.literacy2023 === "number").map((x) => x.literacy2023 as number);
    const litMean = lit.length ? lit.reduce((a, b) => a + b, 0) / lit.length : null;
    const gr = all
      .filter((x) => x.region === d.region && typeof x.population.growth1998_2023 === "number")
      .map((x) => x.population.growth1998_2023 as number);
    const g = typeof d.population.growth1998_2023 === "number" ? d.population.growth1998_2023 : null;
    const growthPct = g !== null && gr.length > 1 ? Math.round((gr.filter((v) => v <= g).length / gr.length) * 100) : null;
    return { litMean, litN: lit.length, growthPct, growthN: gr.length };
  }, [all, d]);

  const popData = useMemo(() => {
    if (!d) return [];
    const p = d.population;
    return (
      [
        ["1961", p.y1961],
        ["1971", p.y1971],
        ["1981", p.y1981],
        ["1998", p.y1998],
        ["2017", p.y2017],
        ["2023", p.y2023],
      ] as const
    )
      .filter(([, v]) => typeof v === "number")
      .map(([year, v]) => ({ year, pop: v as number }));
  }, [d]);

  const mandateData = useMemo(() => {
    const pol = d?.politics2024;
    if (!pol) return [];
    return MANDATE_KEYS.map((k) => ({ key: k, party: partyShort(k), seats: pol[k] }))
      .filter((r) => r.seats > 0)
      .sort((a, b) => b.seats - a.seats);
  }, [d]);

  const litData = useMemo(() => {
    if (!d) return [];
    const rows: { label: string; value: number; fill: string }[] = [];
    if (d.literacy2023 != null) rows.push({ label: d.district, value: d.literacy2023, fill: GOLD });
    if (ctx.litMean != null) rows.push({ label: "region mean", value: Math.round(ctx.litMean * 100) / 100, fill: VERIFIED });
    return rows;
  }, [d, ctx]);

  const plays = d?.winStrategy ?? null;

  const mentions = useMemo(() => {
    if (!d) return { eras: [] as EraEvent[], watch: [] as WatchRecord[], total: 0, erasTotal: 0, watchTotal: 0 };
    const needle = d.district.toLowerCase();
    const hit = (s?: string | null) => !!s && s.toLowerCase().includes(needle);
    const e = (eras?.events ?? []).filter((x) => hit(x.title) || hit(x.description));
    const w = (watch?.records ?? []).filter((x) => hit(x.title) || hit(x.description) || hit(x.location));
    return { eras: e.slice(0, 6), watch: w.slice(0, 6), total: e.length + w.length, erasTotal: e.length, watchTotal: w.length };
  }, [d, eras, watch]);

  const sourceList = useMemo(() => {
    if (!d) return [] as string[];
    const set = new Set<string>();
    d.problems.forEach((p) => p.sources.forEach((s) => seenAdd(set, s)));
    seenAdd(set, d.boundarySrc);
    seenAdd(set, d.population.source);
    return [...set];
  }, [d]);

  const briefPayload = (): BriefPayload | null => {
    if (!d || !deep) return null;
    return {
      district: d,
      regionMean: ctx.litMean,
      litN: ctx.litN,
      growthPct: ctx.growthPct,
      growthN: ctx.growthN,
      updated: deep.meta?.updated ?? "unknown",
      generated:
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Karachi",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()) + " PKT",
      mentionsTotal: mentions.total,
    };
  };

  const openBriefPdf = () => {
    const p = briefPayload();
    if (!p) return;
    const win = window.open("", "_blank");
    if (!win) {
      setPopupNote("The browser blocked the brief window — allow popups for this site, then press Download again.");
      return;
    }
    setPopupNote(null);
    win.document.open();
    win.document.write(buildBriefHtml(p));
    win.document.close();
    win.focus();
    window.setTimeout(() => {
      try {
        win.print();
      } catch {
        /* print dialog refused — the written brief can still be printed with Ctrl/Cmd+P */
      }
    }, 400);
  };

  const copyBrief = () => {
    const p = briefPayload();
    if (!p) return;
    const text = buildBriefText(p);
    const fallback = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        setCopyState(ok ? "ok" : "fail");
      } catch {
        setCopyState("fail");
      }
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopyState("ok");
          window.setTimeout(() => setCopyState("idle"), 2600);
        })
        .catch(fallback);
    } else {
      fallback();
    }
  };

  /* ------------------------------------------------------- phase gates */

  if (phase === "loading") {
    return (
      <div className="space-y-5">
        <Loading what="district intelligence files" />
        <div className="grid gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
          <div className="space-y-2">
            <div className="skeleton h-[86px] w-full rounded-lg" />
            <div className="skeleton h-[320px] w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <div className="skeleton h-[150px] w-full rounded-lg" />
            <div className="skeleton h-[300px] w-full rounded-lg" />
            <div className="skeleton h-[200px] w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <Panel className="p-8 text-center">
        <p className="font-data text-[11px] uppercase tracking-[0.14em] text-[var(--cv-hazard)]">register unreachable</p>
        <p className="mx-auto mt-2 max-w-md text-[13px] text-[var(--cv-ink-soft)]">
          The district register (district_deep.json / district boundaries) could not be loaded. Nothing is shown rather than guessed.
        </p>
        <button
          onClick={() => {
            setPhase("loading");
            setReloadTick((t) => t + 1);
          }}
          className="mt-4 inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--cv-gold)]/50 bg-[var(--cv-gold)]/10 px-3 py-1.5 font-data text-[11px] font-bold text-[var(--cv-gold)] transition-colors hover:bg-[var(--cv-gold)]/20"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry load
        </button>
      </Panel>
    );
  }

  if (!d || !geo) {
    return <HonestEmpty what="No district matches this region filter / search." why="60 districts are registered; the filter combination returned zero." how="clear the search box or pick another region chip" />;
  }

  const largest = d.settlements.largest;
  const largestPop = largest?.population ?? null;

  /* ----------------------------------------------------------- render */

  return (
    <div className="space-y-5">
      {/* module masthead */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <MonoTag>directive §7 · district file engine</MonoTag>
          <h2 className="mt-1 text-[18px] font-extrabold tracking-tight text-[var(--cv-ink)] sm:text-[19px]">
            DISTRICT INTELLIGENCE FILES — <span className="text-[var(--cv-gold)]">the complete district engine</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <StatusChip tone="gold">{all.length} districts</StatusChip>
          <StatusChip tone="verified">{dossierCount} dossiers</StatusChip>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* ------------------------------------------------ left rail */}
        <Panel>
          <div className="p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <MonoTag>district register</MonoTag>
              <span className="font-data text-[9.5px] text-[var(--cv-grey)]">{list.length} shown</span>
            </div>

            <label className="relative block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--cv-grey)]" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search districts"
                aria-label="Search districts"
                className="w-full rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 py-1.5 pl-8 pr-2 font-data text-[11px] text-[var(--cv-ink)] placeholder:text-[var(--cv-grey)] focus:border-[var(--cv-gold)]/50 focus:outline-none"
              />
            </label>

            <div className="mt-2 flex gap-1" role="group" aria-label="Region filter">
              {REGIONS.map((r) => (
                <button
                  key={r.key}
                  onClick={() => setRegionOverride(r.key)}
                  aria-pressed={region === r.key}
                  className={`rounded-[5px] border px-2 py-[3px] font-data text-[10px] font-semibold transition-colors ${
                    region === r.key
                      ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]"
                      : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {/* mobile: select replaces the list */}
            <select
              value={d.district}
              onChange={(e) => setSelected(e.target.value)}
              aria-label="Select district"
              className="mt-2 w-full rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 px-2 py-1.5 font-data text-[11px] text-[var(--cv-ink)] lg:hidden"
            >
              {list.map((x) => (
                <option key={x.district} value={x.district}>
                  {x.district}
                  {hasDossier(x) ? " · dossier" : ""}
                </option>
              ))}
            </select>

            {/* desktop list */}
            <div className="scroll-slim mt-2 hidden max-h-[520px] space-y-1 overflow-y-auto pr-1 lg:block" role="listbox" aria-label="District files">
              {list.map((x) => {
                const active = x.district === d.district;
                const pop = x.population.y2023 ?? x.population.y2017;
                const popYear = x.population.y2023 != null ? "2023" : x.population.y2017 != null ? "2017" : null;
                return (
                  <button
                    key={x.district}
                    role="option"
                    aria-selected={active}
                    onClick={() => setSelected(x.district)}
                    className={`w-full rounded-[7px] border px-2.5 py-1.5 text-left transition-colors ${
                      active
                        ? "border-[var(--cv-gold)]/55 bg-[var(--cv-navy-2)]"
                        : "border-[var(--cv-line)] bg-transparent hover:border-[var(--cv-line-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate text-[12.5px] font-semibold ${active ? "text-[var(--cv-gold)]" : "text-[var(--cv-ink)]"}`}>
                        {x.district}
                      </span>
                      <span className="font-data text-[9px] text-[var(--cv-grey)]">{x.region}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                      <span>{pop != null ? `${fmtPop(pop)} pop${popYear ? ` · ${popYear}` : ""}` : "pop n/a"}</span>
                      {hasDossier(x) ? (
                        <span className="rounded-[3px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/10 px-1 text-[8.5px] font-bold tracking-wider text-[var(--cv-gold)]">
                          DOSSIER
                        </span>
                      ) : (
                        <span className="text-[8.5px] text-[var(--cv-grey)]">no file</span>
                      )}
                    </div>
                  </button>
                );
              })}
              {list.length === 0 && (
                <p className="px-1 py-2 text-[11px] text-[var(--cv-ink-soft)]">No district matches this search / region filter.</p>
              )}
            </div>

            <SourceNote>register: district_deep.json — 60 districts · HDX COD-AB boundaries · PBS / GB P&amp;D / AJK census joins</SourceNote>
          </div>
        </Panel>

        {/* --------------------------------------------- profile surface */}
        <div className="min-w-0 space-y-4">
          {/* file header */}
          <Panel navy className="overflow-hidden">
            <div className="grid-texture border-b border-[var(--cv-line)] px-4 py-3.5 sm:px-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <MonoTag>district intelligence file · {REGION_FULL[d.region] ?? d.region}</MonoTag>
                  <h3 className="mt-1 truncate text-[22px] font-extrabold tracking-tight text-[var(--cv-ink)]">{d.district} District</h3>
                  <p className="mt-1 text-[11.5px] text-[var(--cv-ink-soft)]">
                    Division {d.division ?? "unknown"} · HQ {d.hq ?? "unknown"} ·{" "}
                    {d.areaKm2 != null ? `${fmtNum(Math.round(d.areaKm2))} km²` : "area unknown"}
                    {d.tehsils != null ? ` · ${d.tehsils} tehsils` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {d.dossierConfidence ? (
                      <StatusChip tone="gold">dossier · {d.dossierConfidence} confidence</StatusChip>
                    ) : (
                      <UnknownChip label="dossier: not yet assembled (grade U)" />
                    )}
                    <span title={d.boundarySrc}>
                      <StatusChip tone="verified">boundary · HDX COD-AB</StatusChip>
                    </span>
                    <StatusChip tone={d.population.confidence === "high" ? "verified" : "pending"}>
                      census data · {d.population.confidence}
                    </StatusChip>
                    <StatusChip tone="pending">register updated {deep?.meta?.updated ?? "unknown"}</StatusChip>
                  </div>
                </div>
                <TerrainMark />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 px-4 py-3.5 sm:grid-cols-3 xl:grid-cols-6">
              <Stat
                label="Population 2023"
                value={d.population.y2023 != null ? fmtNum(d.population.y2023) : null}
                tone="gold"
                sub={
                  d.population.growth1998_2023 != null ? (
                    <span className="inline-block rounded-[3px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/10 px-1 font-data text-[9px] font-bold text-[var(--cv-gold)]">
                      +{d.population.growth1998_2023.toFixed(1)}% since 1998
                    </span>
                  ) : (
                    <UnknownChip label="growth 1998→2023 n/a" />
                  )
                }
              />
              <Stat label="Area" value={d.areaKm2 != null ? fmtNum(Math.round(d.areaKm2)) : null} unit="km²" sub="HDX COD-AB adm3 polygon" />
              <Stat label="Settlements recorded" value={d.settlements.recorded} sub="register counts, not exhaustive" />
              <Stat
                label="Largest settlement"
                value={largest?.name ?? null}
                sub={largestPop != null ? `${fmtNum(largestPop)}${largest?.year ? ` (${largest.year})` : ""}` : "population not published"}
              />
              <Stat
                label="Literacy 2023"
                value={d.literacy2023 != null ? `${d.literacy2023}%` : null}
                sub={ctx.litMean != null ? `region mean ${ctx.litMean.toFixed(2)}% (platform-computed)` : "region mean unavailable"}
              />
              <Stat
                label="2024 mandate"
                value={d.politics2024 ? `${d.politics2024.seats} seats` : null}
                sub={d.winnerParty2024 ? `winner: ${partyShort(d.winnerParty2024)}` : "not published for this region"}
              />
            </div>
          </Panel>

          {/* mini map + population chart */}
          <div className="grid gap-4 lg:grid-cols-5">
            <Panel className="lg:col-span-2">
              <div className="p-4">
                <ChartHead
                  title="Location mini-map"
                  subtitle="selected polygon in gold · neighbours faint · settlements sized by population"
                  right={<MonoTag>leaflet · OSM</MonoTag>}
                />
                <DistrictMiniMap key={d.district} name={d.district} geo={geo} cities={districtCities} onShown={setMapShown} />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                  <span>
                    {d.settlements.recorded} settlements in register ·{" "}
                    {shownForSelected === null ? "…" : `${shownForSelected} shown on map`}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-full border border-[var(--cv-gold)] bg-[var(--cv-gold)]/70" aria-hidden="true" />
                    settlement
                  </span>
                </div>
                <p className="mt-1 text-[9.5px] leading-snug text-[var(--cv-grey)]">
                  Honest count — the register lists {d.settlements.recorded} settlements; only those with coordinates in
                  cities.geojson can be drawn here.
                </p>
              </div>
            </Panel>

            <Panel className="lg:col-span-3">
              <div className="p-4">
                <ChartHead
                  title="Population by census year"
                  subtitle={`persons · census points 1961–2023 · scope: ${d.district} district boundary`}
                  right={
                    <StatusChip tone={popData.length === 6 ? "verified" : "pending"}>{popData.length}/6 census points</StatusChip>
                  }
                />
                {popData.length === 0 ? (
                  <HonestEmpty what="No published census points for this district." why="every census year is null in the register" />
                ) : (
                  <div className="h-[210px]" role="img" aria-label={`Population bar chart for ${d.district}, census years with published figures`}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={popData} margin={{ top: 6, right: 8, bottom: 0, left: -10 }}>
                        <CartesianGrid vertical={false} stroke={LINE} />
                        <XAxis dataKey="year" tick={{ fill: INK_SOFT, fontSize: 10 }} axisLine={{ stroke: LINE_STRONG }} tickLine={false} />
                        <YAxis
                          tickFormatter={(v: number) => fmtPop(v)}
                          tick={{ fill: GREY, fontSize: 9.5 }}
                          axisLine={false}
                          tickLine={false}
                          width={54}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(212,166,86,0.08)" }}
                          contentStyle={TOOLTIP_STYLE}
                          labelStyle={TOOLTIP_LABEL}
                          itemStyle={TOOLTIP_ITEM}
                          formatter={(value) => [fmtNum(Number(value)), "persons"]}
                        />
                        <Bar dataKey="pop" fill={GOLD} radius={[3, 3, 0, 0]} maxBarSize={44} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                {popData.length > 0 && popData.length < 6 && (
                  <p className="mt-1.5 text-[10px] text-[var(--cv-pending)]">
                    Partial coverage — the missing census years are null in the register (not interpolated, not estimated).
                  </p>
                )}
                <ChartSource>{d.population.source}</ChartSource>
              </div>
            </Panel>
          </div>

          {/* mandate + literacy */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <div className="p-4">
                <ChartHead
                  title="2024 mandate — seats by party"
                  subtitle="general seats · district aggregate"
                  right={<MonoTag>verified register · ECP 8 Feb 2024</MonoTag>}
                />
                {!d.politics2024 ? (
                  <HonestEmpty
                    what="2024 general seats not applicable / not published for this region (grade U)."
                    why={`${REGION_FULL[d.region] ?? d.region} is not covered by the ECP general-election district aggregate register used here.`}
                    how="region-assembly election registers (GB / AJK) when published and verified"
                  />
                ) : mandateData.length === 0 ? (
                  <HonestEmpty what="Seat register exists but no party holds recorded seats." />
                ) : (
                  <>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <StatusChip tone="gold">winner · {partyShort(d.winnerParty2024 ?? "IND")}</StatusChip>
                      <span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{d.politics2024.seats} general seats total</span>
                    </div>
                    <div className="h-[190px]" role="img" aria-label={`2024 general seats by party for ${d.district}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={mandateData} layout="vertical" margin={{ top: 0, right: 28, bottom: 0, left: 0 }}>
                          <CartesianGrid horizontal={false} stroke={LINE} />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                            tick={{ fill: GREY, fontSize: 9.5 }}
                            axisLine={{ stroke: LINE_STRONG }}
                            tickLine={false}
                          />
                          <YAxis
                            type="category"
                            dataKey="party"
                            width={64}
                            tick={{ fill: INK_SOFT, fontSize: 10.5 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            cursor={{ fill: "rgba(212,166,86,0.08)" }}
                            contentStyle={TOOLTIP_STYLE}
                            labelStyle={TOOLTIP_LABEL}
                            itemStyle={TOOLTIP_ITEM}
                            formatter={(value) => [`${Number(value)} seat(s)`, "2024"]}
                          />
                          <Bar dataKey="seats" barSize={15} radius={[0, 3, 3, 0]}>
                            {mandateData.map((row) => (
                              <Cell key={row.key} fill={partyColor(row.key)} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                )}
                <ChartSource>district_deep.json · politics2024 — ECP district aggregates (Wikipedia join, retrieved 2026-12-17)</ChartSource>
              </div>
            </Panel>

            <Panel>
              <div className="p-4">
                <ChartHead
                  title="Literacy 2023 — district vs region"
                  subtitle="percent of population · regional mean is platform-computed, not official"
                  right={d.literacy2023 != null ? <StatusChip tone="gold">{d.literacy2023}%</StatusChip> : <UnknownChip label="not published" />}
                />
                {litData.length === 0 ? (
                  <HonestEmpty what="No literacy figure for this district and no regional mean can be computed." />
                ) : (
                  <div className="h-[150px]" role="img" aria-label={`Literacy 2023 comparison for ${d.district} against the regional mean`}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={litData} margin={{ top: 10, right: 10, bottom: 0, left: -22 }}>
                        <CartesianGrid vertical={false} stroke={LINE} />
                        <XAxis dataKey="label" tick={{ fill: INK_SOFT, fontSize: 10 }} axisLine={{ stroke: LINE_STRONG }} tickLine={false} />
                        <YAxis
                          domain={[0, 100]}
                          tickFormatter={(v: number) => `${v}%`}
                          tick={{ fill: GREY, fontSize: 9.5 }}
                          axisLine={false}
                          tickLine={false}
                          width={44}
                        />
                        <Tooltip
                          cursor={{ fill: "rgba(212,166,86,0.08)" }}
                          contentStyle={TOOLTIP_STYLE}
                          labelStyle={TOOLTIP_LABEL}
                          itemStyle={TOOLTIP_ITEM}
                          formatter={(value) => [`${Number(value).toFixed(2)}%`, "literacy 2023"]}
                        />
                        <Bar dataKey="value" maxBarSize={64} radius={[3, 3, 0, 0]}>
                          {litData.map((row) => (
                            <Cell key={row.label} fill={row.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="mt-3 rounded-[7px] border border-[var(--cv-line)] px-3 py-2">
                  <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    growth 1998→2023 percentile
                  </div>
                  {d.population.growth1998_2023 != null && ctx.growthPct != null ? (
                    <div className="mt-1.5 flex items-center gap-2">
                      <MiniBar value={ctx.growthPct} max={100} />
                      <span className="whitespace-nowrap font-data text-[10.5px] text-[var(--cv-ink)]">
                        ≈ p{ctx.growthPct} · +{d.population.growth1998_2023.toFixed(1)}%
                      </span>
                    </div>
                  ) : (
                    <div className="mt-1.5">
                      <UnknownChip label="growth value not published — percentile not computable" />
                    </div>
                  )}
                  <p className="mt-1 text-[9.5px] leading-snug text-[var(--cv-grey)]">
                    Platform-computed percentile within {REGION_FULL[d.region] ?? d.region} districts holding a published
                    1998→2023 value (n={ctx.growthN}). Not an official statistic.
                  </p>
                </div>
                <ChartSource>literacy: PBS 2023 district table · mean/percentile computed client-side from the 60-district register</ChartSource>
              </div>
            </Panel>
          </div>

          {/* governance + problems */}
          <div className="grid gap-4 lg:grid-cols-5">
            <Panel className="lg:col-span-2">
              <div className="p-4">
                <SectionTitle kicker="governance" title="Who rules · key figures" />
                {d.whoRules ? (
                  <div className="rounded-[7px] border border-[var(--cv-gold)]/30 bg-[var(--cv-gold)]/5 px-3 py-2.5">
                    <div className="text-[13.5px] font-bold text-[var(--cv-gold)]">{d.whoRules.party}</div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">{d.whoRules.basis}</p>
                  </div>
                ) : (
                  <HonestEmpty
                    what="No who-rules record for this district (grade U)."
                    why="mandate mapping exists for KP districts; GB/AJK executive composition is not yet ingested"
                  />
                )}
                <div className="mt-3">
                  <div className="mb-1.5 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    key figures ({d.keyFigures.length})
                  </div>
                  {d.keyFigures.length === 0 ? (
                    <p className="rounded-[7px] border border-dashed border-[var(--cv-unknown)]/40 px-3 py-2 text-[11px] leading-relaxed text-[var(--cv-ink-soft)]">
                      No key-figure register for this district yet (grade U) — names are recorded only where multi-source
                      verified. No photos, no invented officeholders.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {d.keyFigures.map((k) => (
                        <li key={k.name} className="flex items-start gap-2.5">
                          <Monogram name={k.name} />
                          <span className="min-w-0">
                            <span className="block text-[12px] font-semibold text-[var(--cv-ink)]">{k.name}</span>
                            <span className="block text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{k.role}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <SourceNote>whoRules + keyFigures from district_deep.json — basis sentences kept verbatim</SourceNote>
              </div>
            </Panel>

            <Panel className="lg:col-span-3">
              <div className="p-4">
                <SectionTitle
                  kicker="problems register"
                  title="Documented problems"
                  right={<StatusChip tone="gold">{d.problems.length} problems documented</StatusChip>}
                />
                {d.problems.length === 0 ? (
                  <HonestEmpty
                    what="No documented problems registered for this district yet."
                    why="problem registers exist for the 20 dossiered districts"
                    how="next dossier research cycle"
                  />
                ) : (
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {d.problems.map((p) => (
                      <li key={p.id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                        <div className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{p.title}</div>
                        {p.detail ? (
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--cv-ink-soft)]">{p.detail}</p>
                        ) : (
                          <p className="mt-1.5 rounded-[5px] border border-dashed border-[var(--cv-unknown)]/40 px-2 py-1.5 text-[10.5px] text-[var(--cv-unknown)]">
                            Detail not yet researched — recorded as known issue (grade U).
                          </p>
                        )}
                        {p.sources.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {p.sources.map((s, i) => (
                              <SourceChip key={`${p.id}-${i}`} source={s} />
                            ))}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <SourceNote>severity is never invented — only register titles, details and their own citations are shown</SourceNote>
              </div>
            </Panel>
          </div>

          {/* strategy + forecast */}
          <div className="grid gap-4 lg:grid-cols-5">
            <Panel className="lg:col-span-3">
              <div className="p-4">
                <SectionTitle
                  kicker="win strategy"
                  title="Registered strategy plays"
                  right={plays && plays.length > 0 ? <MonoTag>{plays.length} plays · dossier {d.dossierConfidence}</MonoTag> : undefined}
                />
                <p className="mb-2.5 rounded-[7px] border border-[var(--cv-line)] px-3 py-2 text-[11px] leading-relaxed text-[var(--cv-ink-soft)]">
                  <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">objective · </span>
                  {plays && plays.length > 0
                    ? "Objective statement is not separately recorded in the dossier register — the registered plays below define the strategy set."
                    : "Not assembled — no dossier exists for this district yet."}
                </p>
                {plays && plays.length > 0 ? (
                  <ol className="space-y-2.5">
                    {plays.map((play, i) => (
                      <li key={play.id} className="rounded-[8px] border border-[var(--cv-gold)]/25 bg-[var(--cv-gold)]/[0.04] px-3 py-2.5">
                        <div className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] font-data text-[10.5px] font-bold text-[var(--cv-gold)]"
                          >
                            {i + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[12.5px] font-semibold text-[var(--cv-ink)]">{play.title}</span>
                              <span className="rounded-full border border-[var(--cv-pending)]/40 bg-[var(--cv-pending)]/10 px-1.5 py-[1px] font-data text-[8.5px] font-bold uppercase tracking-wider text-[var(--cv-pending)]">
                                model estimate — not a poll
                              </span>
                            </div>
                            <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">{play.why}</p>
                            <ul className="mt-1.5 space-y-0.5">
                              {play.actions.map((a, j) => (
                                <li key={j} className="flex gap-1.5 text-[10.5px] leading-snug text-[var(--cv-ink)]">
                                  <span className="shrink-0 font-data text-[var(--cv-gold)]">›</span>
                                  <span>{a}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <HonestEmpty
                    what={`No win-strategy dossier assembled for ${d.district} yet (grade U).`}
                    why="20 of 60 districts are dossiered"
                    how="next dossier research cycle"
                  />
                )}
                <SourceNote>plays are analysis, labelled as analysis — district_deep.json · winStrategy, kept verbatim</SourceNote>
              </div>
            </Panel>

            <Panel className="lg:col-span-2">
              <div className="p-4">
                <SectionTitle kicker="forecast context" title="Regional model outlook" right={<MonoTag>top 3 by probability</MonoTag>} />
                <p className="mb-2.5 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                  <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">label · </span>
                  {d.forecastContext.label}
                </p>
                <ul className="space-y-2.5">
                  {d.forecastContext.regionForecast.forecast.slice(0, 3).map((f) => (
                    <li key={f.party} className="rounded-[8px] border border-[var(--cv-line)] px-3 py-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[12px] font-semibold text-[var(--cv-ink)]">{f.party}</span>
                        <span className="font-data text-[11.5px] font-bold text-[var(--cv-gold)]">{(f.probability * 100).toFixed(0)}%</span>
                      </div>
                      <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-[var(--cv-surface-2)]">
                        <div
                          className="h-full rounded-full bg-[var(--cv-gold)]"
                          style={{ width: `${Math.max(2, Math.min(100, f.probability * 100))}%` }}
                        />
                      </div>
                      <ul className="mt-1.5 space-y-0.5">
                        {f.drivers.slice(0, 3).map((dr, i) => (
                          <li key={i} className="text-[10px] leading-snug text-[var(--cv-ink-soft)]">
                            — {dr}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
                <SourceNote>
                  region-level model estimate — explicitly not a district-level forecast ({d.forecastContext.regionForecast.label})
                </SourceNote>
              </div>
            </Panel>
          </div>

          {/* money + mentions */}
          <div className="grid gap-4 lg:grid-cols-5">
            <Panel className="lg:col-span-2">
              <div className="p-4">
                <SectionTitle kicker="money & banking" title="Missing-data panel" right={<StatusChip tone="unknown">grade U fields</StatusChip>} />
                <div className="space-y-2.5">
                  <div className="rounded-[7px] border border-dashed border-[var(--cv-unknown)]/45 bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-[var(--cv-ink)]">District budget</span>
                      <GradeChip grade="U" title="district-wise allocation not published" />
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">{d.money.districtBudgetNote}</p>
                  </div>
                  <div className="rounded-[7px] border border-dashed border-[var(--cv-unknown)]/45 bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-[var(--cv-ink)]">Banking / financial inclusion</span>
                      <GradeChip grade="U" title="no district-level series in the registers" />
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">{d.money.bankingNote}</p>
                  </div>
                  <div className="rounded-[7px] border border-dashed border-[var(--cv-unknown)]/45 bg-[var(--cv-surface-2)]/40 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-[var(--cv-ink)]">Poverty</span>
                      <UnknownChip label="not researched" />
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                      Recorded as null in the register — no district poverty series has been ingested this session.
                    </p>
                  </div>
                  <div className="rounded-[7px] border border-[var(--cv-line)] px-3 py-2.5">
                    <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-verified)]">what is known</div>
                    <ul className="mt-1.5 space-y-1 font-data text-[10.5px] leading-snug text-[var(--cv-ink)]">
                      <li>population 2023 · {d.population.y2023 != null ? fmtNum(d.population.y2023) : "not published"}</li>
                      <li>
                        largest settlement ·{" "}
                        {largest
                          ? `${largest.name}${largestPop != null ? ` — ${fmtNum(largestPop)}` : " (population not published)"}`
                          : "not registered"}
                      </li>
                      <li>settlements recorded · {d.settlements.recorded}</li>
                    </ul>
                  </div>
                </div>
                <SourceNote>money block notes are rendered verbatim from district_deep.json — nulls preserved, never filled</SourceNote>
              </div>
            </Panel>

            <Panel className="lg:col-span-3">
              <div className="p-4">
                <SectionTitle
                  kicker="event watch"
                  title="Event mentions of this district"
                  right={<StatusChip tone={mentions.total > 0 ? "verified" : "unknown"}>{mentions.total} mentions</StatusChip>}
                />
                <p className="mb-2.5 text-[10px] leading-relaxed text-[var(--cv-grey)]">
                  Client-side text match against research_eras.json (verified political events) and watch.json (public activity
                  register) — a record appears here only when its registered text mentions &ldquo;{d.district}&rdquo;. Match label:{" "}
                  <span className="font-data text-[var(--cv-ink-soft)]">event mentions this district</span>.
                </p>
                {mentions.total === 0 ? (
                  <HonestEmpty
                    what={`No registered event text mentions ${d.district}.`}
                    why="exact-name text search over the era + watch registers returned zero"
                    how="records are added when the registers themselves reference the district"
                  />
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-1.5 font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">
                        research eras ({mentions.erasTotal})
                      </div>
                      <ul className="space-y-1.5">
                        {mentions.eras.map((e) => (
                          <li key={e.id} className="rounded-[6px] border border-[var(--cv-line)] px-2.5 py-1.5">
                            <span className="font-data text-[9px] text-[var(--cv-grey)]">{e.date}</span>
                            <span className="ml-1.5 text-[11px] font-medium leading-snug text-[var(--cv-ink)]">{e.title}</span>
                            {e.category && (
                              <span className="ml-1 font-data text-[8.5px] uppercase tracking-wider text-[var(--cv-grey)]">{e.category}</span>
                            )}
                          </li>
                        ))}
                        {mentions.eras.length === 0 && <li className="text-[10.5px] text-[var(--cv-ink-soft)]">none in this register</li>}
                      </ul>
                    </div>
                    <div>
                      <div className="mb-1.5 font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-gold)]">
                        watch register ({mentions.watchTotal})
                      </div>
                      <ul className="space-y-1.5">
                        {mentions.watch.map((w) => (
                          <li key={w.id} className="rounded-[6px] border border-[var(--cv-line)] px-2.5 py-1.5">
                            <span className="font-data text-[9px] text-[var(--cv-grey)]">{w.date}</span>
                            <span className="ml-1.5 text-[11px] font-medium leading-snug text-[var(--cv-ink)]">{w.title}</span>
                            <span className="ml-1 font-data text-[8.5px] uppercase tracking-wider text-[var(--cv-grey)]">
                              {w.eventType}
                              {w.confidence ? ` · ${w.confidence}` : ""}
                            </span>
                          </li>
                        ))}
                        {mentions.watch.length === 0 && <li className="text-[10.5px] text-[var(--cv-ink-soft)]">none in this register</li>}
                      </ul>
                    </div>
                  </div>
                )}
                <SourceNote>only records whose registered text contains the district name — nothing extrapolated from neighbouring districts</SourceNote>
              </div>
            </Panel>
          </div>

          {/* sources + downloads */}
          <Panel>
            <div className="p-4">
              <SectionTitle
                kicker="source documents & downloads"
                title="Sources · district brief"
                right={<StatusChip tone="gold">{sourceList.length} distinct sources</StatusChip>}
              />
              {sourceList.length === 0 ? (
                <HonestEmpty what="No sources registered for this district's records." />
              ) : (
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {sourceList.map((s) => (
                    <li key={s} className="flex items-center justify-between gap-2 rounded-[7px] border border-[var(--cv-line)] px-2.5 py-1.5">
                      <span className="min-w-0 flex-1 truncate text-[11px] text-[var(--cv-ink-soft)]" title={s}>
                        {s}
                      </span>
                      <SourceLinkButton source={s} />
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  onClick={openBriefPdf}
                  className="inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--cv-gold)]/50 bg-[var(--cv-gold)]/10 px-3 py-1.5 font-data text-[11px] font-bold text-[var(--cv-gold)] transition-colors hover:bg-[var(--cv-gold)]/20"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download district brief (PDF)
                </button>
                <button
                  onClick={copyBrief}
                  className="inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 px-3 py-1.5 font-data text-[11px] font-semibold text-[var(--cv-ink-soft)] transition-colors hover:text-[var(--cv-ink)]"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {copyState === "ok" ? "Brief copied" : "Copy brief (text)"}
                </button>
              </div>
              {popupNote && (
                <p className="mt-2 rounded-[6px] border border-[var(--cv-hazard)]/40 bg-[var(--cv-hazard)]/10 px-2.5 py-1.5 text-[10.5px] text-[var(--cv-hazard)]">
                  {popupNote}
                </p>
              )}
              {copyState === "fail" && (
                <p className="mt-2 rounded-[6px] border border-[var(--cv-hazard)]/40 bg-[var(--cv-hazard)]/10 px-2.5 py-1.5 text-[10.5px] text-[var(--cv-hazard)]">
                  Clipboard write failed in this browser — select the brief text manually or retry.
                </p>
              )}
              <p className="mt-2 text-[9.5px] leading-relaxed text-[var(--cv-grey)]">
                The PDF is produced by the browser print dialog (choose &ldquo;Save as PDF&rdquo;) from a print-optimized brief
                rendered live from this page&apos;s loaded register state. Real numbers only — gaps are declared as grade U, never
                filled.
              </p>
              <SourceNote>all figures cite district_deep.json joins: PBS / GB P&amp;D / AJK census · ECP 8 Feb 2024 · HDX COD-AB (UN OCHA)</SourceNote>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
