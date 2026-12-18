"use client";

/**
 * CIVITAS — DEPARTMENT 08 · Law, Police & Public Safety Intelligence
 * Civilian-protection framing only. Recorded-crime table stays un-transcribed
 * until the HRCP table is parsed — no figures are ever reconstructed here.
 */
import { useEffect, useState } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  Stat,
  GradeChip,
  StatusChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
} from "@/components/civitas/ui/primitives";

type LawSafetyData = {
  meta: { title: string; retrieved: string; honesty: string; sources: string[] };
  kp: {
    policeStrength: { value: number; grade: string; source: string; note: string };
    crimeTable2024: { status: string; source: string; note: string };
    structure: string[];
  };
  securityContext: {
    aggregate2024: {
      nationalAttacks: number;
      nationalDeaths: number;
      kpShareOfViolenceDeaths: string;
      grade: string;
      note: string;
    };
    rule: string;
  };
  courts: { status: string; unknowns: string[] };
  roadSafety: { status: string; unknowns: string[] };
};

const NAVY_BODY = "text-[color:rgba(226,232,240,0.78)]";

export default function LawSafetyModule() {
  const [data, setData] = useState<LawSafetyData | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetchJson<LawSafetyData>("/data/law_safety.json")
      .then(setData)
      .catch(() => setErr(true));
  }, []);

  if (err)
    return (
      <HonestEmpty what="Law & safety register unavailable — /data/law_safety.json could not be loaded this cycle." />
    );
  if (!data) return <Loading what="law & safety registers" />;

  const kp = data.kp;
  const sec = data.securityContext.aggregate2024;

  return (
    <div className="space-y-5">
      {/* hero strip */}
      <Panel navy className="px-4 py-4 sm:px-5">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" />
          <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold-bright)]">
            DEPARTMENT 08
          </span>
          <span className="ml-auto font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]/70">
            retrieved {data.meta.retrieved}
          </span>
        </div>
        <h1 className="text-[17px] font-bold leading-tight tracking-tight text-[var(--cv-gold-bright)]">
          Law, Police &amp; Public Safety Intelligence
        </h1>
        <p className={`mt-1.5 max-w-3xl text-[12px] leading-relaxed ${NAVY_BODY}`}>{data.meta.honesty}</p>
      </Panel>

      {/* (a) KP police strength */}
      <section>
        <SectionTitle
          kicker="police establishment"
          title="KP Police strength on record"
          right={<GradeChip grade={kp.policeStrength.grade} title="UK Home Office country note" />}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="KP police strength (approx.)"
            value={`~${fmtNum(kp.policeStrength.value)}`}
            unit="personnel"
            tone="gold"
            sub={`${kp.policeStrength.source}. ${kp.policeStrength.note}`}
          />
          <Panel className="p-3 sm:col-span-2 lg:col-span-3">
            <MonoTag>KP policing structure (components on record)</MonoTag>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {kp.structure.map((s) => (
                <div
                  key={s}
                  className="flex items-center gap-2 rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2.5 py-1.5 text-[12px] text-[var(--cv-ink-soft)]"
                >
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--cv-gold)]" />
                  {s}
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </section>

      {/* (b) security context 2024 */}
      <section>
        <SectionTitle
          kicker="security context 2024"
          title="Aggregate militant-violence indicators — national totals, KP share"
          right={<GradeChip grade={sec.grade} title="PIPS / CRSS annual assessments" />}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Militant attacks — Pakistan 2024" value={fmtNum(sec.nationalAttacks)} tone="hazard" sub="PIPS annual security assessment (+23% YoY)" />
          <Stat label="Violence deaths — Pakistan 2024" value={fmtNum(sec.nationalDeaths)} tone="hazard" sub="PIPS annual security assessment" />
          <Stat label="Violence-deaths share carried by KP" value={sec.kpShareOfViolenceDeaths} tone="hazard" sub="CRSS 2024" />
          <Panel navy className="flex flex-col justify-center p-3">
            <MonoTag>framing</MonoTag>
            <p className={`mt-1.5 text-[11.5px] leading-snug ${NAVY_BODY}`}>
              Civilian-protection framing only — no tactical police vulnerabilities, no private suspect profiles, no
              individual targeting.
            </p>
          </Panel>
        </div>
        <Panel className="mt-2.5 p-3">
          <p className="text-[12px] leading-snug text-[var(--cv-ink-soft)]">
            <span className="font-semibold text-[var(--cv-ink)]">Geographic concentration:</span> {sec.note}
          </p>
          <p className="mt-1.5 text-[12px] leading-snug text-[var(--cv-ink-soft)]">
            <span className="font-semibold text-[var(--cv-ink)]">Cross-year caution:</span> {data.securityContext.rule}
          </p>
        </Panel>
      </section>

      {/* (c) HRCP crime table — identified, not extracted */}
      <section>
        <SectionTitle
          kicker="recorded crime 2024"
          title="HRCP crime statistics table — identified, transcription pending"
          right={<StatusChip tone="unknown">{kp.crimeTable2024.status}</StatusChip>}
        />
        <HonestEmpty
          what="The HRCP 'State of Human Rights in 2024' KP crime table exists (murder, robbery, kidnapping and other registered cases, with female/male/trans/minor victim splits) but its cells have not yet been transcribed. No crime figures are shown or reconstructed here."
          why={`${kp.crimeTable2024.source}. ${kp.crimeTable2024.note}`}
          how="Extract the HRCP table cell-by-cell against the printed original, then publish with the source page reference and a grade-A evidence chip."
        />
      </section>

      {/* (d) interpretive caution */}
      <section>
        <SectionTitle kicker="interpretive caution" title="Recorded crime increase is not actual crime increase" />
        <Panel navy className="p-4 sm:p-5">
          <p className={`text-[13px] font-semibold leading-snug ${NAVY_BODY}`}>
            An increase in recorded crime is not automatically an increase in actual crime — reporting and registration
            changes move the numbers.
          </p>
          <div className="gold-rule my-3" />
          <p className={`text-[12.5px] leading-relaxed ${NAVY_BODY}`}>{data.meta.honesty}</p>
        </Panel>
      </section>

      {/* (e) courts / road safety — honest empties */}
      <section>
        <SectionTitle kicker="adjacent registers" title="Courts &amp; road safety — pending ingestion" />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <MonoTag>courts &amp; judiciary</MonoTag>
              <StatusChip tone="unknown">{data.courts.status}</StatusChip>
            </div>
            <HonestEmpty
              what="Court-system intelligence is not yet loaded: no district caseloads, disposal rates or judicial-delay figures are available."
              why={`Register status: ${data.courts.status}.`}
              how={data.courts.unknowns.join("; ")}
            />
          </Panel>
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <MonoTag>road safety</MonoTag>
              <StatusChip tone="unknown">{data.roadSafety.status}</StatusChip>
            </div>
            <HonestEmpty
              what="Road-safety intelligence is not yet loaded: accident counts by corridor are unknown."
              why={`Register status: ${data.roadSafety.status}.`}
              how={data.roadSafety.unknowns.join("; ")}
            />
          </Panel>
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
