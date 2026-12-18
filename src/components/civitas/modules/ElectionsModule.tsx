"use client";

/**
 * CIVITAS MODULE 8-b / FILE 4 — Elections & Forecast Engine
 * Election selector + verified results tables from /data/elections.json,
 * and the next-government forecast model from /data/forecast.json rendered
 * generically. Unknown fields render UnknownChip — no invented percentages.
 */
import { useEffect, useState, type ReactNode } from "react";
import { fetchJson, fmtNum } from "@/lib/civitas";
import {
  Panel,
  SectionTitle,
  Stat,
  StatusChip,
  UnknownChip,
  SourceNote,
  HonestEmpty,
  Loading,
  MonoTag,
  MiniBar,
} from "@/components/civitas/ui/primitives";

type PartyResult = {
  party: string;
  seats_won: number;
  votes?: number;
  vote_pct?: number;
  cm?: boolean;
  note?: string;
  general?: number;
  women?: number;
  technocrat?: number;
};

type Election = {
  date?: string;
  assembly?: string;
  contested_seats?: number;
  total_seats?: number;
  majority_needed?: number;
  registered_voters?: number;
  turnout_pct?: number;
  registered_turnout_note?: string;
  parties?: PartyResult[];
  source?: string;
  confidence?: string;
  status_dec2026?: string;
  postponed?: string;
  key_change?: string;
  caretaker_period?: string;
};

type ForecastEntry = Record<string, unknown> & { party?: string };

type ForecastRegion = { label?: string; forecast?: ForecastEntry[] };

type ForecastFile = {
  meta?: {
    updated?: string;
    methodology?: string;
    disclaimer?: string;
    confidence?: string;
    basis?: string;
  };
  regions?: Record<string, ForecastRegion>;
};

/* ---- task 9-b: forecast backtesting types (lazy panel) ---- */
type BacktestRow = {
  party?: string;
  predictedShare?: number;
  actualShare?: number;
  absError?: number;
};

type BacktestTest = {
  assembly?: string;
  targetElection?: string;
  targetDate?: string;
  priorElection?: string;
  predicted?: BacktestRow[];
  maeSeatSharePts?: number | null;
  assumptions?: string[];
  dataCoverage?: string;
};

type BacktestFile = {
  model?: string;
  testsRun?: number | null;
  meanAbsoluteErrorSeatSharePts?: number | null;
  calibrationNote?: string;
  uncertainty?: string;
  tests?: BacktestTest[];
  honesty?: string;
  sources?: string;
  error?: string;
};

function Sub({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="h-[2px] w-4 rounded bg-[var(--cv-gold)]" />
      <span className="font-data text-[9.5px] uppercase tracking-[0.16em] text-[var(--cv-gold)]">{children}</span>
    </div>
  );
}

function SelectorChip({
  label,
  selected,
  onClick,
  title,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      title={title}
      className={`rounded-full border px-3 py-1 font-data text-[10px] uppercase tracking-[0.14em] transition-colors ${
        selected
          ? "border-[var(--cv-gold)] bg-[var(--cv-gold)]/12 text-[var(--cv-gold-ink)]"
          : "border-[var(--cv-line)] text-[var(--cv-ink-soft)] hover:border-[var(--cv-line-strong)]"
      }`}
    >
      {label}
    </button>
  );
}

/** generic probability extraction: any numeric key matching /prob/i (0..1 scale) */
function probPctOf(entry: ForecastEntry): number | null {
  const pair = Object.entries(entry).find(([k, v]) => /prob/i.test(k) && typeof v === "number");
  return pair ? Math.round((pair[1] as number) * 100) : null;
}

