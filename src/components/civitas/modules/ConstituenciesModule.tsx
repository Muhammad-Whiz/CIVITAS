"use client";

/**
 * CIVITAS MODULE 8-b / FILE 3 — Constituency Intelligence
 * Assembly structure cards, verified 2024 KP district sweeps, missing
 * registry (boundaries / voter rolls / turnout) and the constituencies ≠
 * districts rule. All content sourced from /data/constituencies.json.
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

type Assembly = {
  id: string;
  name: string;
  totalSeats: number;
  generalSeats: number | null;
  reservedNote?: string;
  validFrom?: string;
  status: string;
  confidence: string;
};

type Sweep = {
  district: string;
  seats: number;
  winner: string;
  note?: string;
};

type ConstituencyData = {
  meta: { title: string; retrieved: string; honesty: string; sources: string[] };
  assemblies: Assembly[];
  verified2024KPDistrictSweeps: Sweep[];
  missing: { field: string; status: string; reason: string }[];
};

/** Obtainment phrasing derived verbatim from the reason's named source. */
const TO_OBTAIN: { match: RegExp; text: string }[] = [
  { match: /boundary polygons/i, text: "ingest ECP delimitation GIS records" },
  { match: /voter rolls/i, text: "ingest the ECP voter-roll publication" },
  { match: /turnout/i, text: "obtain Form-45 / Form-D aggregates from the ECP" },
];

function toObtain(reason: string): string {
  const hit = TO_OBTAIN.find((t) => t.match.test(reason));
  return hit ? hit.text : reason;
}

function Sub({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

export default function ConstituenciesModule() {
  const [data, setData] = useState<ConstituencyData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchJson<ConstituencyData>("/data/constituencies.json")
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="constituencies.json could not be loaded — constituency intelligence is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!data) return <Loading what="constituency intelligence" />;

  const assemblies = data.assemblies ?? [];
  const sweeps = data.verified2024KPDistrictSweeps ?? [];
  const missing = data.missing ?? [];

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="MODULE 02"
        title="Constituency Intelligence"
        right={<MonoTag>retrieved {data.meta.retrieved}</MonoTag>}
      />

      {/* (a) assembly structure cards */}
      <Panel className="p-4 sm:p-5">
        <Sub>ASSEMBLY STRUCTURES — RECORDED ONLY WHERE VERIFIED</Sub>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assemblies.map((a) => (
            <div key={a.id} className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{a.name}</h3>
                <StatusChip tone={a.confidence === "high" ? "verified" : "pending"}>conf: {a.confidence}</StatusChip>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/60 px-3 py-2">
                  <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    total seats
                  </div>
                  <div className="font-data text-[20px] font-bold leading-tight text-[var(--cv-ink)]">{a.totalSeats}</div>
                </div>
                <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface)]/60 px-3 py-2">
                  <div className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    general seats
                  </div>
                  {a.generalSeats === null || a.generalSeats === undefined ? (
                    <div className="mt-1.5">
                      <UnknownChip label="unknown" />
                    </div>
                  ) : (
                    <div className="font-data text-[20px] font-bold leading-tight text-[var(--cv-ink)]">
                      {a.generalSeats}
                    </div>
                  )}
                </div>
              </div>
              {a.reservedNote && (
                <p className="mt-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{a.reservedNote}</p>
              )}
              {a.validFrom && (
                <div className="mt-1 font-data text-[9.5px] text-[var(--cv-ink-soft)]">valid from {a.validFrom}</div>
              )}
              <p className="mt-2 border-t border-[var(--cv-line)] pt-2 text-[11px] leading-snug text-[var(--cv-ink)]">
                {a.status}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      {/* (b) verified 2024 KP district sweeps */}
      <Panel className="p-4 sm:p-5">
        <Sub>VERIFIED 2024 KP DISTRICT SWEEPS ({sweeps.length} districts on file)</Sub>
        <div className="overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
          <table className="w-full min-w-[560px] text-[12px]">
            <thead>
              <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                  district
                </th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                  seats
                </th>
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                  winner
                </th>
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                  note
                </th>
              </tr>
            </thead>
            <tbody>
              {sweeps.map((s) => (
                <tr key={s.district} className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
                  <td className="px-3 py-1.5 font-medium text-[var(--cv-ink)]">{s.district}</td>
                  <td className="px-3 py-1.5 text-right font-data text-[11px] text-[var(--cv-ink)]">{s.seats}</td>
                  <td className="px-3 py-1.5 text-[var(--cv-ink)]">{s.winner}</td>
                  <td className="px-3 py-1.5 text-[10.5px] text-[var(--cv-ink-soft)]">
                    {s.note ?? <span className="text-[var(--cv-unknown)]">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* (c) missing registry */}
      <Panel className="p-4 sm:p-5">
        <Sub>MISSING REGISTRY — NOT FABRICATED ({missing.length})</Sub>
        <div className="space-y-2">
          {missing.map((m) => (
            <HonestEmpty key={m.field} what={m.field} why={m.reason} how={toObtain(m.reason)} />
          ))}
        </div>
      </Panel>

      {/* (d) rule callout */}
      <Panel className="border-l-[3px] border-l-[var(--cv-gold)] p-4 sm:p-5">
        <MonoTag>electoral-geography rule</MonoTag>
        <p className="mt-1.5 text-[13px] font-semibold text-[var(--cv-ink)]">Constituencies ≠ districts</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--cv-ink-soft)]">{data.meta.honesty}</p>
      </Panel>

      {/* (e) source note */}
      <SourceNote>{data.meta.sources.join(" · ")}</SourceNote>
    </div>
  );
}
