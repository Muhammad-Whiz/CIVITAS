"use client";

/**
 * CIVITAS — DEPARTMENT 10 · Public Sentiment Intelligence
 * Published surveys only, with methodology fields on record. Social-media
 * engagement is never converted into a popularity percentage.
 */
import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  GradeChip,
  StatusChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
} from "@/components/civitas/ui/primitives";

type SurveyFinding = { question: string; value: string };

type Survey = {
  id: string;
  org: string;
  title: string;
  date: string;
  sampleSize: number | null;
  marginError: string | null;
  coverage: string;
  sectors?: string[];
  source: string;
  grade: string;
  findings: SurveyFinding[];
  unknowns?: string;
  note?: string;
};

type SentimentData = {
  meta: { title: string; retrieved: string; honesty: string; rules: string[] };
  surveys: Survey[];
  coverageScores: { note: string; kp: string; gb: string; ajk: string };
};

const NAVY_BODY = "text-[color:rgba(226,232,240,0.78)]";

function SurveyCard({ s, retrieved }: { s: Survey; retrieved: string }) {
  return (
    <Panel className="flex flex-col p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <MonoTag>{s.org}</MonoTag>
          <h3 className="mt-0.5 text-[13.5px] font-bold leading-snug text-[var(--cv-ink)]">{s.title}</h3>
        </div>
        <GradeChip grade={s.grade} title={`Evidence grade ${s.grade}`} />
      </div>

      <dl className="mt-3 space-y-1.5 text-[12px]">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <dt className="w-[92px] shrink-0 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
            fieldwork
          </dt>
          <dd className="font-data text-[var(--cv-ink)]">{s.date}</dd>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <dt className="w-[92px] shrink-0 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
            margin of error
          </dt>
          <dd className="font-data text-[var(--cv-ink)]">
            {s.marginError ?? <UnknownChip label="margin unknown" />}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <dt className="w-[92px] shrink-0 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
            sample size
          </dt>
          <dd className="font-data text-[var(--cv-ink)]">
            {s.sampleSize === null ? <UnknownChip label="sample size unknown" /> : s.sampleSize.toLocaleString("en-US")}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <dt className="w-[92px] shrink-0 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
            coverage
          </dt>
          <dd className="text-[var(--cv-ink-soft)]">{s.coverage}</dd>
        </div>
      </dl>

      {s.sectors && s.sectors.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {s.sectors.map((sec) => (
            <span
              key={sec}
              className="rounded-full border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/50 px-2 py-[2px] font-data text-[9.5px] uppercase tracking-[0.12em] text-[var(--cv-ink-soft)]"
            >
              {sec}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex-1">
        <MonoTag>findings</MonoTag>
        {s.findings.length === 0 ? (
          <div className="mt-2">
            <HonestEmpty
              what="Findings pending extraction — the survey's existence, methodology and sector list are verified; numeric results are deliberately left null until extracted."
              why={s.unknowns}
            />
          </div>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {s.findings.map((f) => (
              <li key={f.question} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-2.5 py-2">
                <p className="text-[11.5px] font-medium leading-snug text-[var(--cv-ink)]">{f.question}</p>
                <p className="mt-0.5 font-data text-[12px] font-bold text-[var(--cv-gold)]">{f.value}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {s.note && <p className="mt-3 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{s.note}</p>}
      <SourceNote>
        {s.source} · retrieved {retrieved}
      </SourceNote>
    </Panel>
  );
}

export default function SentimentModule() {
  const [data, setData] = useState<SentimentData | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetchJson<SentimentData>("/data/sentiment.json")
      .then(setData)
      .catch(() => setErr(true));
  }, []);

  if (err)
    return (
      <HonestEmpty what="Sentiment register unavailable — /data/sentiment.json could not be loaded this cycle." />
    );
  if (!data) return <Loading what="sentiment registers" />;

  const cov = data.coverageScores;

  return (
    <div className="space-y-5">
      {/* hero strip */}
      <Panel navy className="px-4 py-4 sm:px-5">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-[2px] w-5 rounded bg-[var(--cv-gold)]" />
          <span className="font-data text-[9.5px] uppercase tracking-[0.18em] text-[var(--cv-gold-bright)]">
            DEPARTMENT 10
          </span>
          <span className="ml-auto font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]/70">
            retrieved {data.meta.retrieved}
          </span>
        </div>
        <h1 className="text-[17px] font-bold leading-tight tracking-tight text-[var(--cv-gold-bright)]">
          Public Sentiment Intelligence
        </h1>
        <p className={`mt-1.5 max-w-3xl text-[12px] leading-relaxed ${NAVY_BODY}`}>{data.meta.honesty}</p>
      </Panel>

      {/* (a) methodology rules */}
      <section>
        <SectionTitle kicker="methodology" title="Rules every sentiment claim must pass" />
        <Panel navy className="p-4 sm:p-5">
          <ol className="space-y-2.5">
            {data.meta.rules.map((r, i) => (
              <li key={r} className="flex items-start gap-3">
                <span className="mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border border-[var(--cv-gold)]/40 font-data text-[9.5px] font-semibold text-[var(--cv-gold-bright)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className={`text-[12.5px] leading-relaxed ${NAVY_BODY}`}>{r}</p>
              </li>
            ))}
          </ol>
          <div className="gold-rule my-3" />
          <p className={`text-[11px] leading-snug ${NAVY_BODY}`}>
            Survey-based political approval is distinguished from election results. Aggregate community experience only.
          </p>
        </Panel>
      </section>

      {/* (b) survey cards */}
      <section>
        <SectionTitle
          kicker="survey register"
          title="Published surveys with methodology on record"
          right={<MonoTag>{`${data.surveys.length} surveys identified`}</MonoTag>}
        />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {data.surveys.map((s) => (
            <SurveyCard key={s.id} s={s} retrieved={data.meta.retrieved} />
          ))}
        </div>
      </section>

      {/* (c) coverage scores */}
      <section>
        <SectionTitle kicker="coverage ledger" title="Regional sentiment coverage — this cycle" />
        <Panel className="p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <MonoTag>KP</MonoTag>
                <StatusChip tone="gold">identified</StatusChip>
              </div>
              <p className="text-[12px] leading-snug text-[var(--cv-ink-soft)]">{cov.kp}</p>
            </div>
            <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <MonoTag>GB</MonoTag>
                <UnknownChip label="none identified" />
              </div>
              <p className="text-[12px] leading-snug text-[var(--cv-unknown)]">{cov.gb}</p>
            </div>
            <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <MonoTag>AJK</MonoTag>
                <UnknownChip label="none identified" />
              </div>
              <p className="text-[12px] leading-snug text-[var(--cv-unknown)]">{cov.ajk}</p>
            </div>
          </div>
          <p className="mt-3 border-t border-[var(--cv-line)] pt-2.5 text-[12px] leading-snug text-[var(--cv-ink-soft)]">
            {cov.note}
          </p>
        </Panel>
      </section>

      {/* (d) sources */}
      <Panel className="p-4">
        <MonoTag>evidence ledger</MonoTag>
        {data.surveys.map((s) => (
          <SourceNote key={s.id}>{`${s.org}: ${s.title} — ${s.source} [retrieved ${data.meta.retrieved}]`}</SourceNote>
        ))}
      </Panel>
    </div>
  );
}
