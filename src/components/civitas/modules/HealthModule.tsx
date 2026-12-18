"use client";

/**
 * CIVITAS — DEPARTMENT 05 · Health Intelligence
 * Facilities, capacity, access. Every number renders exactly as published in
 * /data/health.json; unknown capacity values stay unknown (null → UnknownChip).
 */
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  Stat,
  GradeChip,
  StatusChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
} from "@/components/civitas/ui/primitives";

type VerifiedFacility = {
  name: string;
  district: string;
  type: string;
  ownership: string;
  beds: number | null;
  grade: string;
};

type HealthData = {
  meta: { title: string; retrieved: string; honesty: string; sources: string[] };
  kp: {
    bedsPer1000: { value: number; year: number; grade: string; source: string; note: string };
    healthPolicy: { title: string; grade: string; source: string };
    facilityHierarchy: string[];
    verifiedFacilities: VerifiedFacility[];
    unknowns: string[];
  };
  gb: { sources: string[]; facilityHierarchy: string[]; unknowns: string[] };
  ajk: { sources: string[]; facilityHierarchy: string[]; unknowns: string[] };
  accessAnalysis: { method: string; status: string; knownRisk: string };
  rootCauseHypotheses: { problem: string; hypotheses: string[]; status: string }[];
};

const NAVY_BODY = "text-[color:rgba(226,232,240,0.78)]";

