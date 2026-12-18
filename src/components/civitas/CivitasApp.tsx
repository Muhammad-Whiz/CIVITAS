"use client";

import { useEffect, useState, lazy, Suspense } from "react";
import { fetchJson, fmtNum, fmtPop, type RegionRow } from "@/lib/civitas";

const MapTab = lazy(() => import("./MapTab"));
const PoliticsTab = lazy(() => import("./PoliticsTab"));
const PartyGrowthTab = lazy(() => import("./PartyGrowthTab"));
const GodEyeTab = lazy(() => import("./GodEyeTab"));
const CitiesTab = lazy(() => import("./CitiesTab"));
const DistrictsTab = lazy(() => import("./DistrictsTab"));
const InfraTab = lazy(() => import("./InfraTab"));
const PlansTab = lazy(() => import("./PlansTab"));
const ResearchTab = lazy(() => import("./ResearchTab"));
const AnalystTab = lazy(() => import("./AnalystTab"));
import AuditTab from "./AuditTab";
const DocumentsTab = lazy(() => import("./DocumentsTab"));

type TimelineRow = { date: string; event: string; location: string; consequence: string; source: string; confidence: string };

const TABS = [
  { id: "overview", label: "Overview", hint: "Regional intelligence baseline" },
  { id: "map", label: "Live Map", hint: "District GIS + election layer" },
  { id: "politics", label: "Politics", hint: "Who governs where" },
  { id: "party-growth", label: "Party Growth", hint: "Win-people playbooks + opportunity index" },
  { id: "god-eye", label: "God Eye", hint: "Divine intelligence — figures, dossiers, employment, forecast" },
  { id: "cities", label: "Cities", hint: "214-settlement intelligence register" },
  { id: "districts", label: "Districts", hint: "60 district profiles" },
  { id: "infra", label: "Infrastructure", hint: "Assets & budgets" },
  { id: "plans", label: "Plans", hint: "6-month & 5-year programmes" },
  { id: "research", label: "Research", hint: "2,000-task register" },
  { id: "analyst", label: "AI Analyst", hint: "Ask the dataset" },
  { id: "audit", label: "Audit", hint: "Live machine-generated audit report" },
  { id: "documents", label: "Documents", hint: "Source PDFs & registers" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

function LiveClock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleString("en-GB", {
          timeZone: "Asia/Karachi",
          day: "2-digit", month: "short", year: "numeric",
          hour: "2-digit", minute: "2-digit", second: "2-digit",
        })
      );
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="font-data text-[11px] text-[#d6ad58] tabular-nums">{now || "—"} PKT</span>;
}

function Ticker() {
  const [events, setEvents] = useState<TimelineRow[]>([]);
  useEffect(() => {
    fetchJson<TimelineRow[]>("/data/timeline.json").then(setEvents).catch(() => {});
  }, []);
  if (!events.length) return null;
  const items = events.map((e, i) => (
    <span key={`t-${i}`} className="inline-flex items-center gap-2 mr-10 whitespace-nowrap">
      <span className="font-data text-[10px] text-[#d6ad58]">{e.date}</span>
      <span className="text-[11px] text-[#c3cdc2]">{e.event}</span>
      <span className="text-[10px] text-[#5f6d60]">· {e.location}</span>
      <span className="text-[#26302a]">{"///"}</span>
    </span>
  ));
  // duplicate the list for a seamless marquee loop (unique keys)
  const doubled = [...items, ...events.map((e, i) => (
    <span key={`t2-${i}`} className="inline-flex items-center gap-2 mr-10 whitespace-nowrap">
      <span className="font-data text-[10px] text-[#d6ad58]">{e.date}</span>
      <span className="text-[11px] text-[#c3cdc2]">{e.event}</span>
      <span className="text-[10px] text-[#5f6d60]">· {e.location}</span>
      <span className="text-[#26302a]">{"///"}</span>
    </span>
  ))];
  return (
    <div className="border-y border-[#26302a] bg-[#0a0e0b] overflow-hidden" role="marquee" aria-label="Verified regional timeline ticker">
      <div className="ticker-track flex py-1.5 w-max">
        {doubled}
      </div>
    </div>
  );
}

