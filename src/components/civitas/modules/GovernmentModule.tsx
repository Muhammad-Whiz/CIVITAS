"use client";

/**
 * CIVITAS MODULE 8-b / FILE 1 — Government & Governance Intelligence
 * Vertical administration timeline (federal / kp / gb / ajk), enacted-vs-proposed
 * policy tracking, and the officeholder ≠ personal-credit accountability rule.
 * All content sourced from /data/government.json — nothing invented.
 */
import { useEffect, useState, type ReactNode } from "react";
import { fetchJson } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  StatusChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
} from "@/components/civitas/ui/primitives";

type Administration = {
  id: string;
  scope: string;
  executive: string;
  from: string;
  until: string | null;
  status: string;
  confidence: string;
  note?: string;
};

type PolicyRecord = {
  id: string;
  level: string;
  instrument: string;
  status: string;
  date: string;
  confidence: string;
  source: string;
};

type GovernmentData = {
  meta: {
    title: string;
    coverage: string;
    retrieved: string;
    honesty: string;
    sources: string[];
  };
  administrations: Administration[];
  policyTracking: { note: string; records: PolicyRecord[] };
};

const SCOPE_ORDER: string[] = ["federal", "kp", "gb", "ajk"];

const SCOPE_LABEL: Record<string, string> = {
  federal: "Federal Government",
  kp: "Khyber Pakhtunkhwa",
  gb: "Gilgit-Baltistan",
  ajk: "Azad Jammu & Kashmir",
};

/** active=verified tone, caretaker=blue, governor-rule=hazard, completed=muted */
const STATUS_TONE: Record<string, "verified" | "blue" | "hazard" | "unknown"> = {
  active: "verified",
  caretaker: "blue",
  "governor-rule": "hazard",
  completed: "unknown",
};

const STATUS_LABEL: Record<string, string> = {
  active: "active",
  caretaker: "caretaker",
  "governor-rule": "governor rule",
  completed: "completed",
};

const STATUS_DOT: Record<string, string> = {
  active: "var(--cv-verified)",
  caretaker: "var(--cv-blue)",
  "governor-rule": "var(--cv-hazard)",
  completed: "var(--cv-line-strong)",
};

/** Split "Name (Party/tail)" into bold name + soft tail; whole string bold if no parens. */
function splitExecutive(exec: string): { name: string; tail: string | null } {
  const idx = exec.indexOf(" (");
  if (idx === -1 || !exec.endsWith(")")) return { name: exec, tail: null };
  return { name: exec.slice(0, idx), tail: exec.slice(idx + 2, exec.length - 1) };
}

function Sub({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

function TimelineEntry({ a, isLast }: { a: Administration; isLast: boolean }) {
  const tone = STATUS_TONE[a.status] ?? "unknown";
  const dot = STATUS_DOT[a.status] ?? "var(--cv-unknown)";
  const { name, tail } = splitExecutive(a.executive);
  return (
    <li className="relative flex gap-3 pb-4 last:pb-0">
      {/* marker dot + vertical connector */}
      <div className="relative flex w-[10px] shrink-0 justify-center">
        <span
          className="absolute top-[6px] z-[1] h-[9px] w-[9px] rounded-full border border-[var(--cv-surface)]"
          style={{ background: dot }}
          aria-hidden
        />
        {!isLast && <span className="absolute bottom-0 top-[17px] w-px bg-[var(--cv-line)]" aria-hidden />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {/* tenure: from → until (font-data); open-ended renders "present" */}
          <span className="font-data text-[10.5px] text-[var(--cv-ink-soft)]">
            {a.from} <span className="text-[var(--cv-line-strong)]">→</span>{" "}
            {a.until ? <span>{a.until}</span> : <span className="font-semibold text-[var(--cv-gold)]">present</span>}
          </span>
          <StatusChip tone={tone}>{STATUS_LABEL[a.status] ?? a.status}</StatusChip>
          <StatusChip tone={a.confidence === "high" ? "verified" : "pending"}>conf: {a.confidence}</StatusChip>
        </div>
        <div className="mt-1 text-[12.5px] leading-snug">
          <span className="font-semibold text-[var(--cv-ink)]">{name}</span>
          {tail && <span className="text-[var(--cv-ink-soft)]"> ({tail})</span>}
        </div>
        {a.note && <p className="mt-1 text-[11px] leading-snug text-[var(--cv-ink-soft)]">{a.note}</p>}
      </div>
    </li>
  );
}

export default function GovernmentModule() {
  const [data, setData] = useState<GovernmentData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchJson<GovernmentData>("/data/government.json")
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="government.json could not be loaded — the administration timeline is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!data) return <Loading what="government intelligence" />;

  const records = data.policyTracking?.records ?? [];

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="DEPARTMENT 03"
        title="Government & Governance Intelligence"
        right={<MonoTag>coverage: {data.meta.coverage} · retrieved {data.meta.retrieved}</MonoTag>}
      />

      {/* (a) vertical timeline of administrations grouped by scope */}
      <Panel className="p-4 sm:p-5">
        <Sub>ADMINISTRATIVE TIMELINE — EXECUTIVE AUTHORITY BY SCOPE</Sub>
        {SCOPE_ORDER.map((scope) => {
          const items = data.administrations
            .filter((a) => a.scope === scope)
            .sort((x, y) => x.from.localeCompare(y.from));
          if (items.length === 0) return null;
          return (
            <div key={scope} className="mb-5 last:mb-0">
              <div className="mb-2.5 font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-ink-soft)]">
                {SCOPE_LABEL[scope] ?? scope}
              </div>
              <ul>
                {items.map((a, i) => (
                  <TimelineEntry key={a.id} a={a} isLast={i === items.length - 1} />
                ))}
              </ul>
            </div>
          );
        })}
      </Panel>

      {/* (b) policy tracking — enacted vs proposed */}
      <Panel className="p-4 sm:p-5">
        <Sub>POLICY TRACKING — ENACTED VS PROPOSED</Sub>
        <p className="mb-3 text-[11px] leading-snug text-[var(--cv-ink-soft)]">{data.policyTracking?.note ?? ""}</p>
        {records.length === 0 ? (
          <HonestEmpty what="No confirmed policy records on file." why="only institutional events are recorded" />
        ) : (
          <ul className="space-y-2">
            {records.map((r) => (
              <li
                key={r.id}
                className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 px-3 py-2.5"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <StatusChip tone={r.status === "enacted" ? "verified" : "gold"}>{r.status}</StatusChip>
                  <span className="text-[12px] font-semibold text-[var(--cv-ink)]">{r.instrument}</span>
                  <span className="font-data text-[10px] text-[var(--cv-ink-soft)]">{r.date}</span>
                  <MonoTag>{r.level}</MonoTag>
                </div>
                <p className="mt-1 text-[10px] leading-snug text-[var(--cv-ink-soft)]">source: {r.source}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* (c) accountability distinction callout */}
      <Panel className="border-l-[3px] border-l-[var(--cv-gold)] p-4 sm:p-5">
        <MonoTag>accountability distinction</MonoTag>
        <p className="mt-1.5 text-[13px] font-semibold text-[var(--cv-ink)]">
          Officeholder ≠ personal credit for projects
        </p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{data.meta.honesty}</p>
      </Panel>

      {/* (d) source note */}
      <SourceNote>{data.meta.sources.join(" · ")}</SourceNote>
      <div className="pb-1">
        <UnknownChip label="unverified tenures stay hypothesis, never fact" />
      </div>
    </div>
  );
}