function HierarchyChips({ items }: { items: string[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {items.map((f) => (
        <span
          key={f}
          className="rounded-full border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2 py-[2px] text-[10.5px] text-[var(--cv-ink-soft)]"
        >
          {f}
        </span>
      ))}
    </div>
  );
}

function RegionPanel({
  region,
  sources,
  hierarchy,
  unknowns,
}: {
  region: "GB" | "AJK";
  sources: string[];
  hierarchy: string[];
  unknowns: string[];
}) {
  return (
    <Panel className="p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <MonoTag>{region} health system</MonoTag>
        <UnknownChip label="capacity unknown" />
      </div>
      <p className="text-[12px] leading-snug text-[var(--cv-ink-soft)]">
        Facility tiers on record — capacity figures not published in this cycle:
      </p>
      <HierarchyChips items={hierarchy} />
      <div className="mt-3">
        <HonestEmpty
          what={`Verified ${region} health capacity is unavailable. Registered unknowns: ${unknowns.join("; ")}.`}
          why={sources.join(" · ")}
        />
      </div>
    </Panel>
  );
}

export default function HealthModule() {
  const [data, setData] = useState<HealthData | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetchJson<HealthData>("/data/health.json")
      .then(setData)
      .catch(() => setErr(true));
  }, []);

  if (err)
    return (
      <HonestEmpty what="Health register unavailable — /data/health.json could not be loaded this cycle." />
    );
  if (!data) return <Loading what="health registers" />;

  const kp = data.kp;
  const beds = kp.bedsPer1000;

  return (
    <div className="space-y-5">
      {/* hero strip */}
      <Panel navy className="px-4 py-4 sm:px-5">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" />
          <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold-bright)]">
            DEPARTMENT 05
          </span>
          <span className="ml-auto font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]/70">
            retrieved {data.meta.retrieved}
          </span>
        </div>
        <h1 className="text-[17px] font-bold leading-tight tracking-tight text-[var(--cv-gold-bright)]">
          Health Intelligence
        </h1>
        <p className={`mt-1.5 max-w-3xl text-[12px] leading-relaxed ${NAVY_BODY}`}>{data.meta.honesty}</p>
      </Panel>

      {/* (a) KP bed density + facility hierarchy */}
      <section>
        <SectionTitle
          kicker="KP capacity baseline"
          title="Sanctioned bed density — the province's capacity floor"
          right={<GradeChip grade={beds.grade} title={`Evidence grade ${beds.grade} — ADB/KP Dept of Health`} />}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="KP beds per 1,000 population"
            value={beds.value}
            unit="beds/1000"
            tone="gold"
            sub={
              <>
                <span className="font-data">{beds.year}</span> · {beds.source}. {beds.note}
              </>
            }
          />
          <Panel className="px-3 py-2.5">
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="font-data text-[9px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">
                Governing policy
              </span>
              <GradeChip grade={kp.healthPolicy.grade} />
            </div>
            <p className="text-[13px] font-semibold leading-snug text-[var(--cv-ink)]">{kp.healthPolicy.title}</p>
            <p className="mt-1.5 font-data text-[10px] text-[var(--cv-ink-soft)]">{kp.healthPolicy.source}</p>
          </Panel>
          <Panel className="p-3 sm:col-span-2">
            <MonoTag>KP facility hierarchy (tiers on record)</MonoTag>
            <HierarchyChips items={kp.facilityHierarchy} />
          </Panel>
        </div>
      </section>

      {/* (b) verified facilities table */}
      <section>
        <SectionTitle
          kicker="verified facilities register"
          title="Teaching hospitals on record"
          right={<MonoTag>{`${kp.verifiedFacilities.length} facilities · bed counts not published`}</MonoTag>}
        />
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto scroll-slim">
            <table className="w-full min-w-[560px] text-[12px]">
              <thead>
                <tr className="border-b border-[var(--cv-line)] text-left">
                  {["Facility", "District", "Type", "Ownership", "Beds", "Grade"].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2 font-data text-[9.5px] font-medium uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {kp.verifiedFacilities.map((f) => (
                  <tr key={f.name} className="border-b border-[var(--cv-line)] last:border-b-0">
                    <td className="px-3 py-2 font-medium text-[var(--cv-ink)]">{f.name}</td>
                    <td className="px-3 py-2 text-[var(--cv-ink-soft)]">{f.district}</td>
                    <td className="px-3 py-2 font-data text-[10.5px] uppercase tracking-wide text-[var(--cv-ink-soft)]">
                      {f.type}
                    </td>
                    <td className="px-3 py-2 font-data text-[10.5px] text-[var(--cv-ink-soft)]">{f.ownership}</td>
                    <td className="px-3 py-2">{f.beds === null ? <UnknownChip label="beds unknown" /> : f.beds}</td>
                    <td className="px-3 py-2">
                      <GradeChip grade={f.grade} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <MonoTag>registered unknowns</MonoTag>
          {kp.unknowns.map((u) => (
            <UnknownChip key={u} label={u} />
          ))}
        </div>
      </section>

      {/* (c) access analysis */}
      <section>
        <SectionTitle
          kicker="access analysis"
          title="Why straight-line distance is not evidence of access"
          right={<StatusChip tone="pending">{data.accessAnalysis.status}</StatusChip>}
        />
        <Panel navy className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start gap-x-2 gap-y-1">
            <MonoTag>method</MonoTag>
            <p className={`text-[12.5px] leading-relaxed ${NAVY_BODY}`}>{data.accessAnalysis.method}</p>
          </div>
          <div className="gold-rule my-3" />
          <div className="flex flex-wrap items-start gap-x-2 gap-y-1">
            <MonoTag>known risk</MonoTag>
            <p className={`text-[12.5px] leading-relaxed ${NAVY_BODY}`}>{data.accessAnalysis.knownRisk}</p>
          </div>
          <p className={`mt-3 text-[10.5px] leading-snug ${NAVY_BODY}`}>
            Platform rule: a facility appearing on a map is not evidence that a patient can reach it in an emergency.
            Travel-time figures will only publish after road-network ingestion completes.
          </p>
        </Panel>
      </section>

      {/* (d) root-cause hypotheses */}
      <section>
        <SectionTitle kicker="root-cause workstream" title="Hypotheses for low effective access" />
        <div className="space-y-2.5">
          {data.rootCauseHypotheses.map((rc) => (
            <Panel key={rc.problem} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12.5px] font-semibold text-[var(--cv-ink)]">{rc.problem}</p>
                <StatusChip tone="pending">hypothesis</StatusChip>
              </div>
              <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                {rc.hypotheses.map((h) => (
                  <li
                    key={h}
                    className="flex items-center gap-2 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2.5 py-1.5 text-[12px] text-[var(--cv-ink-soft)]"
                  >
                    <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--cv-gold)]" />
                    {h}
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-unknown)]">
                status: {rc.status}
              </p>
            </Panel>
          ))}
        </div>
      </section>

      {/* (e) GB / AJK panels */}
      <section>
        <SectionTitle kicker="regional coverage" title="Gilgit-Baltistan &amp; Azad Jammu Kashmir" />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <RegionPanel region="GB" sources={data.gb.sources} hierarchy={data.gb.facilityHierarchy} unknowns={data.gb.unknowns} />
          <RegionPanel region="AJK" sources={data.ajk.sources} hierarchy={data.ajk.facilityHierarchy} unknowns={data.ajk.unknowns} />
        </div>
      </section>

      {/* (f) sources */}
      <Panel className="p-4">
        <MonoTag>evidence ledger</MonoTag>
        {data.meta.sources.map((s) => (
          <SourceNote key={s}>{s}</SourceNote>
        ))}
      </Panel>
    </div>
  );
}
