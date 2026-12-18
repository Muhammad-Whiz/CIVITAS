"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Search } from "lucide-react";

/* ------------------------------------------------------------------ */
/* DIVINE data contracts (see agent-ctx/divine-contract.md)            */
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

type Figure = {
  id: string;
  name: string;
  party: string;
  province: ProvinceId;
  roles: { role: string; from: string; to: string | null }[];
  publicTimeline: { date: string; event: string; source: string }[];
  sourceCount: number;
  sources: string[];
  confidence: "high" | "medium";
  retrieved: string;
  profileNote: string;
  notes: string | null;
};
type FiguresFile = {
  meta: { title: string; updated: string; privacyNote: string; figureCount: number };
  figures: Figure[];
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
type WatchFile = {
  meta: { title: string; updated: string; note: string; incidentCount: number };
  incidents: Incident[];
};

/* ------------------------------------------------------------------ */
/* Shared chrome                                                       */
/* ------------------------------------------------------------------ */

const SUBTABS = [
  { id: "command", label: "Command", hint: "Research eras + verified event feed" },
  { id: "figures", label: "Figures", hint: "Public-record registry" },
  { id: "dossiers", label: "Dossiers", hint: "District intelligence" },
  { id: "jobs", label: "Jobs", hint: "Employment observatory" },
  { id: "forecast", label: "Forecast", hint: "Next-government model" },
  { id: "watch", label: "Watch", hint: "Illicit economy monitor" },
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
            <li key={i} className="font-data text-[10px] text-[#7d8a7f] break-words leading-snug">
              {s}
            </li>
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

/* ------------------------------------------------------------------ */
/* COMMAND — Head of Political Research                                */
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
/* FIGURES — public-record registry                                    */
/* ------------------------------------------------------------------ */

function FigureCard({ f }: { f: Figure }) {
  const hue = avatarHue(f.id);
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
          style={{ background: `hsl(${hue} 34% 22%)`, border: `1px solid hsl(${hue} 42% 42%)`, color: `hsl(${hue} 52% 70%)` }}
          aria-hidden
        >
          {monogram(f.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[16.5px] leading-tight truncate">{f.name}</h3>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#c3cdc2] whitespace-nowrap">{f.party}</span>
            <ProvinceBadge p={f.province} />
          </div>
        </div>
      </div>

      {current && (
        <div>
          <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60]">current role</div>
          <div className="text-[12.5px] mt-0.5">
            <span className="text-[#d6ad58] font-medium">{current.role}</span>
            <span className="font-data text-[10.5px] text-[#7d8a7f] ml-2">
              {current.from} → {current.to ?? "present"}
            </span>
          </div>
        </div>
      )}

      {f.profileNote && <p className="text-[12px] text-[#9aa69b] leading-snug">{f.profileNote}</p>}

      {f.roles.length > 1 && (
        <div className="border-t border-[#1a221c] pt-2.5">
          <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1.5">roles timeline</div>
          <ul className="space-y-1">
            {f.roles.map((r, i) => (
              <li key={i} className="flex justify-between gap-3 text-[11px] leading-snug">
                <span className="text-[#c3cdc2]">{r.role}</span>
                <span className="font-data text-[#7d8a7f] shrink-0">
                  {r.from} → {r.to ?? "present"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {f.publicTimeline?.length > 0 && (
        <div className="border-t border-[#1a221c] pt-2.5">
          <div className="font-data text-[9.5px] uppercase tracking-wider text-[#5f6d60] mb-1.5">public timeline</div>
          <ul className="space-y-1.5 max-h-32 overflow-y-auto scroll-slim pr-1">
            {f.publicTimeline.map((t, i) => (
              <li key={i} className="text-[11px] leading-snug">
                <span className="font-data text-[#d6ad58] mr-1.5">{t.date}</span>
                <span className="text-[#c3cdc2]">{t.event}</span>
                {t.source && <span className="block font-data text-[9.5px] text-[#5f6d60] mt-0.5 break-words">{t.source}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {f.notes && <div className="text-[10.5px] text-[#7d8a7f] italic leading-snug">note: {f.notes}</div>}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#1a221c] pt-2.5">
        <ConfidenceBadge level={f.confidence} />
        <span className="font-data text-[10px] text-[#5f6d60]">
          {f.sourceCount} sources · retrieved {f.retrieved}
        </span>
      </div>
    </motion.article>
  );
}

function FiguresTab() {
  const [data, setData] = useState<FiguresFile | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetchJson<FiguresFile>("/data/political_figures.json").then(setData).catch(() => {});
  }, []);

  const list = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    if (!needle) return data.figures;
    return data.figures.filter(
      (f) =>
        f.name.toLowerCase().includes(needle) ||
        f.party.toLowerCase().includes(needle) ||
        f.province.toLowerCase().includes(needle) ||
        (f.profileNote ?? "").toLowerCase().includes(needle) ||
        f.roles.some((r) => r.role.toLowerCase().includes(needle))
    );
  }, [data, q]);

  if (!data) return <Loading what="figures registry" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-data text-[10.5px] text-[#5f6d60]">
          {list.length} of {data.figures.length} figures · public-record entries only
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5f6d60]" aria-hidden />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="search name / party / role…"
            className="pl-8 w-64 sm:w-72 bg-[#121814] border-[#26302a] text-[12.5px]"
            aria-label="Search figures"
          />
        </div>
      </div>

      {data.figures.length === 0 ? (
        <EmptyState
          title="Registry sync in progress"
          message="No public-record figures loaded yet — next 57-minute cycle fills this registry from verified sources."
        />
      ) : list.length === 0 ? (
        <EmptyState title="No match" message={`No figure in the registry matches "${q.trim()}". Clear the search to see the full registry.`} />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[660px] overflow-y-auto scroll-slim p-1">
          {list.map((f) => (
            <FigureCard key={f.id} f={f} />
          ))}
        </div>
      )}

      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-4" aria-label="Privacy note">
        <SecLabel>Privacy note — public-record only</SecLabel>
        <p className="text-[11.5px] text-[#9aa69b] leading-relaxed">{data.meta.privacyNote}</p>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DOSSIERS — district intelligence                                    */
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
/* JOBS — employment observatory                                       */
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
/* FORECAST — next-government model                                    */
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
/* WATCH — illicit economy                                             */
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

function WatchTab() {
  const [data, setData] = useState<WatchFile | null>(null);

  useEffect(() => {
    fetchJson<WatchFile>("/data/illicit_watch.json").then(setData).catch(() => {});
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
/* GodEyeTab shell                                                     */
/* ------------------------------------------------------------------ */

export default function GodEyeTab() {
  const [sub, setSub] = useState<SubTabId>("command");

  return (
    <div className="space-y-5">
      <header>
        <div className="font-data text-[10px] tracking-[0.3em] text-[#d6ad58] uppercase mb-2">DIVINE intelligence suite</div>
        <h1 className="font-display text-3xl">Intel Eye — Northern Pakistan political intelligence</h1>
        <p className="mt-2 text-[12.5px] text-[#9aa69b] max-w-3xl leading-relaxed">
          Command view over research eras, public-record figures, district dossiers, employment, forecast modelling and illicit-economy
          watch. Facts carry sources; analysis is labelled as analysis; unknowns stay null.
        </p>
      </header>

      <nav aria-label="Intel Eye sections" className="border-b border-[#26302a]">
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

      <div role="tabpanel" aria-label={`Intel Eye — ${sub}`}>
        {sub === "command" && <CommandTab />}
        {sub === "figures" && <FiguresTab />}
        {sub === "dossiers" && <DossiersTab />}
        {sub === "jobs" && <JobsTab />}
        {sub === "forecast" && <ForecastTab />}
        {sub === "watch" && <WatchTab />}
      </div>
    </div>
  );
}