function ForecastCard({ entry, maxPct }: { entry: ForecastEntry; maxPct: number }) {
  const party = typeof entry.party === "string" ? entry.party : "unknown";
  const drivers = Array.isArray(entry.drivers)
    ? entry.drivers.filter((d): d is string => typeof d === "string")
    : [];
  const basis = typeof entry.basis === "string" ? entry.basis : null;
  const extras = Object.entries(entry).filter(
    ([k]) => k !== "party" && k !== "drivers" && k !== "basis" && !/prob/i.test(k)
  );
  const pct = probPctOf(entry);

  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold leading-snug text-[var(--cv-ink)]">{party}</span>
        {pct !== null ? (
          <span className="flex items-center gap-2">
            <span className="font-data text-[14px] font-bold text-[var(--cv-gold-ink)]">{pct}%</span>
            <span className="w-[90px]">
              <MiniBar value={pct} max={maxPct} tone="gold" />
            </span>
          </span>
        ) : (
          <UnknownChip label="probability unknown" />
        )}
      </div>
      {extras.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
          {extras.map(([k, v]) => (
            <span key={k} className="font-data text-[9.5px] text-[var(--cv-ink-soft)]">
              {k}: {String(v)}
            </span>
          ))}
        </div>
      )}
      {drivers.length > 0 && (
        <ul className="mt-2 space-y-1">
          {drivers.map((d, i) => (
            <li key={i} className="flex gap-1.5 text-[11px] leading-snug text-[var(--cv-ink-soft)]">
              <span className="mt-[6px] h-[3px] w-[3px] shrink-0 rounded-full bg-[var(--cv-gold)]" aria-hidden />
              <span>{d}</span>
            </li>
          ))}
        </ul>
      )}
      {basis && (
        <p className="mt-2 border-t border-[var(--cv-line)] pt-1.5 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
          basis: {basis}
        </p>
      )}
    </div>
  );
}

