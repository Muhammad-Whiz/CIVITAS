"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Search, ShieldAlert, X } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from "recharts";

/* ------------------------------------------------------------------ */
/* Data contracts (see agent-ctx/divine-contract.md)                   */
/* ------------------------------------------------------------------ */

type ProvinceId = "KP" | "GB" | "AJK" | "FEDERAL";
type EventCategory = "election" | "government" | "conflict" | "development" | "reform" | "external";

type ErasFile = {
  meta: { title: string; updated: string; protocol: string; eraCount: number; eventCount: number };
  eras: { id: string; label: string; from: string; to: string; summary: string }[];
  events: {
    id: string;
    date: string | null;
    title: string;
    province: ProvinceId;
    category: EventCategory;
    description: string;
    sources: string[];
    sourceCount: number;
    confidence: "high" | "medium";
    retrieved: string;
  }[];
};

type Dossier = {
  district: string;
  province: "KP" | "GB" | "AJK";
  whoRules: { party: string; basis: string } | null;
  keyFigures: { name: string; role: string }[];
  problems: { id: string; title: string; detail: string | null; sources: string[] }[];
  winStrategy: { id: string; title: string; why: string; actions: string[] }[];
  confidence: "high" | "medium";
};
type DossiersFile = {
  meta: { title: string; updated: string; note: string; districtCount: number };
  districts: Dossier[];
};

type OfficialStat = {
  id: string;
  indicator: string;
  value: number | null;
  unit: string;
  scope: string;
  year: string | null;
  source: string;
  retrieved: string;
  confidence: "high" | "medium";
};
type Plan = {
  id: string;
  title: string;
  problem: string;
  actions: string[];
  expectedImpact: string;
  horizon: string;
  evidenceBasis: string[];
};
type EmploymentFile = {
  meta: { title: string; updated: string; counterDisclaimer: string; modelFormula: unknown; statCount: number; planCount: number };
  officialStats: OfficialStat[];
  plans: Plan[];
};

type ForecastRowT = { party: string; probability: number; drivers: string[]; basis: string };
type ForecastFile = {
  meta: { title: string; updated: string; methodology: string; disclaimer: string; confidence: string };
  regions: Record<"kp" | "gb" | "ajk", { label: string; forecast: ForecastRowT[] }>;
};

type Incident = {
  id: string;
  date: string | null;
  type: string;
  location: string | null;
  province: ProvinceId | null;
  detail: string;
  sources: string[];
  confidence: "high" | "medium";
  retrieved: string;
};
type IllicitFile = {
  meta: { title: string; updated: string; note: string; incidentCount: number };
  incidents: Incident[];
};

/* WATCH command register — /data/watch.json */
type WatchCmdRecord = {
  id: string;
  title: string;
  date: string | null;
  province: ProvinceId | null;
  eventType: string;
  originalCategory: string | null;
  description: string;
  location: string | null;
  sources: string[];
  sourceCount: number;
  confidence: "high" | "medium";
  retrieved: string;
  provenance: string;
};
type WatchCmdFile = {
  meta: {
    title: string;
    subtitle?: string;
    updated: string;
    principle: string;
    recordCount: number;
    eventTypeCounts: Record<string, number>;
    sources?: string[];
  };
  records: WatchCmdRecord[];
};

/* FIGURES deep-profile registry — /data/figure_profiles.json */
type FigureProfile = {
  id: string;
  name: string;
  party: string;
  province: ProvinceId;
  roles: { role: string; from: string; to: string | null }[];
  publicTimeline: { date: string; event: string; source: string }[];
  identity: { verifiedName: string; partyAffiliation: string; region: string; photoPolicy: string } | null;
  careerMetrics: {
    documentedRoles: number;
    cumulativeYearsInOffice: number;
    earliestRole: string | null;
    latestRole: string | null;
    trajectoryTags: string[];
    timelineEvents: number;
  } | null;
  evidenceProfile: {
    sourceCount: number;
    sources: string[];
    confidence: string;
    strengthsDerived: string[];
    gaps: string[];
  } | null;
  retrieved?: string;
  profileNote: string;
  notes: string | null;
  interpretationPolicy: string | null;
};
type FigureProfilesFile = {
  meta: { title: string; updated: string; figureCount: number; derivedFrom?: string; photoPolicy: string };
  figures: FigureProfile[];
};

/* ------------------------------------------------------------------ */
/* Shared chrome                                                       */
/* ------------------------------------------------------------------ */

const SUBTABS = [
  { id: "watch", label: "WATCH", hint: "Public activity register — command head" },
  { id: "figures", label: "FIGURES", hint: "Deep-profile public-record registry" },
  { id: "command", label: "Eras & Feed", hint: "Research eras + verified event feed" },
  { id: "dossiers", label: "Dossiers", hint: "District intelligence" },
  { id: "jobs", label: "Employment", hint: "Employment observatory" },
  { id: "forecast", label: "Forecast Engine", hint: "Next-government probability model" },
  { id: "illicit", label: "Illicit Economy", hint: "Illicit economy monitor" },
] as const;
type SubTabId = (typeof SUBTABS)[number]["id"];

const PROV_META: Record<string, string> = { KP: "#4e9c6f", GB: "#d6ad58", AJK: "#c97a5a", FEDERAL: "#8a9188" };
const CATEGORY_META: Record<string, string> = {
  election: "#d6ad58",
  government: "#7a8a5a",
  conflict: "#b3543c",
  development: "#4e9c6f",
  reform: "#c97a5a",
  external: "#8a9188",
};
const WATCH_TYPE_META: Record<string, string> = {
  timber: "#4e9c6f",
  fuel: "#c97a5a",
  narcotics: "#b3543c",
  commodity: "#d6ad58",
  arms: "#a8323e",
  border: "#8a9188",
  other: "#7d8a7f",
};
/* warm/olive spectrum only — no blue, no indigo */
const WATCH_EVENT_META: Record<string, string> = {
  "public-gathering": "#4e9c6f",
  electoral: "#d6ad58",
  security: "#b3543c",
  disaster: "#c97a5a",
  governance: "#7a8a5a",
  "public-visit": "#5a7d6b",
  "public-communication": "#9c8a3c",
  institutional: "#a8773c",
  "documented-event": "#8a9188",
};
const CONF_WEIGHT: Record<string, number> = { high: 1, medium: 0.5, low: 0.25 };

const SOURCE_CLASSES_FALLBACK = [
  "ECP official gazettes",
  "PBS census/LFS",
  "Wikipedia",
  "Dawn",
  "The News",
  "Express Tribune",
  "GB Government",
  "AJK Government",
  "KP Government",
  "UN OCHA",
  "UNDP",
  "World Bank",
  "FAFEN/PILDAT/ADR",
  "Reuters/AFP/AP",
];

function Loading({ what }: { what: string }) {
  return (
    <div className="py-20 text-center font-data text-[12px] text-[#7d8a7f] animate-pulse" role="status">
      syncing {what}…
    </div>
  );
}

function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="border border-dashed border-[#3a463d] rounded-xl p-8 sm:p-10 text-center bg-[#0a0e0b]">
      <div className="font-data text-[11px] tracking-[0.25em] uppercase text-[#d6ad58] mb-2">{title}</div>
      <p className="text-[12.5px] text-[#9aa69b] max-w-md mx-auto leading-relaxed">{message}</p>
    </div>
  );
}

function SecLabel({ children, tone = "gold" }: { children: React.ReactNode; tone?: "gold" | "rust" | "muted" }) {
  const color = tone === "gold" ? "text-[#d6ad58]" : tone === "rust" ? "text-[#c97a5a]" : "text-[#7d8a7f]";
  return <div className={`font-data text-[10px] tracking-[0.22em] uppercase ${color} mb-2`}>{children}</div>;
}

function ProvinceBadge({ p }: { p: string }) {
  const c = PROV_META[p] ?? "#8a9188";
  return (
    <span
      className="font-data text-[9.5px] px-2 py-0.5 rounded border uppercase tracking-wider whitespace-nowrap"
      style={{ color: c, borderColor: `${c}55`, background: `${c}14` }}
    >
      {p}
    </span>
  );
}

