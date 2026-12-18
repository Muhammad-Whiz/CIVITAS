"use client";

/**
 * MODULE: Overview — Northern Pakistan situation room landing (spec section 15).
 * Seven sections: overview, developments, gaps, indicators, changes, research alerts, freshness.
 */
import { useEffect, useState } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import { Panel, SectionTitle, Stat, StatusChip, UnknownChip, SourceNote, HonestEmpty, Loading, MonoTag, MiniBar } from "../ui/primitives";
import type { ModuleId } from "../CivitasApp";

type AuditPayload = {
  generatedAt: string;
  coverage: {
    regions: number; districtsMapped: number; districtsTotal: number; settlements: number;
    citiesWithPublishedPopulation: number; electionsDossiers: number; budgetRows: number;
    timelineEvents: number; infraAssets: number; tasksTotal: number; divine: Record<string, number>;
  };
  findings: { level: string; title: string; detail: string }[];
};

type TimelineRow = { date?: string; title?: string; district?: string; region?: string; kind?: string };

export default function OverviewModule({ onNavigate }: { onNavigate: (m: ModuleId) => void; yearFilter: number; regionFilter: string }) {
  const [audit, setAudit] = useState<AuditPayload | null>(null);
  const [timeline, setTimeline] = useState<TimelineRow[] | null>(null);
  const [missing, setMissing] = useState<{ ID?: string; "Missing item"?: string; "Why it matters"?: string; Priority?: string }[] | null>(null);

  useEffect(() => {
    fetchJson<AuditPayload>("/api/civitas/audit").then(setAudit).catch(() => setAudit(null));
    fetchJson<TimelineRow[]>("/data/timeline.json").then(setTimeline).catch(() => setTimeline(null));
    fetchJson<{ ID?: string; "Missing item"?: string; "Why it matters"?: string; Priority?: string }[]>("/data/missing_data_register.json").then(setMissing).catch(() => setMissing(null));
  }, []);

  if (!audit) return <Loading what="platform audit" />;

  const c = audit.coverage;
  const criticalMissing = (missing ?? []).filter((m) => m.Priority === "Critical");

  return (
    <div className="space-y-6">
      {/* 1 — Northern Pakistan overview */}
      <Panel navy className="overflow-hidden">
        <div className="grid-texture border-b border-[var(--cv-line)] px-5 py-4">
          <MonoTag>command overview · data as of 18 dec 2026</MonoTag>
          <h2 className="mt-1.5 text-[22px] font-extrabold tracking-tight text-[var(--cv-ink)]">
            Three administrations. Sixty districts. One evidence standard.
          </h2>
          <p className="mt-1 max-w-3xl text-[12.5px] leading-relaxed text-[var(--cv-ink-soft)]">
            CIVITAS connects political power, public money, service delivery and demographics across Khyber Pakhtunkhwa,
            Gilgit-Baltistan and Azad Jammu &amp; Kashmir — every claim traceable to a source, every unknown declared.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="Administrations" value={c.regions} tone="gold" />
          <Stat label="Districts mapped" value={`${c.districtsMapped}/${c.districtsTotal}`} tone="verified" />
          <Stat label="Settlements" value={c.settlements} />
          <Stat label="Election dossiers" value={c.electionsDossiers} tone="blue" />
          <Stat label="Research events" value={c.divine.researchEvents} sub={`${c.divine.researchHighConfidence} high-confidence`} />
          <Stat label="Public-record figures" value={c.divine.figures} tone="gold" />
        </div>
      </Panel>

      {/* quick department access */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {([
          ["intel-eye", "Intel Eye"], ["government", "Government"], ["finance", "Finance"],
          ["health", "Health"], ["education", "Education"], ["population", "Population"],
        ] as [ModuleId, string][]).map(([id, label]) => (
          <button key={id} onClick={() => onNavigate(id)}
            className="group flex items-center justify-between rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface)] px-3 py-2 text-left transition-colors hover:border-[var(--cv-gold)]/40">
            <span className="text-[12px] font-semibold text-[var(--cv-ink)]">{label}</span>
            <span className="font-data text-[9px] text-[var(--cv-grey)] transition-colors group-hover:text-[var(--cv-gold)]">open →</span>
          </button>
        ))}
      </div>

      {/* 2 — important developments */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="p-4">
            <SectionTitle kicker="developments" title="Verified regional timeline" right={<span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{timeline?.length ?? 0} events</span>} />
            {!timeline ? <Loading what="timeline" /> : (
              <ul className="space-y-2.5">
                {timeline.slice(-6).reverse().map((t, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-[3px] shrink-0 rounded-[3px] bg-[var(--cv-navy-2)] px-1.5 py-[2px] font-data text-[9.5px] font-semibold text-[var(--cv-gold)]">{t.date ?? "—"}</span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{t.title}</span>
                      <span className="block text-[10.5px] text-[var(--cv-ink-soft)]">{t.district ?? ""}{t.region ? ` · ${t.region}` : ""}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <SourceNote>platform timeline.json — every event carries a source and retrieval date</SourceNote>
          </div>
        </Panel>

        {/* 5 — political & administrative changes */}
        <Panel>
          <div className="p-4">
            <SectionTitle kicker="political state" title="Current administrative reality" />
            <div className="space-y-2.5">
              <div className="rounded-[8px] border border-[var(--cv-hazard)]/30 bg-[var(--cv-hazard)]/5 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold text-[var(--cv-ink)]">KP — Governor's Rule</span>
                  <StatusChip tone="hazard">since 11 Oct 2026</StatusChip>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--cv-ink-soft)]">
                  CM Sohail Afridi removed; Governor Faisal Karim Kundi is constitutional administrator. Extension to 11 Feb 2027; one further extension possible to 11 Apr 2027. PTI retains 93/115 general seats.
                </p>
              </div>
              <div className="rounded-[8px] border border-[var(--cv-line)] px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold text-[var(--cv-ink)]">Gilgit-Baltistan</span>
                  <StatusChip tone="verified">PPP 15/33</StatusChip>
                </div>
                <p className="mt-1 text-[11px] text-[var(--cv-ink-soft)]">4th Assembly sworn Jul 2026; CM Amjad Hussain (PPP). Next poll ~2031.</p>
              </div>
              <div className="rounded-[8px] border border-[var(--cv-line)] px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold text-[var(--cv-ink)]">Azad Jammu &amp; Kashmir</span>
                  <StatusChip tone="verified">PML(N) 31/53</StatusChip>
                </div>
                <p className="mt-1 text-[11px] text-[var(--cv-ink-soft)]">13th Assembly sworn Aug 2026 after Jul–Aug election; PTI boycotted. PPP removed the previous executive by no-confidence (17 Nov 2025).</p>
              </div>
            </div>
            <SourceNote>ECP aggregates via platform elections.json; Governor's Rule notifications; Pakistan Today 17 Nov 2025</SourceNote>
          </div>
        </Panel>
      </div>

      {/* 3 — gaps + 4 — indicators */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="p-4">
            <SectionTitle kicker="service-delivery gaps" title="What the evidence already flags" />
            <div className="space-y-2.5">
              <GapRow tone="hazard" title="KP unemployment 9.6%" detail="Highest in Pakistan (LFS 2024-25); national 7.1%, Punjab 7.3%." />
              <GapRow tone="hazard" title="Female literacy 37% vs male 73%" detail="KP 2023 census figures — the province's central human-capital gap." />
              <GapRow tone="pending" title="Hospital beds 0.54 per 1,000" detail="KP sanctioned beds 2020 (ADB) — capacity growth vs population growth unverified." />
              <GapRow tone="blue" title="Security concentration" detail="PIPS 2024: 521 attacks nationally, 852 deaths; CRSS: KP carried ~71% — concentrated in southern districts." />
              <GapRow tone="pending" title="Election forensics pending" detail="Per-constituency turnout and Form-45 verification not yet ingested for any assembly." />
            </div>
            <SourceNote>PBS LFS 2024-25 via The Nation 26 Nov 2025; GPE education document; ADB health program; PIPS/CRSS 2024</SourceNote>
          </div>
        </Panel>

        <Panel>
          <div className="p-4">
            <SectionTitle kicker="coverage engine" title="Data freshness & department coverage" right={<button onClick={() => onNavigate("audit")} className="font-data text-[10px] text-[var(--cv-gold)] hover:underline">full audit →</button>} />
            <div className="space-y-3">
              <MiniCoverage label="Geographic master registry" pct={(c.districtsMapped / c.districtsTotal) * 100} note={`${c.districtsMapped} of ${c.districtsTotal} district polygons`} />
              <MiniCoverage label="Settlement register" pct={100} note={`${c.settlements} records · ${c.citiesWithPublishedPopulation} with published population · rest honestly unknown`} />
              <MiniCoverage label="Political research (1998–2026)" pct={(c.divine.researchHighConfidence / Math.max(1, c.divine.researchEvents)) * 100} note={`${c.divine.researchHighConfidence}/${c.divine.researchEvents} events high-confidence`} />
              <MiniCoverage label="District dossiers" pct={(c.divine.dossiers / 60) * 100} note={`${c.divine.dossiers} of 60 districts dossiered · ${c.divine.strategyPlays} strategy plays`} />
              <MiniCoverage label="Budget intelligence" pct={null} note="allocations recorded; release/expenditure series not yet ingested" />
              <MiniCoverage label="Constituency-level forensics" pct={0} note="boundaries + Form-45 pending ECP ingestion" />
            </div>
            <p className="mt-3 font-data text-[9.5px] text-[var(--cv-grey)]">
              audit generated {audit.generatedAt.slice(0, 10)} · {c.tasksTotal} research tasks registered ({fmtNum(c.tasksTotal)} plan items — execution tracked separately)
            </p>
          </div>
        </Panel>
      </div>

      {/* 6 — research alerts */}
      <Panel>
        <div className="p-4">
          <SectionTitle kicker="research alerts" title="Critical missing data — declared, never guessed" right={<button onClick={() => onNavigate("research")} className="font-data text-[10px] text-[var(--cv-gold)] hover:underline">missing-data register →</button>} />
          {criticalMissing.length === 0 ? <HonestEmpty what="Missing-data register unavailable." /> : (
            <ul className="space-y-2">
              {criticalMissing.slice(0, 5).map((m, i) => (
                <li key={m.ID ?? i} className="flex flex-wrap items-start gap-2 rounded-[8px] border border-dashed border-[var(--cv-pending)]/35 bg-[var(--cv-pending)]/5 px-3 py-2">
                  <StatusChip tone="pending">{m.Priority ?? "critical"}</StatusChip>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold text-[var(--cv-ink)]">{m["Missing item"]}</span>
                    <span className="block text-[10.5px] text-[var(--cv-ink-soft)]">{m["Why it matters"]}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>
    </div>
  );
}

function GapRow({ tone, title, detail }: { tone: "hazard" | "pending" | "blue"; title: string; detail: string }) {
  const dot = tone === "hazard" ? "bg-[var(--cv-hazard)]" : tone === "pending" ? "bg-[var(--cv-pending)]" : "bg-[var(--cv-blue)]";
  return (
    <div className="flex gap-2.5">
      <span className={`mt-[6px] h-[7px] w-[7px] shrink-0 rounded-full ${dot}`} />
      <span>
        <span className="block text-[12.5px] font-semibold text-[var(--cv-ink)]">{title}</span>
        <span className="block text-[11px] text-[var(--cv-ink-soft)]">{detail}</span>
      </span>
    </div>
  );
}

function MiniCoverage({ label, pct, note }: { label: string; pct: number | null; note: string }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-[12px] font-semibold text-[var(--cv-ink)]">{label}</span>
        <span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{pct === null ? "pending" : `${Math.round(pct)}%`}</span>
      </div>
      <MiniBar value={pct ?? 0} max={100} tone={pct === null ? "blue" : pct >= 70 ? "verified" : pct >= 30 ? "gold" : "hazard"} />
      <div className="mt-1 text-[9.5px] text-[var(--cv-ink-soft)]">{note}</div>
    </div>
  );
}