function Stat({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4 sm:p-5">
      <div className="font-data text-2xl sm:text-[28px] font-semibold text-[#d6ad58] leading-none">{value}</div>
      <div className="mt-2 text-[12.5px] font-medium text-[#c3cdc2]">{label}</div>
      {sub && <div className="mt-1 text-[11px] text-[#7d8a7f] leading-snug">{sub}</div>}
    </div>
  );
}

function Overview({ go, cityCount }: { go: (t: TabId) => void; cityCount: number | null }) {
  const [regions, setRegions] = useState<RegionRow[]>([]);
  const [districts, setDistricts] = useState<{ features: { properties: Record<string, unknown> }[] } | null>(null);
  useEffect(() => {
    fetchJson<RegionRow[]>("/data/regions.json").then(setRegions).catch(() => {});
    fetchJson<{ features: { properties: Record<string, unknown> }[] }>("/data/geo/northern_districts.geojson")
      .then(setDistricts)
      .catch(() => {});
  }, []);

  const feats = districts?.features ?? [];
  const withElection = feats.filter((f) => f.properties.election2024);
  const ptiDistricts = withElection.filter((f) => (f.properties as { winnerParty2024?: string }).winnerParty2024 === "PTI").length;
  const totalPop2023 = feats.reduce((s, f) => s + ((f.properties as { pop2023?: number }).pop2023 ?? 0), 0);
  const literacyVals = feats.map((f) => (f.properties as { literacy?: number }).literacy).filter(Boolean) as number[];
  const avgLit = literacyVals.length ? Math.round(literacyVals.reduce((a, b) => a + b, 0) / literacyVals.length) : null;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="grid-texture border border-[#26302a] rounded-2xl overflow-hidden relative">
        <div className="px-6 sm:px-10 py-10 sm:py-14 relative">
          <div className="font-data text-[11px] tracking-[0.3em] text-[#d6ad58] uppercase mb-4">
            Northern Pakistan Intelligence, Development &amp; Public Service Initiative
          </div>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.02] max-w-3xl">
            Understand the North.<br />
            <span className="text-[#d6ad58]">Then transform it.</span>
          </h1>
          <div className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full opacity-[0.13]" style={{ background: "radial-gradient(circle, #d6ad58 0%, transparent 65%)" }} aria-hidden />
          <p className="mt-5 max-w-2xl text-[14px] leading-relaxed text-[#9aa69b]">
            CIVITAS is an evidence-based intelligence platform covering Khyber Pakhtunkhwa, Gilgit-Baltistan and Azad
            Jammu &amp; Kashmir — every figure carries a source, a reference year and a confidence level. Nothing here is
            invented; what is unknown is labelled unknown.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => go("map")} className="px-4 py-2.5 rounded-lg bg-[#d6ad58] text-[#10160f] text-[13px] font-semibold hover:bg-[#e0be73] transition-colors">
              Open the live map
            </button>
            <button onClick={() => go("party-growth")} className="px-4 py-2.5 rounded-lg border border-[#3a463d] text-[13px] font-medium text-[#edf2ec] hover:bg-[#1a221c] transition-colors">
              Party growth planner
            </button>
            <button onClick={() => go("cities")} className="px-4 py-2.5 rounded-lg border border-[#3a463d] text-[13px] font-medium text-[#edf2ec] hover:bg-[#1a221c] transition-colors">
              {cityCount ?? 214} settlements
            </button>
            <button onClick={() => go("audit")} className="px-4 py-2.5 rounded-lg border border-[#3a463d] text-[13px] font-medium text-[#edf2ec] hover:bg-[#1a221c] transition-colors">
              Audit report
            </button>
          </div>
        </div>
      </section>

      {/* Headline stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Stat value="45.63M" label="Population covered (2023)" sub="KP 40.86M + GB 1.71M + AJK 4.33M — PBS 2023 census & GB P&D count" />
        <Stat value="60" label="Districts mapped" sub="36 KP + 14 GB + 10 AJK — UN OCHA COD-AB boundaries, retrieved 17 Dec 2026" />
        <Stat value={fmtPop(totalPop2023)} label="District-level census join" sub={`${Math.round((totalPop2023 / 45_629_620) * 100)}% of regional population joined to polygons`} />
        <Stat value={avgLit ? `${avgLit}%` : "—"} label="Mean district literacy" sub={`Average of ${literacyVals.length} districts with verified 2023 literacy — not region-wide mean`} />
      </section>

      {/* Region cards */}
      <section aria-label="Regions">
        <h2 className="font-display text-2xl mb-1">Three administrations, three rulebooks</h2>
        <p className="text-[12.5px] text-[#7d8a7f] mb-4">A province, a self-governing territory and an autonomous state — each with different finances and development powers.</p>
        <div className="grid md:grid-cols-3 gap-4">
          {regions.map((r) => (
            <div key={r.Region} className="border border-[#26302a] bg-[#121814] rounded-xl p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-xl">{r.Region}</h3>
                <span className="font-data text-[10px] px-2 py-0.5 rounded border border-[#3a463d] text-[#9aa69b]">{(r.Status ?? "").split("(")[0].trim()}</span>
              </div>
              <dl className="mt-4 space-y-1.5 text-[12px]">
                <div className="flex justify-between"><dt className="text-[#7d8a7f]">Population</dt><dd className="font-data text-[#edf2ec]">{fmtNum(r.Population)} <span className="text-[#5f6d60]">({r["Pop. reference year"]})</span></dd></div>
                <div className="flex justify-between"><dt className="text-[#7d8a7f]">Area</dt><dd className="font-data">{fmtNum(r["Area (km2)"])} km²</dd></div>
                <div className="flex justify-between"><dt className="text-[#7d8a7f]">Districts</dt><dd className="font-data">{r.Districts}</dd></div>
                <div className="flex justify-between"><dt className="text-[#7d8a7f]">Capital</dt><dd>{r.Capital}</dd></div>
                <div className="flex justify-between"><dt className="text-[#7d8a7f]">Literacy</dt><dd>{r.Literacy}</dd></div>
              </dl>
              <p className="mt-3 text-[11px] leading-snug text-[#7d8a7f] border-t border-[#26302a] pt-3">{r.Notes}</p>
              <div className="mt-2 font-data text-[10px] text-[#5f6d60]">confidence: {r.Confidence}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Election snapshot */}
      <section aria-label="Political snapshot" className="border border-[#26302a] rounded-xl bg-[#121814] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Political reality check — as of 18 Dec 2026</h2>
          <button onClick={() => go("politics")} className="text-[12px] text-[#d6ad58] hover:underline font-data">full electoral dossier →</button>
        </div>
        <div className="mt-4 grid md:grid-cols-3 gap-4 text-[12.5px]">
          <div className="border border-[#26302a] rounded-lg p-4">
            <div className="font-data text-[10px] text-[#7d8a7f] uppercase tracking-wider">Khyber Pakhtunkhwa</div>
            <div className="mt-1.5 text-[#edf2ec] font-medium">Under Governor&apos;s Rule since 11 Oct 2026</div>
            <p className="mt-1.5 text-[#9aa69b] leading-snug">PTI still holds 93 of 115 general seats (won on independent tickets, 8 Feb 2024). The federal government removed CM Sohail Afridi; Governor Faisal Karim Kundi rules as constitutional administrator. Next election due 2029.</p>
          </div>
          <div className="border border-[#26302a] rounded-lg p-4">
            <div className="font-data text-[10px] text-[#7d8a7f] uppercase tracking-wider">Gilgit-Baltistan</div>
            <div className="mt-1.5 text-[#edf2ec] font-medium">PPP government — CM Amjad Hussain since Jul 2026</div>
            <p className="mt-1.5 text-[#9aa69b] leading-snug">Verified 18 Dec 2026: the 7 Jun 2026 election gave PPP 15/33 (PML(N) 9, IPP 7); turnout 57.69% of 960,496 registered. PTI fell from 22 seats (2020) to one PTI-backed independent.</p>
          </div>
          <div className="border border-[#26302a] rounded-lg p-4">
            <div className="font-data text-[10px] text-[#7d8a7f] uppercase tracking-wider">Azad Jammu &amp; Kashmir</div>
            <div className="mt-1.5 text-[#edf2ec] font-medium">PML(N) — 31 of 53 seats</div>
            <p className="mt-1.5 text-[#9aa69b] leading-snug">Swept the Jul–Aug 2026 election with 44.5% vote after PTI&apos;s boycott. PPP 14. A +23-seat swing from 2021.</p>
          </div>
        </div>
        <div className="mt-4 font-data text-[10.5px] text-[#5f6d60]">
          Sources: ECP gazette results via Wikipedia (retrieved live 17–18 Dec 2026) · {ptiDistricts} of 36 KP districts won outright by PTI-backed candidates at district level
        </div>
      </section>

      {/* Methodology pledge */}
      <section className="border border-[#26302a] rounded-xl p-5 sm:p-6 bg-[#0a0e0b]">
        <h2 className="font-display text-xl mb-3">The honesty contract</h2>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-[12.5px] text-[#9aa69b]">
          <li>• Every percentage states its denominator, year and method.</li>
          <li>• Allocations are never presented as expenditure.</li>
          <li>• Proposed projects are never presented as completed ones.</li>
          <li>• Modelled estimates are labelled as estimates.</li>
          <li>• Missing data is reported as missing — never filled with guesses.</li>
          <li>• AI outputs always cite sources and separate fact from inference.</li>
        </ul>
      </section>
    </div>
  );
}

export default function CivitasApp() {
  const [tab, setTab] = useState<TabId>("overview");
  const [cityCount, setCityCount] = useState<number | null>(null);

  useEffect(() => {
    fetchJson<{ id: string }[]>("/data/cities.json")
      .then((d) => setCityCount(Array.isArray(d) ? d.length : null))
      .catch(() => {});
  }, []);

  const tabHint = (id: TabId, fallback: string) =>
    id === "cities" && cityCount !== null ? `${cityCount}-settlement intelligence register` : fallback;

  return (
    <div className="min-h-screen flex flex-col bg-[#0c110e]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#26302a] bg-[#0c110e]/90 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#d6ad58] flex items-center justify-center shrink-0" aria-hidden>
              <span className="font-display text-[#10160f] text-lg leading-none">C</span>
            </div>
            <div className="min-w-0">
              <div className="font-display text-lg leading-none">CIVITAS</div>
              <div className="font-data text-[9.5px] text-[#7d8a7f] tracking-wider truncate">NORTHERN PAKISTAN INTELLIGENCE PLATFORM</div>
            </div>
          </div>
          <div className="hidden sm:block"><LiveClock /></div>
        </div>
        <nav aria-label="Sections" className="border-t border-[#1a221c]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto scroll-slim" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                title={tabHint(t.id, t.hint)}
                onClick={() => setTab(t.id)}
                className={`px-3 py-2.5 text-[12.5px] whitespace-nowrap border-b-2 -mb-px transition-colors ${
                  tab === t.id ? "border-[#d6ad58] text-[#d6ad58] font-semibold" : "border-transparent text-[#9aa69b] hover:text-[#edf2ec]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <Ticker />

      {/* Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Suspense fallback={<div className="py-24 text-center font-data text-[12px] text-[#7d8a7f]">loading module…</div>}>
          {tab === "overview" && <Overview go={setTab} cityCount={cityCount} />}
          {tab === "map" && <MapTab />}
          {tab === "politics" && <PoliticsTab />}
          {tab === "party-growth" && <PartyGrowthTab />}
          {tab === "god-eye" && <GodEyeTab />}
          {tab === "cities" && <CitiesTab />}
          {tab === "districts" && <DistrictsTab />}
          {tab === "infra" && <InfraTab />}
          {tab === "plans" && <PlansTab />}
          {tab === "research" && <ResearchTab />}
          {tab === "analyst" && <AnalystTab />}
          {tab === "audit" && <AuditTab />}
          {tab === "documents" && <DocumentsTab />}
        </Suspense>
      </main>

      {/* Sticky footer */}
      <footer className="mt-auto border-t border-[#26302a] bg-[#0a0e0b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#7d8a7f]">
          <div>
            CIVITAS · data window <span className="font-data text-[#9aa69b]">1 Jan 1998 → 17 Dec 2026</span> · boundaries: UN OCHA COD-AB · census: PBS 2023 · elections: ECP via live retrieval
          </div>
          <div className="font-data">
            <a href="https://github.com/Muhammad-Whiz/CIVITAS" target="_blank" rel="noreferrer" className="text-[#d6ad58] hover:underline">github/Muhammad-Whiz/CIVITAS</a>
            <span className="mx-2 text-[#26302a]">|</span>
            every number carries a source
          </div>
        </div>
      </footer>
    </div>
  );
}