function ConfidenceBadge({ level }: { level?: string | null }) {
  const l = (level ?? "").toLowerCase();
  if (l === "high") {
    return (
      <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#d6ad58]/50 text-[#d6ad58] bg-[#d6ad58]/10 uppercase tracking-wider whitespace-nowrap">
        high confidence
      </span>
    );
  }
  if (l === "model") {
    return (
      <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-dashed border-[#c97a5a]/60 text-[#c97a5a] uppercase tracking-wider whitespace-nowrap">
        model output
      </span>
    );
  }
  return (
    <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#9aa69b] uppercase tracking-wider whitespace-nowrap">
      {l || "unrated"}
    </span>
  );
}

function Chip({
  active,
  onClick,
  children,
  ariaLabel,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={`px-3 py-1.5 min-h-[36px] rounded-lg text-[12px] border transition-colors ${
        active
          ? "border-[#d6ad58] text-[#d6ad58] bg-[#1a221c] font-semibold"
          : "border-[#26302a] text-[#9aa69b] hover:text-[#edf2ec] hover:bg-[#121814]"
      }`}
    >
      {children}
    </button>
  );
}

function SourceCitation({ s, index }: { s: string; index?: number }) {
  const m = s.match(/https?:\/\/[^\s)"']+/);
  const url = m ? m[0] : null;
  return (
    <li className="font-data text-[10px] text-[#7d8a7f] break-words leading-snug">
      {index !== undefined && <span className="text-[#5f6d60] mr-1">{String(index + 1).padStart(2, "0")}</span>}
      {url ? (
        <>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-[#d6ad58] hover:text-[#e8c679] underline decoration-dotted underline-offset-2 break-all"
          >
            {url}
          </a>
          {s.replace(url, "").trim() && <span className="ml-1 text-[#9aa69b]">{s.replace(url, "").trim()}</span>}
        </>
      ) : (
        <span>{s}</span>
      )}
    </li>
  );
}

function SourcesToggle({ sources, count }: { sources: string[]; count?: number }) {
  const [open, setOpen] = useState(false);
  const n = count ?? sources.length ?? 0;
  if (!sources || sources.length === 0) {
    return <span className="font-data text-[10px] text-[#5f6d60]">{n > 0 ? `${n} sources (list pending)` : "no sources listed"}</span>;
  }
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="font-data text-[10px] text-[#7d8a7f] hover:text-[#d6ad58] transition-colors py-1"
      >
        {open ? "hide sources" : `${n} source${n === 1 ? "" : "s"} — view`}
      </button>
      {open && (
        <ul className="mt-1 space-y-1 border-l border-[#26302a] pl-3">
          {sources.map((s, i) => (
            <SourceCitation key={i} s={s} index={i} />
          ))}
        </ul>
      )}
    </div>
  );
}

/* deterministic warm avatar hue: 18..119 = gold -> olive -> emerald (never blue/purple) */
function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
function avatarHue(id: string): number {
  return 18 + (hashCode(id) % 102);
}
function monogram(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "?";
  const b = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (a + b).toUpperCase();
}

function yearOf(d: string | null): number | null {
  if (!d) return null;
  const m = d.match(/\d{4}/);
  return m ? parseInt(m[0], 10) : null;
}

function cap(s: string): string {
  return s.length > 0 ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/* ------------------------------------------------------------------ */
/* Slide-over drawer shell (right drawer desktop / bottom sheet mobile) */
/* ------------------------------------------------------------------ */

function SlideOver({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[70]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} aria-hidden role="presentation" />
      <motion.aside
        initial={{ x: 44, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="absolute bg-[#0a0e0b] border border-[#26302a] overflow-y-auto scroll-slim shadow-2xl inset-x-0 bottom-0 max-h-[88svh] rounded-t-2xl md:inset-y-0 md:right-0 md:left-auto md:w-[560px] md:max-h-full md:rounded-t-none md:rounded-l-2xl"
      >
        <div className="md:hidden sticky top-0 flex justify-center pt-2 pb-1 bg-[#0a0e0b]/95 z-10" aria-hidden>
          <span className="w-10 h-1 rounded-full bg-[#3a463d]" />
        </div>
        {children}
      </motion.aside>
    </motion.div>
  );
}

function SlideOverHeader({
  kicker,
  title,
  onClose,
  children,
}: {
  kicker: string;
  title: string;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-10 bg-[#0a0e0b]/97 backdrop-blur border-b border-[#26302a] px-5 pt-4 pb-3.5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="font-data text-[9.5px] tracking-[0.22em] uppercase text-[#d6ad58] mb-1">{kicker}</div>
          <h2 className="font-display text-[19px] leading-snug text-[#edf2ec] break-words">{title}</h2>
        </div>
        <button
          onClick={onClose}
          aria-label="Close detail panel"
          className="shrink-0 w-8 h-8 rounded-lg border border-[#26302a] flex items-center justify-center text-[#9aa69b] hover:text-[#edf2ec] hover:border-[#3a463d] transition-colors"
        >
          <X className="w-4 h-4" aria-hidden />
        </button>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children, note }: { label: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="py-2.5 border-b border-[#1a221c] last:border-b-0">
      <div className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[#5f6d60] mb-1">{label}</div>
      <div className="text-[12.5px] text-[#c3cdc2] leading-relaxed">{children}</div>
      {note && <div className="font-data text-[9.5px] text-[#5f6d60] mt-1 leading-snug">{note}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* COMMAND — Head of Political Research (preserved)                    */
/* ------------------------------------------------------------------ */

function EventCard({ e }: { e: ErasFile["events"][number] }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="border border-[#26302a] bg-[#121814] rounded-xl p-4 hover:border-[#3a463d] transition-colors"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-data text-[11px] text-[#d6ad58]">{e.date ?? <span className="italic text-[#7d8a7f]">date unverified</span>}</span>
        <ProvinceBadge p={e.province} />
        <span
          className="font-data text-[9.5px] px-2 py-0.5 rounded border uppercase tracking-wider"
          style={{ color: CATEGORY_META[e.category] ?? "#8a9188", borderColor: `${CATEGORY_META[e.category] ?? "#8a9188"}55`, background: `${CATEGORY_META[e.category] ?? "#8a9188"}14` }}
        >
          {e.category}
        </span>
        <span className="ml-auto flex items-center gap-2">
          <ConfidenceBadge level={e.confidence} />
        </span>
      </div>
      <h3 className="font-display text-[16.5px] mt-2 leading-snug">{e.title}</h3>
      <p className="text-[12.5px] text-[#9aa69b] mt-1.5 leading-relaxed">{e.description}</p>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <SourcesToggle sources={e.sources} count={e.sourceCount} />
        <span className="font-data text-[9.5px] text-[#5f6d60]">retrieved {e.retrieved}</span>
      </div>
    </motion.article>
  );
}

function parseSourceClasses(protocol: string): string[] {
  const out: string[] = [];
  const re = /\((\d{1,2})\)\s*([^()]*?)(?=,\s*\(\d{1,2}\)|\.\s|\.$|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(protocol)) !== null) {
    const label = m[2].trim().replace(/\.$/, "");
    if (label) out.push(label);
  }
  return out.length >= 12 ? out : SOURCE_CLASSES_FALLBACK;
}

function CommandTab() {
  const [data, setData] = useState<ErasFile | null>(null);
  const [era, setEra] = useState<string>("all");
  const [prov, setProv] = useState<"ALL" | ProvinceId>("ALL");
  const [cat, setCat] = useState<"ALL" | EventCategory>("ALL");

  useEffect(() => {
    fetchJson<ErasFile>("/data/research_eras.json").then(setData).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.events.filter((e) => (prov === "ALL" || e.province === prov) && (cat === "ALL" || e.category === cat));
  }, [data, prov, cat]);

  const groups = useMemo(() => {
    if (!data) return [] as { era: ErasFile["eras"][number] | null; events: ErasFile["events"] }[];
    const byEra = new Map<string, ErasFile["events"]>();
    const unfiled: ErasFile["events"] = [];
    for (const e of filtered) {
      const y = yearOf(e.date);
      const host =
        y !== null
          ? data.eras.find((er) => {
              const a = yearOf(er.from);
              const b = yearOf(er.to);
              return a !== null && b !== null && y >= a && y <= b;
            })
          : null;
      if (host) {
        const arr = byEra.get(host.id) ?? [];
        arr.push(e);
        byEra.set(host.id, arr);
      } else {
        unfiled.push(e);
      }
    }
    if (era === "all") {
      const gs: { era: ErasFile["eras"][number] | null; events: ErasFile["events"] }[] = data.eras
        .map((er) => ({ era: er, events: byEra.get(er.id) ?? [] }))
        .filter((g) => g.events.length > 0);
      if (unfiled.length > 0) gs.push({ era: null, events: unfiled });
      return gs;
    }
    const er = data.eras.find((x) => x.id === era) ?? null;
    return er ? [{ era: er, events: byEra.get(er.id) ?? [] }] : [];
  }, [data, filtered, era]);

  if (!data) return <Loading what="research eras + event feed" />;

  const total = filtered.length;
  const classes = parseSourceClasses(data.meta.protocol ?? "");

  return (
    <div className="space-y-5">
      {/* Era rail */}
      {data.eras.length > 0 && (
        <div className="flex gap-2 overflow-x-auto scroll-slim pb-1" role="group" aria-label="Research era rail">
          <Chip active={era === "all"} onClick={() => setEra("all")} ariaLabel="Show all eras">
            <span className="font-data text-[10.5px]">all eras</span>
          </Chip>
          {data.eras.map((er) => (
            <Chip key={er.id} active={era === er.id} onClick={() => setEra(er.id)} ariaLabel={`Era ${er.label}`}>
              <span className="flex flex-col items-start leading-tight py-0.5">
                <span className="text-[12px]">{er.label}</span>
                <span className="font-data text-[9.5px] text-[#7d8a7f] font-normal">
                  {er.from} → {er.to}
                </span>
              </span>
            </Chip>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter events by province">
          <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">province</span>
          {(["ALL", "KP", "GB", "AJK", "FEDERAL"] as const).map((p) => (
            <Chip key={p} active={prov === p} onClick={() => setProv(p)} ariaLabel={`Province ${p}`}>
              {p}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter events by category">
          <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">category</span>
          {(["ALL", "election", "government", "conflict", "development", "reform", "external"] as const).map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)} ariaLabel={`Category ${c}`}>
              {c}
            </Chip>
          ))}
        </div>
      </div>

      <div className="font-data text-[10.5px] text-[#5f6d60]">
        {total} event{total === 1 ? "" : "s"} match · {data.meta.eventCount > 0 ? `${data.meta.eventCount} on file` : "feed syncs every 57-minute cycle"}
      </div>

      {/* Grouped feed */}
      {data.events.length === 0 ? (
        <EmptyState
          title="Event feed sync in progress"
          message="No verified events loaded yet. The research desk fills this feed from 14-class sourced material on the next 57-minute cycle — nothing is invented in the meantime."
        />
      ) : total === 0 ? (
        <EmptyState title="No events match the filters" message="No verified event matches the current province and category filters. Widen the filters to see the rest of the feed." />
      ) : (
        <div>
          {groups.map((g, gi) => (
            <section key={g.era?.id ?? `unfiled-${gi}`} className="mt-6 first:mt-0" aria-label={g.era?.label ?? "Events outside era windows"}>
              <div className="flex flex-wrap items-baseline gap-3 border-b border-[#26302a] pb-2 mb-3">
                <h3 className="font-display text-lg text-[#d6ad58]">{g.era?.label ?? "Outside era windows"}</h3>
                {g.era && (
                  <span className="font-data text-[10.5px] text-[#7d8a7f]">
                    {g.era.from} → {g.era.to}
                  </span>
                )}
                <span className="ml-auto font-data text-[10px] text-[#5f6d60]">
                  {g.events.length} event{g.events.length === 1 ? "" : "s"}
                </span>
              </div>
              {g.era?.summary && <p className="text-[11.5px] text-[#7d8a7f] mb-3 leading-snug max-w-3xl">{g.era.summary}</p>}
              <div className="space-y-3">
                {g.events.map((ev) => (
                  <EventCard key={ev.id} e={ev} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Source integrity */}
      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-5" aria-label="Source integrity protocol">
        <SecLabel>Source integrity</SecLabel>
        <h2 className="font-display text-xl mb-2">The 14-class verification protocol</h2>
        <p className="text-[12px] text-[#9aa69b] leading-relaxed max-w-4xl">{data.meta.protocol}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {classes.map((c, i) => (
            <span key={c} className="font-data text-[10px] px-2 py-1 rounded border border-[#3a463d] text-[#c3cdc2] bg-[#121814]">
              {String(i + 1).padStart(2, "0")} · {c}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[10.5px] text-[#5f6d60] leading-snug">
          HIGH confidence requires at least two independent source classes agreeing. Unknown facts are stored as null — never guessed.
        </p>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* WATCH — public-source command head (new)                            */
/* ------------------------------------------------------------------ */

function eventTypeColor(t: string): string {
  return WATCH_EVENT_META[t] ?? "#7d8a7f";
}

function EventTypeBadge({ t }: { t: string }) {
  const c = eventTypeColor(t);
  return (
    <span
      className="font-data text-[9.5px] px-2 py-0.5 rounded border uppercase tracking-wider whitespace-nowrap"
      style={{ color: c, borderColor: `${c}55`, background: `${c}14` }}
    >
      {t}
    </span>
  );
}

function verificationStatus(r: WatchCmdRecord): { label: string; detail: string } {
  const n = r.sourceCount ?? r.sources?.length ?? 0;
  if (n >= 3) return { label: "multi-source", detail: `${n} sources on file — strongest corroboration class in the register` };
  if (n === 2) return { label: "corroborated", detail: "two sources on file — cross-check available" };
  if (n === 1) return { label: "single-source", detail: "one source on file — corroboration pending" };
  return { label: "unsourced", detail: "no source attached — record kept for continuity only" };
}

function WatchLedgerRow({ r, onOpen }: { r: WatchCmdRecord; onOpen: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const vs = verificationStatus(r);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="border border-[#26302a] bg-[#121814] rounded-xl overflow-hidden hover:border-[#3a463d] transition-colors">
      <CollapsibleTrigger asChild>
        <button className="w-full text-left px-4 py-3.5 hover:bg-[#0a0e0b] transition-colors" aria-expanded={open}>
          <div className="flex flex-wrap items-center gap-2">
            <EventTypeBadge t={r.eventType} />
            <span className="font-data text-[11px] text-[#d6ad58]">{r.date ?? <span className="italic text-[#7d8a7f]">date unverified</span>}</span>
            {r.province ? <ProvinceBadge p={r.province} /> : <span className="font-data text-[9.5px] text-[#5f6d60] uppercase tracking-wider">province unfiled</span>}
            <span className="ml-auto flex items-center gap-2">
              <ConfidenceBadge level={r.confidence} />
              <ChevronDown className={`w-4 h-4 text-[#7d8a7f] shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
            </span>
          </div>
          <h3 className="text-[13.5px] font-medium text-[#edf2ec] mt-2 leading-snug">{r.title}</h3>
          {!open && <p className="text-[11.5px] text-[#9aa69b] mt-1 leading-snug line-clamp-2">{r.description}</p>}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="px-4 pb-4 pt-3 border-t border-[#1a221c] space-y-3">
          <div>
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1">Description</div>
            <p className="text-[12.5px] text-[#c3cdc2] leading-relaxed">{r.description}</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
            <div>
              <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1">Location</div>
              <div className="text-[12px] text-[#c3cdc2]">{r.location ?? <span className="italic text-[#7d8a7f]">not recorded (null)</span>}</div>
            </div>
            <div>
              <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1">Verification status</div>
              <div className="text-[12px] text-[#c3cdc2]">
                <span className="font-data text-[10px] uppercase tracking-wider text-[#d6ad58] mr-2">{vs.label}</span>
                {vs.detail}
              </div>
            </div>
          </div>
          <div>
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1">Original sources</div>
            <ul className="space-y-1 border-l border-[#26302a] pl-3">
              {(r.sources ?? []).map((s, i) => (
                <SourceCitation key={i} s={s} index={i} />
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-data text-[9.5px] text-[#5f6d60]">
            <span>provenance: {r.provenance}</span>
            <span>retrieved {r.retrieved}</span>
          </div>
          <div className="pt-1">
            <button
              onClick={() => onOpen(r.id)}
              className="font-data text-[10.5px] px-3 py-1.5 rounded-lg border border-[#d6ad58]/50 text-[#d6ad58] hover:bg-[#d6ad58]/10 transition-colors"
              aria-label={`Open full record: ${r.title}`}
            >
              open full record →
            </button>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function WatchRecordDrawer({
  record,
  all,
  meta,
  onClose,
  onSelect,
}: {
  record: WatchCmdRecord | null;
  all: WatchCmdRecord[];
  meta: WatchCmdFile["meta"] | null;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const r = record;
  const related = useMemo(() => {
    if (!r) return [] as WatchCmdRecord[];
    const y = yearOf(r.date);
    return all
      .filter((o) => o.id !== r.id && (o.eventType === r.eventType || (y !== null && yearOf(o.date) === y)))
      .sort((a, b) => Number(b.eventType === r.eventType) - Number(a.eventType === r.eventType))
      .slice(0, 6);
  }, [r, all]);

  if (!r || !meta) return null;
  const vs = verificationStatus(r);

  const whyBullets = [
    `${cap(r.eventType.replace(/-/g, " "))} recorded in the public register on ${r.date ?? "an unverified date"}.`,
    r.province ? `Attributed to ${r.province}.` : "No province attribution is recorded — kept unfiled rather than guessed.",
    `${r.sourceCount ?? 0} source${(r.sourceCount ?? 0) === 1 ? "" : "s"} on file${(r.sourceCount ?? 0) >= 2 ? " — multi-source corroboration" : " — corroboration pending"}.`,
    r.originalCategory ? `Original platform classification: ${r.originalCategory}.` : null,
  ].filter((x): x is string => x !== null);

  return (
    <SlideOver open={true} onClose={onClose} label={`Watch record: ${r.title}`}>
      <SlideOverHeader kicker="BULL EYE · WATCH — FULL RECORD" title={r.title} onClose={onClose}>
        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <EventTypeBadge t={r.eventType} />
          {r.province && <ProvinceBadge p={r.province} />}
          <ConfidenceBadge level={r.confidence} />
          <span className="font-data text-[10px] text-[#7d8a7f]">{r.sourceCount ?? 0} source{(r.sourceCount ?? 0) === 1 ? "" : "s"}</span>
        </div>
      </SlideOverHeader>

      <div className="px-5 py-4 space-y-4">
        {/* §6.2 full field list */}
        <section aria-label="Complete record fields">
          <SecLabel>Complete record</SecLabel>
          <div>
            <Field label="Title">{r.title}</Field>
            <Field label="Subject — person / institution (implied by title)" note="derived from the record title; not asserted as an independently verified identity">
              <span className="italic">{r.title}</span>
            </Field>
            <Field label="Date">
              <span className="font-data text-[#d6ad58]">{r.date ?? "unverified"}</span>
            </Field>
            <Field label="Location">{r.location ?? <span className="italic text-[#7d8a7f]">not recorded (null)</span>}</Field>
            <Field label="Event type">
              <span className="inline-flex flex-wrap items-center gap-2">
                <EventTypeBadge t={r.eventType} />
                {r.originalCategory && (
                  <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#9aa69b] uppercase tracking-wider">
                    original: {r.originalCategory}
                  </span>
                )}
              </span>
            </Field>
            <Field label="Description">{r.description}</Field>
            <Field label="Original source(s)">
              <ul className="space-y-1 border-l border-[#26302a] pl-3">
                {(r.sources ?? []).map((s, i) => (
                  <SourceCitation key={i} s={s} index={i} />
                ))}
              </ul>
            </Field>
            <Field label="Reliability">
              <span className="inline-flex items-center gap-2">
                <ConfidenceBadge level={r.confidence} />
                <span className="text-[11.5px] text-[#9aa69b]">source-graded reliability from the platform register</span>
              </span>
            </Field>
            <Field label="Verification status">
              <span className="font-data text-[10px] uppercase tracking-wider text-[#d6ad58] mr-2">{vs.label}</span>
              {vs.detail}
            </Field>
            <Field label="Supporting context">
              <div className="space-y-1 text-[11.5px] text-[#9aa69b]">
                <div>provenance: <span className="font-data text-[10.5px] text-[#7d8a7f]">{r.provenance}</span></div>
                <div>retrieved: <span className="font-data text-[10.5px] text-[#7d8a7f]">{r.retrieved}</span></div>
                {meta.sources && meta.sources.length > 0 && (
                  <div>
                    upstream registers:
                    <ul className="mt-1 space-y-0.5">
                      {meta.sources.map((s, i) => (
                        <li key={i} className="font-data text-[10px] text-[#5f6d60] break-words leading-snug">· {s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Field>
          </div>
        </section>

        {/* Why this matters — derived from the record only */}
        <section className="border border-[#d6ad58]/40 bg-[#d6ad58]/[0.05] rounded-xl p-4" aria-label="Why this matters">
          <SecLabel>Why this matters — derived from the record only</SecLabel>
          <ul className="space-y-1.5">
            {whyBullets.map((b, i) => (
              <li key={i} className="flex gap-2 text-[12px] text-[#c3cdc2] leading-snug">
                <span className="text-[#d6ad58] shrink-0" aria-hidden>·</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 font-data text-[9.5px] text-[#c97a5a] border border-dashed border-[#c97a5a]/50 rounded px-2 py-1.5 leading-snug">
            Motive and intent are not asserted; only documented outcomes are shown.
          </div>
        </section>

        {/* Related context — computed from the register */}
        {related.length > 0 && (
          <section aria-label="Related records computed from register">
            <SecLabel tone="muted">Related context — computed from register (same type or year)</SecLabel>
            <ul className="space-y-1.5 max-h-64 overflow-y-auto scroll-slim pr-1">
              {related.map((o) => (
                <li key={o.id}>
                  <button
                    onClick={() => onSelect(o.id)}
                    className="w-full text-left border border-[#26302a] bg-[#121814] rounded-lg px-3 py-2 hover:border-[#3a463d] transition-colors flex flex-wrap items-center gap-2"
                  >
                    <EventTypeBadge t={o.eventType} />
                    <span className="font-data text-[10px] text-[#d6ad58]">{o.date ?? "—"}</span>
                    <span className="text-[11.5px] text-[#c3cdc2] leading-snug flex-1 min-w-[140px]">{o.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Register principle */}
        <section className="border border-[#26302a] rounded-xl bg-[#121814] p-4" aria-label="Register principle">
          <SecLabel tone="muted">Register principle</SecLabel>
          <p className="text-[11.5px] text-[#9aa69b] leading-relaxed">{meta.principle}</p>
        </section>
      </div>
    </SlideOver>
  );
}

function WatchCommandTab() {
  const [data, setData] = useState<WatchCmdFile | null>(null);
  const [typeSel, setTypeSel] = useState<string[]>([]);
  const [prov, setProv] = useState<"ALL" | ProvinceId | "UNFILED">("ALL");
  const [conf, setConf] = useState<"ALL" | "high" | "medium">("ALL");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"date-desc" | "date-asc" | "sources-desc">("date-desc");
  const [year, setYear] = useState<number | null>(null);
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<WatchCmdFile>("/data/watch.json").then(setData).catch(() => {});
  }, []);

  const records = data?.records ?? [];

  const typeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of records) counts.set(r.eventType, (counts.get(r.eventType) ?? 0) + 1);
    const metaCounts = data?.meta?.eventTypeCounts ?? {};
    for (const k of Object.keys(metaCounts)) if (!counts.has(k)) counts.set(k, metaCounts[k]);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [records, data]);

  const kpis = useMemo(() => {
    const dates = records.map((r) => r.date).filter((d): d is string => typeof d === "string");
    const dateMin = dates.length > 0 ? dates.reduce((a, b) => (a < b ? a : b)) : null;
    const dateMax = dates.length > 0 ? dates.reduce((a, b) => (a > b ? a : b)) : null;
    const multi = records.filter((r) => (r.sourceCount ?? 0) >= 2).length;
    const multiPct = records.length > 0 ? Math.round((multi / records.length) * 1000) / 10 : 0;
    const avgConf =
      records.length > 0 ? records.reduce((s, r) => s + (CONF_WEIGHT[r.confidence] ?? 0.5), 0) / records.length : 0;
    return { dateMin, dateMax, multi, multiPct, avgConf };
  }, [records]);

  const timeline = useMemo(() => {
    const byYear = new Map<number, { total: number; types: Map<string, number> }>();
    for (const r of records) {
      const y = yearOf(r.date);
      if (y === null) continue;
      const e = byYear.get(y) ?? { total: 0, types: new Map<string, number>() };
      e.total += 1;
      e.types.set(r.eventType, (e.types.get(r.eventType) ?? 0) + 1);
      byYear.set(y, e);
    }
    return [...byYear.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([y, e]) => {
        let dominant = "documented-event";
        let max = -1;
        for (const [t, c] of e.types) {
          if (c > max) {
            max = c;
            dominant = t;
          }
        }
        return { year: y, count: e.total, dominant };
      });
  }, [records]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = records.filter((r) => {
      if (typeSel.length > 0 && !typeSel.includes(r.eventType)) return false;
      if (prov !== "ALL") {
        if (prov === "UNFILED") {
          if (r.province !== null) return false;
        } else if (r.province !== prov) {
          return false;
        }
      }
      if (conf !== "ALL" && r.confidence !== conf) return false;
      if (year !== null && yearOf(r.date) !== year) return false;
      if (needle) {
        const hay = `${r.title} ${r.description}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    if (sort === "date-asc") out.sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.id.localeCompare(b.id));
    else if (sort === "date-desc") out.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || a.id.localeCompare(b.id));
    else out.sort((a, b) => (b.sourceCount ?? 0) - (a.sourceCount ?? 0) || (b.date ?? "").localeCompare(a.date ?? ""));
    return out;
  }, [records, typeSel, prov, conf, q, sort, year]);

  const toggleType = (t: string) =>
    setTypeSel((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const onBarClick = (bar: unknown) => {
    const d = bar as { payload?: { year?: unknown }; year?: unknown } | null;
    const y = typeof d?.year === "number" ? d.year : typeof d?.payload?.year === "number" ? d.payload.year : null;
    if (y !== null) setYear((cur) => (cur === y ? null : y));
  };

  if (!data) return <Loading what="public activity register" />;

  const selRecord = sel ? records.find((r) => r.id === sel) ?? null : null;
  const confGrade = kpis.avgConf >= 0.85 ? "high-leaning" : kpis.avgConf >= 0.6 ? "medium-high" : "mixed";

  return (
    <div className="space-y-5">
      {/* Command KPI strip */}
      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4 sm:p-5" aria-label="Watch command KPI strip">
        <SecLabel>Command KPI strip</SecLabel>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">records indexed</div>
            <div className="font-data text-[26px] text-[#d6ad58] leading-tight mt-1">{records.length}</div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">register updated {data.meta.updated}</div>
          </div>
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">date span</div>
            <div className="font-data text-[15px] text-[#edf2ec] leading-snug mt-2">
              {kpis.dateMin ?? "—"} <span className="text-[#5f6d60]">→</span> {kpis.dateMax ?? "—"}
            </div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-1">{timeline.length} active years on file</div>
          </div>
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">multi-source records</div>
            <div className="font-data text-[26px] text-[#d6ad58] leading-tight mt-1">{kpis.multiPct.toFixed(1)}%</div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">{kpis.multi} of {records.length} carry 2+ sources</div>
          </div>
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">confidence index</div>
            <div className="font-data text-[26px] text-[#d6ad58] leading-tight mt-1">{(kpis.avgConf * 100).toFixed(0)}<span className="text-[13px] text-[#7d8a7f]">/100</span></div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">weighted (high=1.0 · medium=0.5) · {confGrade}</div>
          </div>
        </div>
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5" aria-label="Event type counts">
          <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">event types</span>
          {typeCounts.map(([t, c]) => {
            const col = eventTypeColor(t);
            return (
              <span
                key={t}
                className="font-data text-[10px] px-2 py-1 rounded border whitespace-nowrap"
                style={{ color: col, borderColor: `${col}55`, background: `${col}14` }}
              >
                {t} · {c}
              </span>
            );
          })}
        </div>
      </section>

      {/* Event density timeline */}
      <section className="border border-[#26302a] rounded-xl bg-[#121814] p-4 sm:p-5" aria-label="Event density timeline">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <SecLabel>Event density timeline</SecLabel>
          <span className="font-data text-[9.5px] text-[#5f6d60]">bar colour = dominant event type · click a bar to filter the ledger</span>
          {year !== null && (
            <button
              onClick={() => setYear(null)}
              className="ml-auto font-data text-[10px] px-2 py-1 rounded border border-[#d6ad58]/50 text-[#d6ad58] hover:bg-[#d6ad58]/10 transition-colors"
            >
              year filter: {year} · clear
            </button>
          )}
        </div>
        {timeline.length === 0 ? (
          <p className="text-[12px] text-[#7d8a7f] italic py-8 text-center">No dated records on file yet — density chart stays empty rather than guessed.</p>
        ) : (
          <div className="h-[200px] w-full" role="img" aria-label={`Bar chart of watch events per year, ${timeline.length} years`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeline} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid stroke="#1a221c" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: "#7d8a7f", fontSize: 9.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
                  tickFormatter={(v: string) => (Number(v) % 5 === 0 ? v : "")}
                  tickLine={false}
                  axisLine={{ stroke: "#26302a" }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#7d8a7f", fontSize: 9.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#1a221c", fillOpacity: 0.6 }}
                  contentStyle={{ background: "#0a0e0b", border: "1px solid #26302a", borderRadius: 8, fontSize: 11 }}
                  labelStyle={{ color: "#d6ad58", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 11 }}
                  itemStyle={{ color: "#c3cdc2", fontSize: 11 }}
                  labelFormatter={(label: string) => `year ${label}`}
                  formatter={(value: number | string, name: string) => [value, name === "count" ? "events" : name]}
                />
                <Bar dataKey="count" radius={[3, 3, 0, 0]} cursor="pointer" onClick={onBarClick} isAnimationActive={false}>
                  {timeline.map((e) => (
                    <Cell
                      key={e.year}
                      fill={eventTypeColor(e.dominant)}
                      fillOpacity={year === null || year === e.year ? 0.92 : 0.38}
                      stroke={year === e.year ? "#edf2ec" : undefined}
                      strokeWidth={year === e.year ? 1.5 : undefined}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {typeCounts.map(([t, c]) => (
            <span key={t} className="font-data text-[9.5px] text-[#7d8a7f] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm inline-block" style={{ background: eventTypeColor(t) }} aria-hidden />
              {t} ({c})
            </span>
          ))}
        </div>
      </section>

      {/* Filter rail */}
      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4 space-y-3.5" aria-label="Watch filter rail">
        <SecLabel>Filter rail</SecLabel>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5f6d60]" aria-hidden />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="search title + description…"
            className="pl-8 bg-[#121814] border-[#26302a] text-[12.5px]"
            aria-label="Search watch records"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by event type — multi-select">
          <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">type (multi)</span>
          {typeCounts.map(([t, c]) => (
            <Chip key={t} active={typeSel.includes(t)} onClick={() => toggleType(t)} ariaLabel={`Event type ${t}`}>
              <span className="font-data text-[10.5px]">
                {t} · {c}
              </span>
            </Chip>
          ))}
          {typeSel.length > 0 && (
            <button onClick={() => setTypeSel([])} className="font-data text-[10px] text-[#c97a5a] hover:text-[#edf2ec] px-2 py-1.5">
              clear types
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by province">
          <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">province</span>
          {(["ALL", "KP", "GB", "AJK", "FEDERAL", "UNFILED"] as const).map((p) => (
            <Chip key={p} active={prov === p} onClick={() => setProv(p)} ariaLabel={`Province ${p}`}>
              <span className="font-data text-[10.5px]">{p}</span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by confidence">
            <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">confidence</span>
            {(["ALL", "high", "medium"] as const).map((c) => (
              <Chip key={c} active={conf === c} onClick={() => setConf(c)} ariaLabel={`Confidence ${c}`}>
                <span className="font-data text-[10.5px]">{c}</span>
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sort order">
            <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">sort</span>
            {(
              [
                { id: "date-desc", label: "newest first" },
                { id: "date-asc", label: "oldest first" },
                { id: "sources-desc", label: "most sources" },
              ] as const
            ).map((s) => (
              <Chip key={s.id} active={sort === s.id} onClick={() => setSort(s.id)} ariaLabel={`Sort ${s.label}`}>
                <span className="font-data text-[10.5px]">{s.label}</span>
              </Chip>
            ))}
          </div>
        </div>
      </section>

      {/* Watch ledger */}
      <section aria-label="Watch ledger">
        <div className="flex flex-wrap items-baseline gap-2 mb-3">
          <SecLabel>Watch ledger</SecLabel>
          <span className="font-data text-[10.5px] text-[#5f6d60]">
            {filtered.length} of {records.length} records match · click a row to expand · "open full record" for the drawer
          </span>
        </div>
        {records.length === 0 ? (
          <EmptyState
            title="Register sync in progress"
            message="No public activity records loaded yet. The register fills only from sourced public reporting on the next 57-minute cycle — nothing is invented in the meantime."
          />
        ) : filtered.length === 0 ? (
          <EmptyState title="No records match" message="No record matches the current type, province, confidence, year and search filters. Widen the filters or clear the year selection." />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((r) => (
              <WatchLedgerRow key={r.id} r={r} onOpen={setSel} />
            ))}
          </div>
        )}
      </section>

      {/* Register note */}
      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4" aria-label="Register note">
        <SecLabel tone="muted">Register note</SecLabel>
        <p className="text-[11.5px] text-[#9aa69b] leading-relaxed">{data.meta.subtitle ?? data.meta.title}</p>
        <p className="mt-2 text-[11.5px] text-[#9aa69b] leading-relaxed">{data.meta.principle}</p>
      </section>

      <WatchRecordDrawer record={selRecord} all={records} meta={data.meta} onClose={() => setSel(null)} onSelect={setSel} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FIGURES — deep-profile engine (upgraded)                            */
/* ------------------------------------------------------------------ */

function partyShort(p: string): string {
  const s = p.split("(")[0].trim();
  return s.length > 0 ? s : p;
}

function FigureCard({ f, onOpen }: { f: FigureProfile; onOpen: (id: string) => void }) {
  const hue = avatarHue(f.id);
  const years = f.careerMetrics?.cumulativeYearsInOffice;
  const srcCount = f.evidenceProfile?.sourceCount ?? 0;
  const current = f.roles.find((r) => r.to === null) ?? f.roles[f.roles.length - 1] ?? null;
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="border border-[#26302a] bg-[#121814] rounded-xl p-4 flex flex-col gap-3 hover:border-[#3a463d] transition-colors"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 font-display text-[15px] font-semibold"
          style={{
            background: `hsl(${hue} 30% 19%)`,
            border: "1px solid rgba(214,173,88,0.55)",
            boxShadow: "0 0 0 1px rgba(214,173,88,0.18)",
            color: `hsl(${hue} 45% 66%)`,
          }}
          aria-hidden
        >
          {monogram(f.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[16px] leading-tight truncate">{f.name}</h3>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#c3cdc2] whitespace-nowrap" title={f.party}>
              {partyShort(f.party)}
            </span>
            <ProvinceBadge p={f.province} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <div>
          <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">years in office</div>
          <div className="font-data text-[15px] text-[#d6ad58] leading-tight">
            {years !== undefined && years !== null ? `${years.toFixed(1)} yrs` : <span className="text-[#7d8a7f] text-[12px]">not computed</span>}
          </div>
        </div>
        <div>
          <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">documented roles</div>
          <div className="font-data text-[15px] text-[#edf2ec] leading-tight">{f.careerMetrics?.documentedRoles ?? f.roles.length}</div>
        </div>
        <div className="ml-auto flex flex-col items-end gap-1">
          <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#9aa69b]">{srcCount} sources</span>
          <ConfidenceBadge level={f.evidenceProfile?.confidence ?? null} />
        </div>
      </div>

      {current && (
        <div className="border-t border-[#1a221c] pt-2.5">
          <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">latest role on record</div>
          <div className="text-[12px] mt-0.5 leading-snug">
            <span className="text-[#d6ad58] font-medium">{current.role}</span>
            <span className="font-data text-[10px] text-[#7d8a7f] ml-2">
              {current.from} → {current.to ?? "present"}
            </span>
          </div>
        </div>
      )}

      {f.profileNote && <p className="text-[11.5px] text-[#9aa69b] leading-snug line-clamp-2">{f.profileNote}</p>}

      <button
        onClick={() => onOpen(f.id)}
        className="mt-auto self-start font-data text-[10.5px] px-3 py-1.5 rounded-lg border border-[#d6ad58]/50 text-[#d6ad58] hover:bg-[#d6ad58]/10 transition-colors"
        aria-label={`Open profile: ${f.name}`}
      >
        open deep profile →
      </button>
    </motion.article>
  );
}

function FigureDrawer({
  figure,
  meta,
  onClose,
}: {
  figure: FigureProfile | null;
  meta: FigureProfilesFile["meta"] | null;
  onClose: () => void;
}) {
  const f = figure;
  if (!f || !meta) return null;
  const cm = f.careerMetrics;
  const ev = f.evidenceProfile;
  const gaps = ev?.gaps ?? [];

  return (
    <SlideOver open={true} onClose={onClose} label={`Figure profile: ${f.name}`}>
      <SlideOverHeader kicker="BULL EYE · FIGURES — DEEP PROFILE" title={f.name} onClose={onClose}>
        <div className="flex flex-wrap items-center gap-2 mt-2.5">
          <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#c3cdc2]" title={f.party}>
            {partyShort(f.party)}
          </span>
          <ProvinceBadge p={f.province} />
          <ConfidenceBadge level={ev?.confidence ?? null} />
          <span className="font-data text-[10px] text-[#7d8a7f]">{ev?.sourceCount ?? 0} sources</span>
        </div>
        <div className="mt-2.5 font-data text-[9.5px] text-[#c97a5a] border border-dashed border-[#c97a5a]/50 rounded px-2 py-1.5 leading-snug">
          Observable record analysis — no psychological or personality diagnosis asserted.
        </div>
      </SlideOverHeader>

      <div className="px-5 py-4 space-y-4">
        {/* A. Identity */}
        <section aria-label="Identity">
          <SecLabel>Identity</SecLabel>
          <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4 space-y-2">
            {f.identity ? (
              <>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">verified name</span>
                  <span className="text-[13px] text-[#edf2ec] font-medium">{f.identity.verifiedName}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">party affiliation</span>
                  <span className="text-[12px] text-[#c3cdc2] text-right max-w-[65%]">{f.identity.partyAffiliation}</span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">region</span>
                  <ProvinceBadge p={f.identity.region} />
                </div>
                <div className="border-t border-[#1a221c] pt-2">
                  <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1">photo policy — no portraits stored</div>
                  <p className="text-[11px] text-[#7d8a7f] italic leading-snug">{f.identity.photoPolicy}</p>
                </div>
              </>
            ) : (
              <p className="text-[12px] text-[#7d8a7f] italic">Identity block pending verification.</p>
            )}
          </div>
          {f.profileNote && <p className="mt-2.5 text-[12px] text-[#9aa69b] leading-relaxed">{f.profileNote}</p>}
        </section>

        {/* B. Career timeline */}
        <section aria-label="Career timeline">
          <SecLabel>Career timeline — public record</SecLabel>
          {f.publicTimeline.length > 0 ? (
            <ol className="relative border-l border-[#26302a] ml-2 space-y-3.5 max-h-96 overflow-y-auto scroll-slim pr-1">
              {f.publicTimeline.map((t, i) => (
                <li key={i} className="pl-4 relative">
                  <span className="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-[#d6ad58]" aria-hidden />
                  <div className="font-data text-[10.5px] text-[#d6ad58]">{t.date}</div>
                  <p className="text-[12px] text-[#c3cdc2] leading-snug mt-0.5">{t.event}</p>
                  {t.source && (
                    <div className="mt-1">
                      <ul className="border-l border-[#26302a] pl-2.5">
                        <SourceCitation s={t.source} />
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[12px] text-[#7d8a7f] italic">No public timeline entries on file.</p>
          )}
        </section>

        {/* C. Roles with spans */}
        <section aria-label="Roles with spans">
          <SecLabel>Roles with spans</SecLabel>
          <ul className="border border-[#26302a] bg-[#121814] rounded-xl px-4 divide-y divide-[#1a221c]">
            {f.roles.map((r, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5">
                <span className="text-[12.5px] text-[#edf2ec] leading-snug max-w-[62%]">{r.role}</span>
                <span className="font-data text-[10.5px] text-[#7d8a7f] whitespace-nowrap">
                  {r.from} → {r.to ?? "present"}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* D. Political performance */}
        <section aria-label="Political performance metrics">
          <SecLabel>Political performance — computed metrics</SecLabel>
          {cm ? (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="border border-[#26302a] bg-[#121814] rounded-lg p-3">
                  <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">documented roles</div>
                  <div className="font-data text-[20px] text-[#d6ad58] mt-0.5">{cm.documentedRoles}</div>
                </div>
                <div className="border border-[#26302a] bg-[#121814] rounded-lg p-3">
                  <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">cumulative years in office</div>
                  <div className="font-data text-[20px] text-[#d6ad58] mt-0.5">{cm.cumulativeYearsInOffice.toFixed(1)}</div>
                </div>
                <div className="border border-[#26302a] bg-[#121814] rounded-lg p-3">
                  <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">record span</div>
                  <div className="font-data text-[11.5px] text-[#edf2ec] mt-1 leading-snug">
                    {cm.earliestRole ?? "—"} → {cm.latestRole ?? "present"}
                  </div>
                </div>
                <div className="border border-[#26302a] bg-[#121814] rounded-lg p-3">
                  <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60]">timeline events</div>
                  <div className="font-data text-[20px] text-[#edf2ec] mt-0.5">{cm.timelineEvents}</div>
                </div>
              </div>
              {cm.trajectoryTags?.length > 0 && (
                <div className="mt-3">
                  <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60] mb-1.5">trajectory tags</div>
                  <div className="flex flex-wrap gap-1.5">
                    {cm.trajectoryTags.map((t) => (
                      <span key={t} className="font-data text-[10px] px-2 py-1 rounded border border-[#d6ad58]/40 text-[#d6ad58] bg-[#d6ad58]/[0.06]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="font-data text-[9px] text-[#5f6d60] mt-1.5 leading-snug">
                    derivation: tags are computed from documented roles and timelines — derivation, not opinion.
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-[12px] text-[#7d8a7f] italic">Career metrics not computed for this figure.</p>
          )}
        </section>

        {/* E + G. Evidence profile / research assessment */}
        <section aria-label="Evidence profile and research assessment">
          <SecLabel>Evidence profile</SecLabel>
          <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-data text-[11px] text-[#edf2ec]">{ev?.sourceCount ?? 0} sources on file</span>
              <ConfidenceBadge level={ev?.confidence ?? null} />
              {f.retrieved && <span className="font-data text-[9.5px] text-[#5f6d60] ml-auto">retrieved {f.retrieved}</span>}
            </div>
            {ev?.sources && ev.sources.length > 0 && (
              <ul className="space-y-1 border-l border-[#26302a] pl-3">
                {ev.sources.map((s, i) => (
                  <SourceCitation key={i} s={s} index={i} />
                ))}
              </ul>
            )}
            {ev?.strengthsDerived && ev.strengthsDerived.length > 0 && (
              <div>
                <div className="font-data text-[9px] uppercase tracking-wider text-[#5f6d60] mb-1.5">strengths — derived from documented record</div>
                <ul className="space-y-1.5">
                  {ev.strengthsDerived.map((s, i) => (
                    <li key={i} className="flex gap-2 text-[12px] text-[#c3cdc2] leading-snug">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4e9c6f] mt-1.5 shrink-0" aria-hidden />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* G. Evidence gaps */}
        <section aria-label="Evidence gaps">
          <SecLabel tone="rust">Research assessment — evidence gaps</SecLabel>
          {gaps.length > 0 ? (
            <ul className="border border-dashed border-[#c97a5a]/50 rounded-xl p-4 space-y-1.5 bg-[#c97a5a]/[0.04]">
              {gaps.map((g, i) => (
                <li key={i} className="flex gap-2 text-[12px] text-[#c3cdc2] leading-snug">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c97a5a] mt-1.5 shrink-0" aria-hidden />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12px] text-[#7d8a7f] italic">No explicit gaps recorded by the research desk for this figure.</p>
          )}
        </section>

        {/* Curator note */}
        {f.notes && (
          <section aria-label="Curator note">
            <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
              <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1">curator note</div>
              <p className="text-[11.5px] text-[#9aa69b] italic leading-snug">{f.notes}</p>
            </div>
          </section>
        )}

        {/* H. Interpretation policy — verbatim */}
        {f.interpretationPolicy && (
          <footer className="border-t border-[#26302a] pt-3" aria-label="Interpretation policy">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1">interpretation policy — verbatim</div>
            <p className="text-[10.5px] text-[#5f6d60] italic leading-relaxed">{f.interpretationPolicy}</p>
            {meta.derivedFrom && <p className="mt-1.5 font-data text-[9.5px] text-[#5f6d60] leading-snug">derived from: {meta.derivedFrom}</p>}
          </footer>
        )}
      </div>
    </SlideOver>
  );
}

function FiguresTab() {
  const [data, setData] = useState<FigureProfilesFile | null>(null);
  const [q, setQ] = useState("");
  const [prov, setProv] = useState<"ALL" | ProvinceId>("ALL");
  const [party, setParty] = useState<string>("ALL");
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<FigureProfilesFile>("/data/figure_profiles.json").then(setData).catch(() => {});
  }, []);

  const figures = data?.figures ?? [];

  const parties = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of figures) {
      const s = partyShort(f.party);
      m.set(s, (m.get(s) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [figures]);

  const kpis = useMemo(() => {
    const withCm = figures.filter((f) => f.careerMetrics);
    const avgYears = withCm.length > 0 ? withCm.reduce((s, f) => s + (f.careerMetrics?.cumulativeYearsInOffice ?? 0), 0) / withCm.length : 0;
    const high = figures.filter((f) => (f.evidenceProfile?.confidence ?? "") === "high").length;
    const totalRoles = figures.reduce((s, f) => s + (f.careerMetrics?.documentedRoles ?? f.roles.length), 0);
    const totalEvents = figures.reduce((s, f) => s + (f.careerMetrics?.timelineEvents ?? f.publicTimeline.length), 0);
    return { avgYears, high, totalRoles, totalEvents };
  }, [figures]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return figures.filter((f) => {
      if (prov !== "ALL" && f.province !== prov) return false;
      if (party !== "ALL" && partyShort(f.party) !== party) return false;
      if (needle) {
        const hay = `${f.name} ${f.party} ${f.profileNote ?? ""} ${f.roles.map((r) => r.role).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [figures, q, prov, party]);

  if (!data) return <Loading what="figures deep-profile registry" />;

  const selFigure = sel ? figures.find((f) => f.id === sel) ?? null : null;

  return (
    <div className="space-y-5">
      {/* Photo policy banner — permanent */}
      <section className="border border-[#d6ad58]/40 bg-[#d6ad58]/[0.05] rounded-xl p-4" aria-label="Photo policy">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <SecLabel>Photo policy — public-record only</SecLabel>
          <span className="font-data text-[9px] px-1.5 py-0.5 rounded border border-dashed border-[#d6ad58]/60 text-[#d6ad58] uppercase tracking-wider">
            monograms only · no portraits stored
          </span>
        </div>
        <p className="text-[11.5px] text-[#9aa69b] leading-relaxed">{data.meta.photoPolicy}</p>
      </section>

      {/* KPI strip */}
      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4 sm:p-5" aria-label="Figures KPI strip">
        <SecLabel>Registry KPI strip</SecLabel>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">figures indexed</div>
            <div className="font-data text-[26px] text-[#d6ad58] leading-tight mt-1">{figures.length}</div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">updated {data.meta.updated}</div>
          </div>
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">avg years in office</div>
            <div className="font-data text-[26px] text-[#d6ad58] leading-tight mt-1">{kpis.avgYears.toFixed(1)}</div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">cumulative, computed from documented roles</div>
          </div>
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">high-confidence profiles</div>
            <div className="font-data text-[26px] text-[#d6ad58] leading-tight mt-1">
              {figures.length > 0 ? Math.round((kpis.high / figures.length) * 100) : 0}%
            </div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">{kpis.high} of {figures.length} profiles</div>
          </div>
          <div className="border border-[#26302a] rounded-lg p-3.5 bg-[#121814]">
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">documented record</div>
            <div className="font-data text-[26px] text-[#edf2ec] leading-tight mt-1">{kpis.totalRoles}<span className="text-[12px] text-[#7d8a7f]"> roles</span></div>
            <div className="font-data text-[9.5px] text-[#7d8a7f] mt-0.5">{kpis.totalEvents} timeline events on file</div>
          </div>
        </div>
      </section>

      {/* Filter rail */}
      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4 space-y-3.5" aria-label="Figures filter rail">
        <SecLabel>Filter rail</SecLabel>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5f6d60]" aria-hidden />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="search name / party / role…"
            className="pl-8 bg-[#121814] border-[#26302a] text-[12.5px]"
            aria-label="Search figures"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter figures by province">
          <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1">province</span>
          {(["ALL", "KP", "GB", "AJK", "FEDERAL"] as const).map((p) => (
            <Chip key={p} active={prov === p} onClick={() => setProv(p)} ariaLabel={`Province ${p}`}>
              <span className="font-data text-[10.5px]">{p}</span>
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-start gap-1.5" role="group" aria-label="Filter figures by party">
          <span className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mr-1 mt-2.5">party</span>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto scroll-slim p-1">
            <Chip active={party === "ALL"} onClick={() => setParty("ALL")} ariaLabel="All parties">
              <span className="font-data text-[10.5px]">ALL</span>
            </Chip>
            {parties.map(([p, c]) => (
              <Chip key={p} active={party === p} onClick={() => setParty(p)} ariaLabel={`Party ${p}`}>
                <span className="font-data text-[10.5px]">
                  {p} · {c}
                </span>
              </Chip>
            ))}
          </div>
        </div>
      </section>

      <div className="font-data text-[10.5px] text-[#5f6d60]">
        {list.length} of {figures.length} figures match · public-record entries only · click a card for the deep profile
      </div>

      {figures.length === 0 ? (
        <EmptyState
          title="Registry sync in progress"
          message="No public-record figures loaded yet — next 57-minute cycle fills this registry from verified sources."
        />
      ) : list.length === 0 ? (
        <EmptyState title="No match" message={`No figure matches the current search and filters. Clear the search or widen the filters.`} />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[680px] overflow-y-auto scroll-slim p-1">
          {list.map((f) => (
            <FigureCard key={f.id} f={f} onOpen={setSel} />
          ))}
        </div>
      )}

      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4" aria-label="Registry note">
        <SecLabel tone="muted">Registry note</SecLabel>
        <p className="text-[11.5px] text-[#9aa69b] leading-relaxed">
          Observable record analysis — no psychological or personality diagnosis asserted. Every trajectory tag, strength and gap is labelled with its
          derivation; nothing is inferred beyond the documented record.
        </p>
        {data.meta.derivedFrom && <p className="mt-1.5 font-data text-[10px] text-[#5f6d60] leading-snug">derived from: {data.meta.derivedFrom}</p>}
      </section>

      <FigureDrawer figure={selFigure} meta={data.meta} onClose={() => setSel(null)} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DOSSIERS — district intelligence (preserved)                        */
/* ------------------------------------------------------------------ */

function DossierView({ d }: { d: Dossier }) {
  return (
    <motion.div
      key={d.district}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-5"
      role="region"
      aria-label={`Dossier ${d.district}`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="font-display text-2xl">{d.district}</h2>
        <ProvinceBadge p={d.province} />
        <ConfidenceBadge level={d.confidence} />
        <span className="ml-auto font-data text-[10px] text-[#5f6d60]">
          {d.keyFigures.length} key figures · {d.problems.length} problems · {d.winStrategy.length} strategy plays
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <section className="border border-[#26302a] bg-[#121814] rounded-xl p-4" aria-label="Who rules">
          <SecLabel>Who rules</SecLabel>
          {d.whoRules ? (
            <>
              <div className="font-display text-xl text-[#edf2ec]">{d.whoRules.party}</div>
              <p className="mt-1.5 text-[11.5px] text-[#9aa69b] leading-snug">basis: {d.whoRules.basis}</p>
            </>
          ) : (
            <p className="text-[12px] text-[#7d8a7f] italic leading-snug">No verified government record yet — stored as null rather than guessed.</p>
          )}
        </section>

        <section className="border border-[#26302a] bg-[#121814] rounded-xl p-4" aria-label="Key figures">
          <SecLabel>Key figures</SecLabel>
          {d.keyFigures.length > 0 ? (
            <ul className="space-y-1.5 max-h-44 overflow-y-auto scroll-slim pr-1">
              {d.keyFigures.map((k, i) => (
                <li key={i} className="flex flex-wrap justify-between gap-x-3 text-[12px] leading-snug">
                  <span className="text-[#edf2ec]">{k.name}</span>
                  <span className="text-[#7d8a7f]">{k.role}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12px] text-[#7d8a7f] italic">No key figures on file yet.</p>
          )}
        </section>
      </div>

      <section aria-label="Problems on record">
        <SecLabel tone="rust">Problems on record</SecLabel>
        {d.problems.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {d.problems.map((p) => (
              <div key={p.id} className="border border-[#26302a] bg-[#121814] rounded-xl p-3.5">
                <h4 className="text-[13px] font-medium text-[#edf2ec] leading-snug">{p.title}</h4>
                {p.detail ? (
                  <p className="mt-1.5 text-[11.5px] text-[#9aa69b] leading-snug">{p.detail}</p>
                ) : (
                  <p className="mt-1.5 text-[11.5px] text-[#7d8a7f] italic">detail pending verification</p>
                )}
                {p.sources?.length > 0 && (
                  <ul className="mt-2 border-l border-[#26302a] pl-2.5 space-y-0.5">
                    {p.sources.map((s, i) => (
                      <li key={i} className="font-data text-[9.5px] text-[#5f6d60] break-words leading-snug">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-[#7d8a7f] italic">No problems logged for this district yet.</p>
        )}
      </section>

      <section aria-label="Win strategy analysis">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <SecLabel>Win strategy</SecLabel>
          <span className="font-data text-[9px] px-1.5 py-0.5 rounded border border-dashed border-[#d6ad58]/60 text-[#d6ad58] uppercase tracking-wider">
            CIVITAS STRATEGY ANALYSIS
          </span>
          <span className="font-data text-[9px] text-[#5f6d60]">— analysis, not sourced fact</span>
        </div>
        {d.winStrategy.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {d.winStrategy.map((w) => (
              <div key={w.id} className="rounded-xl p-4 border border-dashed border-[#d6ad58]/55 bg-[#d6ad58]/[0.045]">
                <h4 className="font-display text-[15.5px] text-[#edf2ec] leading-snug">{w.title}</h4>
                {w.why && <p className="mt-1.5 text-[11.5px] text-[#9aa69b] leading-snug">{w.why}</p>}
                {w.actions?.length > 0 && (
                  <ol className="mt-2.5 space-y-1.5">
                    {w.actions.map((a, i) => (
                      <li key={i} className="flex gap-2 text-[11.5px] text-[#c3cdc2] leading-snug">
                        <span className="font-data text-[#d6ad58] shrink-0">{String(i + 1).padStart(2, "0")}</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-[#7d8a7f] italic">No strategy plays drafted for this district yet.</p>
        )}
      </section>
    </motion.div>
  );
}

function DossiersTab() {
  const [data, setData] = useState<DossiersFile | null>(null);
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<DossiersFile>("/data/district_dossiers.json").then(setData).catch(() => {});
  }, []);

  const sorted = useMemo(() => {
    if (!data) return [];
    return [...data.districts].sort((a, b) => a.province.localeCompare(b.province) || a.district.localeCompare(b.district));
  }, [data]);

  if (!data) return <Loading what="district dossiers" />;

  if (data.districts.length === 0) {
    return (
      <EmptyState
        title="Dossier sync in progress"
        message="No district dossiers loaded yet — next 57-minute cycle fills this section from the verified political baseline. Nothing is drafted without sources."
      />
    );
  }

  const current = sorted.find((d) => d.district === sel) ?? sorted[0] ?? null;

  if (!current) {
    return (
      <EmptyState
        title="Dossier sync in progress"
        message="No district dossiers loaded yet — next 57-minute cycle fills this section from the verified political baseline. Nothing is drafted without sources."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap gap-2 max-h-32 overflow-y-auto scroll-slim p-1"
        role="group"
        aria-label="Select district dossier"
      >
        {sorted.map((d) => (
          <button
            key={d.district}
            onClick={() => setSel(d.district)}
            aria-pressed={current.district === d.district}
            className={`px-3 py-1.5 min-h-[36px] rounded-lg text-[12px] border transition-colors inline-flex items-center gap-2 ${
              current.district === d.district
                ? "border-[#d6ad58] text-[#d6ad58] bg-[#1a221c] font-semibold"
                : "border-[#26302a] text-[#9aa69b] hover:text-[#edf2ec] hover:bg-[#121814]"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: PROV_META[d.province] ?? "#8a9188" }} aria-hidden />
            {d.district}
          </button>
        ))}
      </div>

      <DossierView d={current} />

      <p className="text-[10.5px] text-[#5f6d60] leading-snug border-t border-[#26302a] pt-3">{data.meta.note}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* JOBS — employment observatory (preserved)                           */
/* ------------------------------------------------------------------ */

type ModelFormula = { base: number; perSecond: number; anchor: string | null; label: string | null; raw: string };

function parseModelFormula(mf: unknown): ModelFormula | null {
  if (mf === null || mf === undefined) return null;
  const raw = typeof mf === "string" ? mf : JSON.stringify(mf);
  const num = (v: unknown): number | null => {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
      const n = Number(v.replace(/[,\s]/g, ""));
      if (v.trim() !== "" && Number.isFinite(n)) return n;
    }
    return null;
  };
  let obj: Record<string, unknown> | null = null;
  if (typeof mf === "object") obj = mf as Record<string, unknown>;
  else {
    try {
      const p = JSON.parse(String(mf));
      if (p && typeof p === "object" && !Array.isArray(p)) obj = p as Record<string, unknown>;
    } catch {
      /* plain string formula */
    }
  }
  let base: number | null = null;
  let perSecond: number | null = null;
  let anchor: string | null = null;
  let label: string | null = null;
  if (obj) {
    base = num(obj.base ?? obj.start ?? obj.startValue ?? obj.initial);
    perSecond = num(obj.perSecond ?? obj.per_second ?? obj.rate ?? obj.ratePerSecond ?? obj.jobsPerSecond);
    anchor = typeof obj.anchor === "string" ? obj.anchor : typeof obj.anchorDate === "string" ? (obj.anchorDate as string) : null;
    label = typeof obj.label === "string" ? obj.label : null;
  }
  if (base === null || perSecond === null) {
    const anchorMatch = raw.match(/\d{4}-\d{2}-\d{2}/);
    if (!anchor && anchorMatch) anchor = anchorMatch[0];
    const perSecMatch = raw.match(/([\d.,]+)\s*(?:jobs?\s*)?per\s*second/i) ?? raw.match(/per[_\s]?second\s*[:=]\s*([\d.,]+)/i);
    if (perSecond === null && perSecMatch) perSecond = num(perSecMatch[1]);
    const baseMatch = raw.match(/base\s*[:=]\s*([\d.,]+)/i) ?? raw.match(/([\d][\d,]{2,}(?:\.\d+)?)/);
    if (base === null && baseMatch) base = num(baseMatch[1]);
  }
  if (base === null || perSecond === null) return null;
  return { base, perSecond, anchor, label, raw };
}

function CounterValue({ f }: { f: ModelFormula }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const anchorMs = f.anchor ? Date.parse(f.anchor) : NaN;
  const elapsed = Number.isFinite(anchorMs) ? Math.max(0, Math.floor((Date.now() - anchorMs) / 1000)) : tick;
  const value = Math.floor(f.base + f.perSecond * elapsed);
  return (
    <div>
      <div className="font-data text-4xl sm:text-5xl font-semibold text-[#d6ad58] tabular-nums leading-none" aria-live="off">
        {value.toLocaleString("en-US")}
      </div>
      {f.anchor && (
        <div className="mt-2 font-data text-[10px] text-[#7d8a7f]">
          anchored {f.anchor} · +{f.perSecond}/second · elapsed {elapsed.toLocaleString("en-US")}s
        </div>
      )}
    </div>
  );
}

function CounterCard({ formula, disclaimer }: { formula: ModelFormula | null; disclaimer: string }) {
  return (
    <section className="border border-[#d6ad58]/40 bg-[#121814] rounded-xl p-5 relative overflow-hidden" aria-label="Employment counter">
      <div
        className="pointer-events-none absolute -top-16 -right-10 w-56 h-56 rounded-full opacity-[0.08]"
        style={{ background: "radial-gradient(circle, #d6ad58 0%, transparent 65%)" }}
        aria-hidden
      />
      <div className="flex flex-wrap items-center gap-2">
        <SecLabel>Per-second employment counter</SecLabel>
        <span
          className={`font-data text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider border ${
            formula ? "border-[#c97a5a]/60 text-[#c97a5a]" : "border-[#3a463d] text-[#7d8a7f]"
          }`}
        >
          {formula ? "modeled" : "disabled"}
        </span>
      </div>
      {formula ? (
        <>
          <div className="mt-2">
            <CounterValue f={formula} />
          </div>
          {formula.label && <p className="mt-2 text-[12.5px] text-[#c3cdc2]">{formula.label}</p>}
          <p className="mt-2 text-[11px] text-[#c97a5a] font-medium leading-snug">
            MODELED — transparent extrapolation of official LFS data, not a live statistic.
          </p>
          <div className="mt-2 font-data text-[10.5px] text-[#7d8a7f] break-words">formula: {formula.raw}</div>
        </>
      ) : (
        <>
          <div className="mt-2 font-data text-3xl text-[#3a463d] tabular-nums leading-none" aria-hidden>
            — — —
          </div>
          <p className="mt-3 text-[12px] text-[#9aa69b] leading-snug max-w-2xl">
            Counter disabled: no sourced labour-force inputs are on file yet. The counter only runs once{" "}
            <span className="font-data text-[11px]">meta.modelFormula</span> documents a transparent formula anchored to official LFS
            figures — CIVITAS never invents one.
          </p>
        </>
      )}
      <p className="mt-3 text-[10.5px] text-[#5f6d60] leading-snug">{disclaimer}</p>
    </section>
  );
}

function StatCard({ s }: { s: OfficialStat }) {
  return (
    <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4 hover:border-[#3a463d] transition-colors">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-[12.5px] font-medium text-[#edf2ec] leading-snug">{s.indicator}</h4>
        <ConfidenceBadge level={s.confidence} />
      </div>
      <div className="mt-2.5 font-data text-2xl text-[#d6ad58] leading-none">
        {s.value === null || s.value === undefined ? (
          <span className="text-[#7d8a7f] text-[13.5px] italic font-sans leading-snug block">unknown — not published</span>
        ) : (
          <>
            {fmtNum(s.value)} <span className="text-[11px] text-[#9aa69b] font-sans">{s.unit}</span>
          </>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#9aa69b]">{s.scope}</span>
        {s.year && <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#9aa69b]">{s.year}</span>}
      </div>
      <div className="mt-2 font-data text-[9.5px] text-[#5f6d60] leading-snug break-words">
        source: {s.source} · retrieved {s.retrieved}
      </div>
    </div>
  );
}

function PlanCard({ p }: { p: Plan }) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="border border-[#26302a] bg-[#121814] rounded-xl overflow-hidden">
      <CollapsibleTrigger asChild>
        <button
          className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#0a0e0b] transition-colors min-h-[44px]"
          aria-expanded={open}
        >
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[#edf2ec] leading-snug">{p.title}</div>
            <div className="font-data text-[10px] text-[#7d8a7f] mt-0.5">horizon: {p.horizon}</div>
          </div>
          <ChevronDown className={`w-4 h-4 text-[#7d8a7f] shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="px-4 pb-4 pt-3 border-t border-[#1a221c] space-y-3.5">
          <div>
            <div className="font-data text-[9.5px] uppercase tracking-wider text-[#7d8a7f] mb-1">Problem</div>
            <p className="text-[12px] text-[#9aa69b] leading-snug">{p.problem}</p>
          </div>
          {p.actions?.length > 0 && (
            <div>
              <div className="font-data text-[9.5px] uppercase tracking-wider text-[#7d8a7f] mb-1">Actions</div>
              <ol className="space-y-1.5">
                {p.actions.map((a, i) => (
                  <li key={i} className="flex gap-2 text-[12px] text-[#c3cdc2] leading-snug">
                    <span className="font-data text-[#d6ad58] shrink-0">{String(i + 1).padStart(2, "0")}</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="border border-[#26302a] rounded-lg p-3">
              <div className="font-data text-[9.5px] uppercase tracking-wider text-[#d6ad58] mb-1">Expected impact (qualitative)</div>
              <p className="text-[11.5px] text-[#c3cdc2] leading-snug">{p.expectedImpact}</p>
            </div>
            <div className="border border-[#26302a] rounded-lg p-3">
              <div className="font-data text-[9.5px] uppercase tracking-wider text-[#7d8a7f] mb-1">Evidence basis</div>
              {p.evidenceBasis?.length > 0 ? (
                <ul className="space-y-1">
                  {p.evidenceBasis.map((e, i) => (
                    <li key={i} className="font-data text-[10px] text-[#7d8a7f] break-words leading-snug">
                      · {e}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-[#7d8a7f] italic">evidence basis pending</p>
              )}
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function JobsTab() {
  const [data, setData] = useState<EmploymentFile | null>(null);

  useEffect(() => {
    fetchJson<EmploymentFile>("/data/employment.json").then(setData).catch(() => {});
  }, []);

  if (!data) return <Loading what="employment observatory" />;

  const formula = parseModelFormula(data.meta.modelFormula);

  return (
    <div className="space-y-5">
      <CounterCard formula={formula} disclaimer={data.meta.counterDisclaimer} />

      <section aria-label="Official employment statistics">
        <SecLabel>Official statistics</SecLabel>
        {data.officialStats.length === 0 ? (
          <EmptyState
            title="Statistics sync in progress"
            message="No official labour statistics loaded yet — only published LFS/census figures with sources and confidence appear here, on the next 57-minute cycle."
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.officialStats.map((s) => (
              <StatCard key={s.id} s={s} />
            ))}
          </div>
        )}
      </section>

      <section aria-label="Employment programmes and plans">
        <SecLabel tone="muted">Programmes &amp; plans</SecLabel>
        {data.plans.length === 0 ? (
          <EmptyState
            title="Plan register pending"
            message="No employment programmes drafted yet. Plans appear only with a documented problem statement, actions and an evidence basis."
          />
        ) : (
          <div className="space-y-2.5">
            {data.plans.map((p) => (
              <PlanCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FORECAST ENGINE — next-government model (preserved)                 */
/* ------------------------------------------------------------------ */

function ForecastRowView({ row }: { row: ForecastRowT }) {
  const pct = Math.max(0, Math.min(100, row.probability * 100));
  const pctLabel = row.probability >= 0.095 ? `${Math.round(pct)}%` : `${pct.toFixed(1)}%`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-1.5">
        <span className="text-[13px] font-medium text-[#edf2ec]">{row.party}</span>
        <span className="font-data text-[14px] text-[#d6ad58] tabular-nums">{pctLabel}</span>
      </div>
      <div className="h-6 rounded-md bg-[#1a221c] border border-[#26302a] overflow-hidden">
        <motion.div
          className="h-full rounded-md"
          style={{ background: "linear-gradient(90deg, #8a6d2f, #d6ad58)" }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
      {row.drivers?.length > 0 && (
        <ul className="mt-2 grid sm:grid-cols-2 gap-x-6 gap-y-1">
          {row.drivers.map((d, i) => (
            <li key={i} className="text-[11.5px] text-[#9aa69b] leading-snug flex gap-1.5">
              <span className="text-[#d6ad58] shrink-0" aria-hidden>
                ·
              </span>
              <span>{d}</span>
            </li>
          ))}
        </ul>
      )}
      {row.basis && <div className="mt-1.5 font-data text-[10px] text-[#5f6d60] leading-snug">basis: {row.basis}</div>}
    </div>
  );
}

function ForecastTab() {
  const [data, setData] = useState<ForecastFile | null>(null);

  useEffect(() => {
    fetchJson<ForecastFile>("/data/forecast.json").then(setData).catch(() => {});
  }, []);

  if (!data) return <Loading what="forecast model" />;

  const keys = ["kp", "gb", "ajk"] as const;

  return (
    <div className="space-y-5">
      <section className="border border-[#d6ad58]/40 rounded-xl bg-[#0a0e0b] p-5" aria-label="Forecast methodology">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <SecLabel>Model methodology</SecLabel>
          <ConfidenceBadge level={data.meta.confidence} />
        </div>
        <p className="text-[12px] text-[#9aa69b] leading-relaxed max-w-4xl">{data.meta.methodology}</p>
        <p className="mt-2 text-[11.5px] text-[#c97a5a] leading-snug max-w-4xl">{data.meta.disclaimer}</p>
      </section>

      {keys.map((k) => {
        const r = data.regions?.[k];
        return (
          <section key={k} className="border border-[#26302a] bg-[#121814] rounded-xl p-5" aria-label={`${r?.label ?? k} forecast`}>
            <h2 className="font-display text-xl mb-1">{r?.label ?? k.toUpperCase()} — next-government probability</h2>
            <p className="text-[11px] text-[#7d8a7f] mb-4">probabilities sum to ~100% per region · recomputed every 57-minute cycle</p>
            {!r || r.forecast.length === 0 ? (
              <EmptyState
                title="Model cycle pending"
                message={`No forecast rows published for ${r?.label ?? k.toUpperCase()} yet — the model publishes only when its driver inputs are verified, and stays empty rather than guessing.`}
              />
            ) : (
              <div className="space-y-5">
                {r.forecast.map((row, i) => (
                  <ForecastRowView key={i} row={row} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ILLICIT ECONOMY WATCH (preserved)                                   */
/* ------------------------------------------------------------------ */

function IncidentCard({ inc }: { inc: Incident }) {
  const tc = WATCH_TYPE_META[inc.type] ?? "#7d8a7f";
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="border border-[#26302a] bg-[#121814] rounded-xl p-4 hover:border-[#3a463d] transition-colors"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-data text-[11px] text-[#d6ad58]">
          {inc.date ?? <span className="italic text-[#7d8a7f]">date unverified</span>}
        </span>
        <span
          className="font-data text-[9.5px] px-2 py-0.5 rounded border uppercase tracking-wider"
          style={{ color: tc, borderColor: `${tc}55`, background: `${tc}14` }}
        >
          {inc.type}
        </span>
        {inc.province && <ProvinceBadge p={inc.province} />}
        <span className="ml-auto">
          <ConfidenceBadge level={inc.confidence} />
        </span>
      </div>
      <p className="mt-2.5 text-[12.5px] text-[#c3cdc2] leading-snug">{inc.detail}</p>
      <div className="mt-2 font-data text-[10px] text-[#7d8a7f]">
        {inc.location ?? <span className="italic">location unverified</span>}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <SourcesToggle sources={inc.sources} />
        <span className="font-data text-[9.5px] text-[#5f6d60]">retrieved {inc.retrieved}</span>
      </div>
    </motion.article>
  );
}

function IllicitWatchTab() {
  const [data, setData] = useState<IllicitFile | null>(null);

  useEffect(() => {
    fetchJson<IllicitFile>("/data/illicit_watch.json").then(setData).catch(() => {});
  }, []);

  if (!data) return <Loading what="illicit-economy watch" />;

  return (
    <div className="space-y-4">
      <div className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4" aria-label="Watch note">
        <SecLabel>Watch note</SecLabel>
        <p className="text-[11.5px] text-[#9aa69b] leading-relaxed">{data.meta.note}</p>
      </div>

      {data.incidents.length === 0 ? (
        <EmptyState
          title="Watch feed clear"
          message="No publicly reported incidents loaded yet — entries appear only with a published source attached; the next 57-minute cycle re-checks public feeds."
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {data.incidents.map((inc) => (
            <IncidentCard key={inc.id} inc={inc} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bull Eye shell                                                      */
/* ------------------------------------------------------------------ */

export default function GodEyeTab() {
  const [sub, setSub] = useState<SubTabId>("watch");

  return (
    <div className="space-y-5">
      <header>
        <div className="font-data text-[10px] tracking-[0.3em] text-[#d6ad58] uppercase mb-2">CIVITAS intelligence suite · module BULL EYE</div>
        <h1 className="font-display text-2xl sm:text-3xl leading-tight">BULL EYE — PUBLIC-SOURCE POLITICAL &amp; INSTITUTIONAL INTELLIGENCE</h1>
        <div
          className="mt-3 border border-[#d6ad58]/40 bg-[#d6ad58]/[0.05] rounded-lg px-4 py-2.5 flex gap-2.5 items-start"
          aria-label="Permanent collection discipline banner"
        >
          <ShieldAlert className="w-4 h-4 text-[#d6ad58] shrink-0 mt-0.5" aria-hidden />
          <p className="text-[11.5px] text-[#c3cdc2] leading-relaxed">
            <span className="font-data text-[9.5px] uppercase tracking-wider text-[#d6ad58] mr-2">permanent discipline</span>
            Public-source collection only — no covert tracking, no private-location monitoring, no communications interception, no speculative
            psychological diagnosis. Every record carries its source.
          </p>
        </div>
      </header>

      <nav aria-label="Bull Eye sections" className="border-b border-[#26302a]">
        <div className="flex gap-1 overflow-x-auto scroll-slim" role="tablist">
          {SUBTABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={sub === t.id}
              title={t.hint}
              onClick={() => setSub(t.id)}
              className={`px-3 py-2 min-h-[40px] text-[12px] whitespace-nowrap border-b-2 -mb-px transition-colors ${
                sub === t.id
                  ? "border-[#d6ad58] text-[#d6ad58] font-semibold"
                  : "border-transparent text-[#9aa69b] hover:text-[#edf2ec]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <div role="tabpanel" aria-label={`Bull Eye — ${sub}`}>
        {sub === "watch" && <WatchCommandTab />}
        {sub === "figures" && <FiguresTab />}
        {sub === "command" && <CommandTab />}
        {sub === "dossiers" && <DossiersTab />}
        {sub === "jobs" && <JobsTab />}
        {sub === "forecast" && <ForecastTab />}
        {sub === "illicit" && <IllicitWatchTab />}
      </div>
    </div>
  );
}