/* ---- task 9-b: per-transition backtest card ---- */
function BacktestCard({ test }: { test: BacktestTest }) {
  const rows = test.predicted ?? [];
  const maxActual = Math.max(1, ...rows.map((r) => r.actualShare ?? 0));
  return (
    <div className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-surface-2)]/40 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-[12.5px] font-bold leading-snug text-[var(--cv-ink)]">
          {test.targetElection ?? "target election unknown"}
          {test.targetDate ? (
            <span className="ml-2 font-data text-[10px] font-normal text-[var(--cv-ink-soft)]">{test.targetDate}</span>
          ) : null}
        </h4>
        <span className="flex flex-wrap items-center gap-2">
          <MonoTag>prior: {test.priorElection ?? "unknown"}</MonoTag>
          <span className="font-data text-[11px] font-bold text-[var(--cv-gold-ink)]">
            MAE {test.maeSeatSharePts == null ? "—" : `${test.maeSeatSharePts} pts`}
          </span>
        </span>
      </div>
      {(test.assumptions?.length ?? 0) > 0 && (
        <ul className="mt-2 space-y-1">
          {(test.assumptions ?? []).map((a, i) => (
            <li key={i} className="flex gap-1.5 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
              <span className="mt-[5px] h-[3px] w-[3px] shrink-0 rounded-full bg-[var(--cv-gold)]" aria-hidden />
              <span>{a}</span>
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 ? (
        <div className="mt-2.5 overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
          <table className="w-full min-w-[460px] text-[12px]">
            <thead>
              <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
                <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">party</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">predicted share</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">actual share</th>
                <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">abs error</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.party ?? "party"}-${i}`} className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
                  <td className="px-3 py-2 font-medium text-[var(--cv-ink)]">{r.party ?? <UnknownChip label="unknown" />}</td>
                  <td className="px-3 py-2 text-right font-data text-[11px] text-[var(--cv-ink)]">
                    {r.predictedShare == null ? <UnknownChip label="unknown" /> : `${r.predictedShare}%`}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="w-[70px]">
                        <MiniBar value={r.actualShare ?? 0} max={maxActual} tone="blue" />
                      </span>
                      <span className="font-data text-[11px] text-[var(--cv-ink)]">
                        {r.actualShare == null ? <UnknownChip label="unknown" /> : `${r.actualShare}%`}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-data text-[11px] text-[var(--cv-ink-soft)]">
                    {r.absError == null ? "—" : r.absError}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-2.5">
          <HonestEmpty what="No predicted rows recorded for this transition." why="prior or target seat totals were zero" />
        </div>
      )}
      {test.dataCoverage && (
        <p className="mt-2 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">coverage: {test.dataCoverage}</p>
      )}
    </div>
  );
}

export default function ElectionsModule() {
  const [electionsFile, setElectionsFile] = useState<Record<string, unknown> | null>(null);
  const [forecast, setForecast] = useState<ForecastFile | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [regionTab, setRegionTab] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [e, f] = await Promise.all([
          fetchJson<Record<string, unknown>>("/data/elections.json"),
          fetchJson<ForecastFile>("/data/forecast.json"),
        ]);
        if (cancelled) return;
        setElectionsFile(e);
        setForecast(f);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---- task 9-b: lazy backtest view — fetched only when toggled visible ---- */
  const [btOpen, setBtOpen] = useState(false);
  const [btData, setBtData] = useState<BacktestFile | null>(null);
  const [btLoading, setBtLoading] = useState(false);
  const [btError, setBtError] = useState(false);

  useEffect(() => {
    if (!btOpen || btData || btLoading) return;
    let cancelled = false;
    const t = setTimeout(() => {
      setBtLoading(true);
      fetchJson<BacktestFile>("/api/civitas/backtest")
      .then((d) => {
        if (!cancelled) setBtData(d);
      })
      .catch(() => {
        if (!cancelled) setBtError(true);
      })
        .finally(() => {
          if (!cancelled) setBtLoading(false);
        });
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [btOpen, btData, btLoading]);

  if (failed) {
    return (
      <Panel className="p-4">
        <HonestEmpty
          what="elections.json / forecast.json could not be loaded — the elections engine is unavailable."
          why="network or dataset failure"
          how="retry on the next 57-minute CIVITAS cycle"
        />
      </Panel>
    );
  }

  if (!electionsFile || !forecast) return <Loading what="elections & forecast engine" />;

  const eMeta = (electionsFile.meta ?? {}) as { retrieved?: string; retrieval_method?: string; note?: string };
  const ids = Object.keys(electionsFile).filter((k) => k !== "meta");
  const activeId = sel && ids.includes(sel) ? sel : ids[0];
  const active = activeId ? (electionsFile[activeId] as Election | undefined) : undefined;
  const parties = [...(active?.parties ?? [])].sort((a, b) => (b.seats_won ?? 0) - (a.seats_won ?? 0));
  const maxSeats = Math.max(1, ...parties.map((p) => p.seats_won ?? 0));

  const regionKeys = forecast.regions ? Object.keys(forecast.regions) : [];
  const activeRegionKey = regionTab && regionKeys.includes(regionTab) ? regionTab : regionKeys[0];
  const region = forecast.regions && activeRegionKey ? forecast.regions[activeRegionKey] : undefined;
  const entries = region?.forecast ?? [];
  const maxPct = Math.max(1, ...entries.map((e) => probPctOf(e) ?? 0));

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="MODULE 04-EXT"
        title="Elections & Forecast Engine"
        right={<MonoTag>retrieved {eMeta.retrieved ?? "unknown"}</MonoTag>}
      />

      {/* (a) election selector */}
      <Panel className="p-4 sm:p-5">
        <Sub>ELECTION RECORDS — SELECT</Sub>
        <div className="flex flex-wrap gap-1.5">
          {ids.map((id) => (
            <SelectorChip
              key={id}
              label={id.replace(/_/g, " ")}
              selected={id === activeId}
              onClick={() => setSel(id)}
            />
          ))}
        </div>
        {eMeta.note && <p className="mt-3 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">{eMeta.note}</p>}
      </Panel>

      {/* (a) selected election — header + party results table */}
      {active ? (
        <Panel className="p-4 sm:p-5">
          <Sub>VERIFIED RESULTS — {(activeId ?? "").replace(/_/g, " ").toUpperCase()}</Sub>
          <h3 className="text-[15px] font-bold leading-snug text-[var(--cv-ink)]">
            {active.assembly ?? <UnknownChip label="assembly unknown" />}
          </h3>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            <Stat label="date" value={active.date ?? null} />
            <Stat
              label="turnout"
              value={active.turnout_pct === undefined ? null : `${active.turnout_pct}`}
              unit={active.turnout_pct === undefined ? undefined : "%"}
            />
            <Stat
              label="registered voters"
              value={active.registered_voters === undefined ? null : fmtNum(active.registered_voters)}
            />
            <Stat
              label="seats contested"
              value={
                active.contested_seats === undefined && active.total_seats === undefined
                  ? null
                  : active.contested_seats === undefined
                    ? `total ${active.total_seats}`
                    : `${active.contested_seats} of ${active.total_seats}`
              }
            />
            <Stat
              label="majority needed"
              value={active.majority_needed === undefined ? null : `${active.majority_needed}`}
              tone="gold"
            />
          </div>
          {active.registered_turnout_note && (
            <p className="mt-2 text-[10.5px] leading-snug text-[var(--cv-ink-soft)]">
              turnout record: {active.registered_turnout_note}
            </p>
          )}

          <div className="mt-4 overflow-x-auto scroll-slim rounded-[8px] border border-[var(--cv-line)]">
            <table className="w-full min-w-[620px] text-[12px]">
              <thead>
                <tr className="border-b border-[var(--cv-line)] bg-[var(--cv-surface-2)]/60 text-left">
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    party
                  </th>
                  <th className="px-3 py-2 font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    seats
                  </th>
                  <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    votes
                  </th>
                  <th className="px-3 py-2 text-right font-data text-[9.5px] uppercase tracking-[0.14em] text-[var(--cv-ink-soft)]">
                    vote share
                  </th>
                </tr>
              </thead>
              <tbody>
                {parties.map((p) => (
                  <tr key={p.party} className="border-b border-[var(--cv-line)] last:border-b-0 hover:bg-[var(--cv-surface-2)]/40">
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-[var(--cv-ink)]">{p.party}</span>
                        {p.cm && <StatusChip tone="gold">CM</StatusChip>}
                      </div>
                      {(p.general !== undefined || p.women !== undefined || p.technocrat !== undefined) && (
                        <div className="mt-0.5 font-data text-[9.5px] text-[var(--cv-ink-soft)]">
                          {[
                            p.general !== undefined ? `general ${p.general}` : null,
                            p.women !== undefined ? `women ${p.women}` : null,
                            p.technocrat !== undefined ? `technocrat ${p.technocrat}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      )}
                      {p.note && <div className="mt-0.5 text-[10px] leading-snug text-[var(--cv-ink-soft)]">{p.note}</div>}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="w-8 shrink-0 font-data text-[11.5px] font-bold text-[var(--cv-ink)]">
                          {p.seats_won}
                        </span>
                        <span className="w-[90px]">
                          <MiniBar value={p.seats_won} max={maxSeats} tone="gold" />
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right">
                      {p.votes === undefined ? (
                        <UnknownChip label="unknown" />
                      ) : (
                        <span className="font-data text-[11px] text-[var(--cv-ink)]">{fmtNum(p.votes)}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {p.vote_pct === undefined ? (
                        <UnknownChip label="unknown" />
                      ) : (
                        <span className="font-data text-[11px] text-[var(--cv-ink)]">{p.vote_pct}%</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {(active.status_dec2026 || active.postponed || active.key_change) && (
            <div className="mt-3 space-y-1.5">
              {active.status_dec2026 && (
                <p className="text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                  <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">status&nbsp;</span>
                  {active.status_dec2026}
                </p>
              )}
              {active.postponed && (
                <p className="text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                  <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">postponed&nbsp;</span>
                  {active.postponed}
                </p>
              )}
              {active.key_change && (
                <p className="text-[11px] leading-snug text-[var(--cv-ink-soft)]">
                  <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">key change&nbsp;</span>
                  {active.key_change}
                </p>
              )}
            </div>
          )}

          {active.source && (
            <p className="mt-3 border-t border-[var(--cv-line)] pt-2 font-data text-[9.5px] leading-snug text-[var(--cv-ink-soft)]">
              record source: {active.source}
              {active.confidence ? ` · confidence: ${active.confidence}` : ""}
            </p>
          )}
        </Panel>
      ) : (
        <HonestEmpty what="No election record selected." why="election ids missing from elections.json" />
      )}

      {/* (b) forecast panel per region */}
      <Panel className="p-4 sm:p-5">
        <Sub>NEXT-GOVERNMENT FORECAST — MODEL OUTPUT</Sub>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {regionKeys.map((k) => (
            <SelectorChip
              key={k}
              label={k.toUpperCase()}
              selected={k === activeRegionKey}
              onClick={() => setRegionTab(k)}
              title={forecast.regions?.[k]?.label}
            />
          ))}
        </div>

        {region ? (
          <>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[14px] font-bold text-[var(--cv-ink)]">{region.label ?? (activeRegionKey ?? "").toUpperCase()}</h3>
              <MonoTag>{entries.length} scenario entries · confidence: {forecast.meta?.confidence ?? "unknown"}</MonoTag>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {entries.map((e, i) => (
                <ForecastCard key={typeof e.party === "string" ? e.party : i} entry={e} maxPct={maxPct} />
              ))}
            </div>
          </>
        ) : (
          <HonestEmpty what="No forecast region available." why="forecast.json regions object empty" />
        )}

        <div className="mt-4 rounded-[8px] border border-[var(--cv-gold)]/40 bg-[var(--cv-gold)]/[0.06] px-3 py-2.5">
          <span className="font-data text-[10px] uppercase tracking-wider text-[var(--cv-gold-ink)]">disclaimer&nbsp;</span>
          <span className="text-[11.5px] text-[var(--cv-ink)]">
            {forecast.meta?.disclaimer ?? "Analytical model output. Not a prediction guarantee."}
          </span>
        </div>
        <div className="mt-3">
          <MonoTag>model weights & methodology</MonoTag>
          <p className="mt-1 font-data text-[10px] leading-relaxed text-[var(--cv-ink-soft)]">
            {forecast.meta?.methodology ?? "weights unknown — model text not on file"}
          </p>
        </div>
      </Panel>

      {/* (c) source note — ECP aggregates */}
      <SourceNote>
        ECP aggregates via Wikipedia retrieval — {eMeta.retrieval_method ?? "method unknown"} ({eMeta.retrieved ?? "date unknown"}).
        Forecast basis: {forecast.meta?.basis ?? "basis not on file"}.
      </SourceNote>

      {/* (d) task 9-b — forecast backtesting, lazy toggle (fetch only when visible) */}
      <Panel className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Sub>FORECAST BACKTESTING — MODEL vs VERIFIED RESULTS</Sub>
          <button
            type="button"
            onClick={() => setBtOpen((v) => !v)}
            aria-pressed={btOpen}
            className="rounded-full border border-[var(--cv-gold)]/50 bg-[var(--cv-gold)]/10 px-3 py-1 font-data text-[10px] uppercase tracking-[0.14em] text-[var(--cv-gold-ink)] transition-colors hover:border-[var(--cv-gold)]"
          >
            {btOpen ? "Hide backtest view" : "Run backtest view"}
          </button>
        </div>

        {!btOpen ? (
          <p className="mt-2 text-[11.5px] leading-snug text-[var(--cv-ink-soft)]">
            The backtest evaluates the rule-based seat-share model on historical election layers using only pre-election information.
            The fetch runs on demand — toggle to load the run.
          </p>
        ) : btLoading ? (
          <div className="mt-2">
            <Loading what="backtest run" />
          </div>
        ) : btError ? (
          <div className="mt-2">
            <HonestEmpty
              what="/api/civitas/backtest could not be reached — backtest unavailable this cycle."
              why="network or route failure"
              how="re-toggle the view on the next 57-minute CIVITAS cycle"
            />
          </div>
        ) : btData ? (
          <>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[14px] font-bold text-[var(--cv-ink)]">{btData.model ?? "model unnamed"}</h3>
              <MonoTag>{btData.testsRun ?? 0} transitions tested</MonoTag>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              <Stat label="tests run" value={btData.testsRun ?? null} tone="ink" />
              <Stat
                label="mean abs error — seat share"
                value={btData.meanAbsoluteErrorSeatSharePts ?? null}
                unit={btData.meanAbsoluteErrorSeatSharePts == null ? undefined : "pts"}
                tone={btData.meanAbsoluteErrorSeatSharePts != null && btData.meanAbsoluteErrorSeatSharePts > 20 ? "hazard" : "blue"}
              />
            </div>
            {btData.calibrationNote && (
              <p className="mt-2.5 text-[11.5px] leading-snug text-[var(--cv-ink-soft)]">{btData.calibrationNote}</p>
            )}
            {btData.uncertainty && (
              <p className="mt-1.5 text-[11.5px] leading-snug text-[var(--cv-ink)]">
                <span className="font-data uppercase tracking-wider text-[var(--cv-gold)]">uncertainty&nbsp;</span>
                {btData.uncertainty}
              </p>
            )}
            {(btData.tests?.length ?? 0) > 0 ? (
              <div className="mt-3 space-y-3">
                {(btData.tests ?? []).map((t, i) => (
                  <BacktestCard key={t.targetElection ?? `bt-${i}`} test={t} />
                ))}
              </div>
            ) : (
              <div className="mt-3">
                <HonestEmpty
                  what="No backtestable election transitions on file."
                  why="elections.json needs at least two chronological layers of the same assembly"
                />
              </div>
            )}
            {(btData.honesty || btData.sources) && (
              <SourceNote>
                {btData.honesty ?? "honesty statement not on file"} Sources: {btData.sources ?? "not on file"}.
              </SourceNote>
            )}
          </>
        ) : null}
      </Panel>
    </div>
  );
}
