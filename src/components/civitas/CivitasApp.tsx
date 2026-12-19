"use client";

/**
 * CIVITAS — Northern Pakistan Intelligence Infrastructure
 * Shell: command sidebar (19 departments), intelligence topbar
 * (global search · geographic selector · historical year selector ·
 * freshness · theme), module surface, honest footer.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  LayoutDashboard, Target, Map, Landmark, Vote, LandPlot, ScrollText, Wallet,
  HardHat, HeartPulse, GraduationCap, Briefcase, ShieldAlert, Users, MessageSquareQuote,
  Radar, Sparkles, LibraryBig, ClipboardCheck, Search, Sun, Moon, Menu, X,
  RefreshCw, ChevronRight, Crosshair,
} from "lucide-react";
import { fetchJson } from "@/lib/civitas";
import { usePktClock, MonoTag } from "./ui/primitives";

import OverviewModule from "./modules/OverviewModule";
import TerritoryModule from "./modules/TerritoryModule";
import DistrictFileModule from "./modules/DistrictFileModule";
import PopulationModule from "./modules/PopulationModule";
import GovernmentModule from "./modules/GovernmentModule";
import FinanceModule from "./modules/FinanceModule";
import HealthModule from "./modules/HealthModule";
import EducationModule from "./modules/EducationModule";
import EconomyModule from "./modules/EconomyModule";
import LawSafetyModule from "./modules/LawSafetyModule";
import SentimentModule from "./modules/SentimentModule";
import ConstituenciesModule from "./modules/ConstituenciesModule";
import ElectionsModule from "./modules/ElectionsModule";
import CompareModule from "./modules/CompareModule";
import GodEyeTab from "./GodEyeTab";
import MapTab from "./MapTab";
import IntelMapTab from "./IntelMapTab";
import AnalystTab from "./AnalystTab";
import ResearchTab from "./ResearchTab";
import DocumentsTab from "./DocumentsTab";
import AuditTab from "./AuditTab";
import InfraTab from "./InfraTab";
import CitiesTab from "./CitiesTab";
import PartyGrowthTab from "./PartyGrowthTab";
import PlansTab from "./PlansTab";
import PoliticsTab from "./PoliticsTab";

export type ModuleId =
  | "overview" | "intel-eye" | "territory" | "districts" | "constituencies" | "elections"
  | "government" | "finance" | "development" | "health" | "education" | "economy"
  | "law-safety" | "population" | "sentiment" | "map" | "analyst" | "compare" | "research" | "audit";

const NAV: { group: string; items: { id: ModuleId; label: string; icon: React.ComponentType<{ size?: number | string; className?: string }>; dept: string }[] }[] = [
  {
    group: "Command",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard, dept: "HQ" },
      { id: "map", label: "Intelligence Map", icon: Map, dept: "GIS" },
      { id: "analyst", label: "Analyst", icon: Sparkles, dept: "AI" },
      { id: "compare", label: "Compare & RCA", icon: ScrollText, dept: "06" },
    ],
  },
  {
    group: "Political intelligence",
    items: [
      { id: "intel-eye", label: "Bull Eye", icon: Target, dept: "01" },
      { id: "constituencies", label: "Constituencies", icon: LandPlot, dept: "02" },
      { id: "elections", label: "Elections", icon: Vote, dept: "04e" },
      { id: "government", label: "Government", icon: Landmark, dept: "03" },
    ],
  },
  {
    group: "Territory & people",
    items: [
      { id: "territory", label: "Territory", icon: Radar, dept: "02t" },
      { id: "districts", label: "Districts", icon: Crosshair, dept: "03d" },
      { id: "population", label: "Population", icon: Users, dept: "10" },
      { id: "development", label: "Development", icon: HardHat, dept: "09" },
    ],
  },
  {
    group: "Services & economy",
    items: [
      { id: "finance", label: "Finance", icon: Wallet, dept: "04" },
      { id: "health", label: "Health", icon: HeartPulse, dept: "05" },
      { id: "education", label: "Education", icon: GraduationCap, dept: "06" },
      { id: "economy", label: "Economy", icon: Briefcase, dept: "07" },
      { id: "law-safety", label: "Law & Safety", icon: ShieldAlert, dept: "08" },
    ],
  },
  {
    group: "Evidence",
    items: [
      { id: "sentiment", label: "Public Sentiment", icon: MessageSquareQuote, dept: "11" },
      { id: "research", label: "Research", icon: LibraryBig, dept: "12" },
      { id: "audit", label: "Audit", icon: ClipboardCheck, dept: "INT" },
    ],
  },
];

const MODULE_TITLES: Record<ModuleId, { title: string; sub: string }> = {
  overview: { title: "National Command Dashboard", sub: "Population, employment, budgets, politics and data freshness — one surface" },
  "intel-eye": { title: "Bull Eye", sub: "Public-source political & institutional intelligence — WATCH command" },
  territory: { title: "Territory — Geography, Events & Infrastructure", sub: "Every administration, division, district, settlement and public gathering" },
  districts: { title: "District Intelligence Files", sub: "The complete district engine — every district, every problem, every play" },
  constituencies: { title: "Constituency Intelligence", sub: "Electoral geography, representation and tenure growth" },
  elections: { title: "Elections — Complete Electoral History", sub: "Verified results, cycles and disclosed models" },
  government: { title: "Government — Tenure & Institutional Performance", sub: "Administrations, observed indicators and documented strategy" },
  finance: { title: "Financial Intelligence", sub: "Budgets, projects and the accountability chain" },
  development: { title: "Development Intelligence", sub: "Projects, infrastructure and delivery" },
  health: { title: "Health Intelligence", sub: "Facilities, capacity and access" },
  education: { title: "Education Intelligence", sub: "Literacy, institutions and human capital" },
  economy: { title: "Employment Observatory", sub: "Labour force, unemployment, root causes and intervention scenarios" },
  "law-safety": { title: "Law & Policy Intelligence", sub: "Statutes, constitutional architecture and public-safety context" },
  population: { title: "Population Intelligence", sub: "Census history, growth and service-capacity gaps" },
  sentiment: { title: "Public Sentiment", sub: "Published surveys, methodology disclosed" },
  map: { title: "Intelligence Map", sub: "Districts, settlements, mandates and leaders — unified geographic layers" },
  analyst: { title: "CIVITAS Analyst", sub: "Evidence-grounded research assistant" },
  compare: { title: "Historical Comparison & Root Cause", sub: "Administration, district and cause-effect intelligence" },
  research: { title: "Research & Evidence", sub: "Sources, catalogue and documents" },
  audit: { title: "Data Integrity Audit", sub: "Coverage, verification and missing data" },
};

type SearchHit = { type: string; id: string; title: string; context: string; href: string };

export default function CivitasApp() {
  const [active, setActive] = useState<ModuleId>("overview");
  const [regionFilter, setRegionFilter] = useState<"ALL" | "KP" | "GB" | "AJK">("ALL");
  const [yearFilter, setYearFilter] = useState<number>(2026);
  const [navOpen, setNavOpen] = useState(false);
  const [freshness, setFreshness] = useState<{ generatedAt?: string; settlements?: number } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [searchHits, setSearchHits] = useState<SearchHit[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);
  const { theme, setTheme } = useTheme();
  const clock = usePktClock();

  useEffect(() => {
    fetchJson<{ generatedAt: string; coverage: { settlements: number } }>("/api/civitas/audit")
      .then((d) => setFreshness({ generatedAt: d.generatedAt, settlements: d.coverage?.settlements }))
      .catch(() => setFreshness(null));
  }, []);

  // deep-link: ?module=xxx
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("module") as ModuleId | null;
    if (m && MODULE_TITLES[m]) {
      const t = setTimeout(() => setActive(m), 0);
      return () => clearTimeout(t);
    }
  }, []);

  // debounced global search (spec section 14)
  useEffect(() => {
    const q = searchQ.trim();
    const t = setTimeout(() => {
      if (q.length < 2) { setSearchHits([]); return; }
      fetchJson<{ results: SearchHit[] }>(`/api/civitas/search?q=${encodeURIComponent(q)}`)
        .then((d) => setSearchHits(d.results ?? []))
        .catch(() => setSearchHits([]));
    }, 220);
    return () => clearTimeout(t);
  }, [searchQ]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true); searchRef.current?.focus(); }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const goModuleFromHit = useCallback((hit: SearchHit) => {
    try {
      const m = new URLSearchParams(hit.href.split("?")[1] ?? "").get("module") as ModuleId | null;
      if (m && MODULE_TITLES[m]) setActive(m);
    } catch { /* ignore */ }
    setSearchOpen(false);
    setSearchQ("");
  }, []);

  const years = useMemo(() => Array.from({ length: 29 }, (_, i) => 1998 + i), []);

  const renderModule = () => {
    switch (active) {
      case "overview": return <OverviewModule onNavigate={(m) => setActive(m)} yearFilter={yearFilter} regionFilter={regionFilter} />;
      case "intel-eye": return <IntelEyeWrapped />;
      case "territory": return <TerritoryModule regionFilter={regionFilter} />;
      case "districts": return <DistrictFileModule regionFilter={regionFilter} />;
      case "constituencies": return <ConstituenciesModule />;
      case "elections": return <ElectionsModule />;
      case "government": return <GovernmentModule />;
      case "finance": return <FinanceModule />;
      case "development": return <DevelopmentWrapped />;
      case "health": return <HealthModule />;
      case "education": return <EducationModule />;
      case "economy": return <EconomyModule />;
      case "law-safety": return <LawSafetyModule />;
      case "population": return <PopulationModule regionFilter={regionFilter} yearFilter={yearFilter} />;
      case "sentiment": return <SentimentModule />;
      case "map": return <MapModuleWrapped />;
      case "analyst": return <AnalystTab />;
      case "compare": return <CompareModule regionFilter={regionFilter} />;
      case "research": return <ResearchWrapped />;
      case "audit": return <AuditTab />;
    }
  };

  const title = MODULE_TITLES[active];

  return (
    <div className="min-h-screen flex bg-[var(--cv-bg)]">
      {/* ---------- SIDEBAR ---------- */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[248px] shrink-0 transform border-r border-[var(--cv-line)] bg-[var(--cv-bg-navy)] transition-transform duration-200 lg:static lg:translate-x-0 ${navOpen ? "translate-x-0" : "-translate-x-full"}`}
        aria-label="CIVITAS departments"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-[var(--cv-line)] px-4 py-3.5">
            <button onClick={() => setActive("overview")} className="flex items-center gap-2.5 text-left">
              <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[var(--cv-navy-2)] font-data text-[13px] font-bold text-[var(--cv-gold)] ring-1 ring-[var(--cv-gold)]/40">C</span>
              <span>
                <span className="block text-[14px] font-extrabold leading-none tracking-tight text-[var(--cv-ink)]">CIVITAS</span>
                <span className="mt-0.5 block font-data text-[7.5px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">Intelligence Infrastructure</span>
              </span>
            </button>
            <button className="lg:hidden" onClick={() => setNavOpen(false)} aria-label="Close navigation"><X size={18} className="text-[var(--cv-ink-soft)]" /></button>
          </div>

          <nav className="scroll-slim flex-1 overflow-y-auto px-2.5 py-3">
            {NAV.map((g) => (
              <div key={g.group} className="mb-3">
                <div className="px-2 pb-1 font-data text-[8.5px] uppercase tracking-[0.2em] text-[var(--cv-grey)]">{g.group}</div>
                {g.items.map((item) => {
                  const isActive = active === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActive(item.id); setNavOpen(false); }}
                      aria-current={isActive ? "page" : undefined}
                      className={`mb-[2px] flex w-full items-center gap-2.5 rounded-[6px] px-2 py-[7px] text-left transition-colors ${isActive ? "bg-[var(--cv-navy-2)] text-[var(--cv-gold)] ring-1 ring-[var(--cv-gold)]/30" : "text-[var(--cv-ink-soft)] hover:bg-[var(--cv-surface-2)]/60 hover:text-[var(--cv-ink)]"}`}
                    >
                      <Icon size={14.5} className={isActive ? "text-[var(--cv-gold)]" : "text-[var(--cv-grey)]"} />
                      <span className="flex-1 text-[12.5px] font-semibold leading-none">{item.label}</span>
                      <span className="font-data text-[8.5px] text-[var(--cv-grey)]">{item.dept}</span>
                      {isActive && <ChevronRight size={12} className="text-[var(--cv-gold)]" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="border-t border-[var(--cv-line)] px-4 py-2.5">
            <p className="text-[9px] leading-relaxed text-[var(--cv-grey)]">
              &ldquo;Power must be measurable. Public money must be traceable. Development must be verifiable. No claim is greater than its evidence.&rdquo;
            </p>
          </div>
        </div>
      </aside>
      {navOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setNavOpen(false)} aria-hidden />}

      {/* ---------- MAIN COLUMN ---------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOPBAR */}
        <header className="sticky top-0 z-20 border-b border-[var(--cv-line)] bg-[var(--cv-bg)]/92 backdrop-blur">
          <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
            <button className="lg:hidden rounded-[6px] border border-[var(--cv-line)] p-1.5" onClick={() => setNavOpen(true)} aria-label="Open navigation">
              <Menu size={16} className="text-[var(--cv-ink-soft)]" />
            </button>

            {/* global search */}
            <div className="relative min-w-0 flex-1 max-w-[520px]">
              <div className="flex items-center gap-2 rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2.5 py-1.5">
                <Search size={14} className="shrink-0 text-[var(--cv-grey)]" />
                <input
                  ref={searchRef}
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  placeholder="Search settlements, figures, districts, projects…"
                  className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--cv-ink)] placeholder:text-[var(--cv-grey)] focus:outline-none"
                  aria-label="Global intelligence search"
                />
                <kbd className="hidden shrink-0 rounded border border-[var(--cv-line)] px-1 font-data text-[9px] text-[var(--cv-grey)] sm:block">⌘K</kbd>
              </div>
              {searchOpen && searchQ.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-[380px] overflow-y-auto scroll-slim rounded-[8px] border border-[var(--cv-line-strong)] bg-[var(--cv-surface)] shadow-[var(--cv-shadow)]">
                  {searchHits.length === 0 ? (
                    <div className="px-3 py-2.5 text-[11.5px] text-[var(--cv-ink-soft)]">No records match &ldquo;{searchQ}&rdquo; in the verified registers.</div>
                  ) : (
                    searchHits.map((h, i) => (
                      <button key={`${h.type}-${h.id}-${i}`} onClick={() => goModuleFromHit(h)} className="flex w-full items-start gap-2 border-b border-[var(--cv-line)] px-3 py-2 text-left last:border-0 hover:bg-[var(--cv-surface-2)]">
                        <span className="mt-[2px] shrink-0 rounded-[3px] bg-[var(--cv-navy-2)] px-1.5 py-[1px] font-data text-[8.5px] uppercase tracking-wider text-[var(--cv-gold)]">{h.type}</span>
                        <span className="min-w-0">
                          <span className="block truncate text-[12px] font-semibold text-[var(--cv-ink)]">{h.title}</span>
                          <span className="block truncate text-[10.5px] text-[var(--cv-ink-soft)]">{h.context}</span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* region selector */}
            <div className="hidden items-center gap-1 rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface)] p-[3px] md:flex" role="group" aria-label="Geographic filter">
              {(["ALL", "KP", "GB", "AJK"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRegionFilter(r)}
                  className={`rounded-[5px] px-2 py-[3px] font-data text-[10px] font-semibold ${regionFilter === r ? "bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"}`}
                >{r === "ALL" ? "All" : r}</button>
              ))}
            </div>

            {/* year selector */}
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(Number(e.target.value))}
              aria-label="Historical year selector"
              className="hidden rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-[6px] font-data text-[11px] text-[var(--cv-ink)] sm:block"
            >
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>

            {/* freshness */}
            <div className="hidden items-center gap-1.5 rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-2 py-[5px] xl:flex" title={freshness?.generatedAt ? `Audit generated ${freshness.generatedAt}` : "Audit API unavailable"}>
              <span className={`h-[6px] w-[6px] rounded-full ${freshness ? "bg-[var(--cv-verified)]" : "bg-[var(--cv-pending)]"}`} />
              <span className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">{freshness ? `${freshness.settlements ?? "?"} settlements · live` : "freshness pending"}</span>
            </div>

            {/* theme toggle — CSS-driven icons, hydration-safe */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-[7px] border border-[var(--cv-line)] bg-[var(--cv-surface)] p-[6px]"
              aria-label="Toggle colour theme"
              title="Toggle light / dark theme"
            >
              <Sun size={14} className="hidden text-[var(--cv-gold)] dark:block" />
              <Moon size={14} className="text-[var(--cv-blue)] dark:hidden" />
            </button>
          </div>
        </header>

        {/* MODULE HEADER */}
        <div className="border-b border-[var(--cv-line)] bg-[var(--cv-bg-navy)] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1 className="text-[18px] font-extrabold tracking-tight text-[var(--cv-ink)]">{title.title}</h1>
              <p className="mt-0.5 text-[11.5px] text-[var(--cv-ink-soft)]">{title.sub}</p>
            </div>
            <MonoTag>
              <RefreshCw size={9} className="mr-1 inline" />
              data as of 18 Dec 2026 · PKT {clock ? clock.split(", ")[1] : ""}
            </MonoTag>
          </div>
        </div>

        {/* MODULE SURFACE */}
        <main className="min-w-0 flex-1 px-3 py-4 sm:px-6">{renderModule()}</main>

        {/* FOOTER — sticks to bottom on short pages, pushed naturally on long ones */}
        <footer className="mt-auto border-t border-[var(--cv-line)] bg-[var(--cv-bg-navy)] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--cv-grey)]">
            <span>CIVITAS · Northern Pakistan Intelligence Infrastructure · KP / GB / AJK</span>
            <span className="font-data">Evidence grades A·B·C·D·U — unknowns stay unknown</span>
            <a href="https://github.com/Muhammad-Whiz/CIVITAS" target="_blank" rel="noreferrer" className="text-[var(--cv-gold)] hover:underline">github/Muhammad-Whiz/CIVITAS</a>
          </div>
        </footer>
      </div>
    </div>
  );
}

/* ---------- wrappers that rebrand existing proven modules ---------- */

function IntelEyeWrapped() {
  const [tab, setTab] = useState<"eye" | "growth" | "plans" | "politics">("eye");
  const tabs = [
    { id: "eye", label: "Bull Eye" },
    { id: "politics", label: "Accountability" },
    { id: "growth", label: "Party Growth Planner" },
    { id: "plans", label: "Strategy Plays" },
  ] as const;
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Bull Eye sections">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`rounded-[6px] border px-3 py-1.5 text-[11.5px] font-semibold ${tab === t.id ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "eye" && <GodEyeTab />}
      {tab === "politics" && <PoliticsTab />}
      {tab === "growth" && <PartyGrowthTab />}
      {tab === "plans" && <PlansTab />}
    </div>
  );
}

function MapModuleWrapped() {
  const [mode, setMode] = useState<"flagship" | "classic">("flagship");
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex gap-1.5" role="tablist" aria-label="Map engine">
          <button role="tab" aria-selected={mode === "flagship"} onClick={() => setMode("flagship")}
            className={`rounded-[6px] border px-3 py-1.5 text-[11.5px] font-semibold ${mode === "flagship" ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"}`}>
            Flagship (MapLibre GL)
          </button>
          <button role="tab" aria-selected={mode === "classic"} onClick={() => setMode("classic")}
            className={`rounded-[6px] border px-3 py-1.5 text-[11.5px] font-semibold ${mode === "classic" ? "border-[var(--cv-gold)]/50 bg-[var(--cv-navy-2)] text-[var(--cv-gold)]" : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:text-[var(--cv-ink)]"}`}>
            Classic Layers (Leaflet)
          </button>
        </div>
        <p className="text-[11.5px] text-[var(--cv-ink-soft)]">
          {mode === "flagship"
            ? "Six-area command surface — geography tree, tenure timeline, drill-down tehsils, MNA/MPA register and spatial analysis."
            : "Unified geographic intelligence surface — political, census, infrastructure and settlement layers over verified district boundaries."}
        </p>
      </div>
      {mode === "flagship" ? <IntelMapTab /> : <MapTab />}
    </div>
  );
}

function DevelopmentWrapped() {
  return (
    <div className="space-y-6">
      <InfraTab />
      <CitiesTab />
    </div>
  );
}

function ResearchWrapped() {
  return (
    <div className="space-y-6">
      <ResearchTab />
      <DocumentsTab />
    </div>
  );
}
