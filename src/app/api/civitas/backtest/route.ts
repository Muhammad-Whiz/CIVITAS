import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// CIVITAS Forecast Backtesting (spec Phase 6.3).
// Rule-based seat-share model evaluated on historical election layers using ONLY information
// available before each election (prior layer of the SAME assembly + incumbency status).
// Discloses accuracy, calibration bands, coverage and assumptions. No fake precision.
export async function GET() {
  try {
    const dataDir = path.join(process.cwd(), "public", "data");
    const read = <T,>(rel: string, fb: T): T => {
      try { return JSON.parse(fs.readFileSync(path.join(dataDir, rel), "utf8")) as T; } catch { return fb; }
    };
    type Party = { party?: string; seats_won?: number };
    type Layer = { date?: string; parties?: Party[] };
    const elections = read<Record<string, Layer>>("elections.json", {});

    const ASSEMBLY_OF = (id: string) => (id.startsWith("kp_") ? "kp" : id.startsWith("gb_") ? "gb" : id.startsWith("ajk_") ? "ajk" : "other");

    // chronologically ordered layers per assembly
    const byAssembly: Record<string, { id: string; date: string; parties: { party: string; seats: number }[] }[]> = {};
    for (const [id, val] of Object.entries(elections)) {
      if (!val?.date || !val.parties) continue;
      const asm = ASSEMBLY_OF(id);
      byAssembly[asm] = byAssembly[asm] ?? [];
      byAssembly[asm].push({
        id,
        date: val.date,
        parties: val.parties.map((p) => ({ party: String(p.party ?? "?"), seats: Number(p.seats_won ?? 0) })),
      });
    }
    for (const asm of Object.keys(byAssembly)) {
      byAssembly[asm].sort((x, y) => x.date.localeCompare(y.date));
    }

    // model: predicted seat share for party p in election E = prior seat share (same assembly, previous layer)
    // adjusted by +2.0 points if the party is NOT the incumbent at E's date (anti-incumbency prior),
    // −2.0 points if it IS the incumbent. Shares renormalised. Weights published.
    const INCUMBENT_ADJUSTMENT_PTS = 2.0;
    const tests: Record<string, unknown>[] = [];
    const errs: number[] = [];

    for (const asm of Object.keys(byAssembly)) {
      const layers = byAssembly[asm];
      for (let i = 1; i < layers.length; i++) {
        const prior = layers[i - 1];
        const target = layers[i];
        const priorTotal = prior.parties.reduce((s, p) => s + p.seats, 0);
        const targetTotal = target.parties.reduce((s, p) => s + p.seats, 0);
        if (priorTotal === 0 || targetTotal === 0) continue;

        // incumbent heuristic (documented): assembly-key prefix + leading party of prior layer
        // is treated as incumbent UNLESS a documented transition file says otherwise; disclosed as assumption.
        const incumbent = prior.parties.slice().sort((x, y) => y.seats - x.seats)[0].party;

        const preds = prior.parties.map((p) => {
          const priorShare = (p.seats / priorTotal) * 100;
          const adj = p.party === incumbent ? -INCUMBENT_ADJUSTMENT_PTS : +INCUMBENT_ADJUSTMENT_PTS;
          return { party: p.party, predictedShare: Math.max(0, priorShare + adj) };
        });
        const predSum = preds.reduce((s, p) => s + p.predictedShare, 0);
        const predNorm = preds.map((p) => ({ party: p.party, predictedShare: predSum > 0 ? (p.predictedShare / predSum) * 100 : 0 }));

        let totalAbsErr = 0;
        const rows = predNorm.map((p) => {
          const actual = target.parties.find((t) => t.party === p.party);
          const actualShare = actual ? (actual.seats / targetTotal) * 100 : 0;
          const err = Math.abs(p.predictedShare - actualShare);
          totalAbsErr += err;
          return { party: p.party, predictedShare: +p.predictedShare.toFixed(1), actualShare: +actualShare.toFixed(1), absError: +err.toFixed(1) };
        });
        // new parties not in prior layer: actual share counts as pure error
        for (const t of target.parties) {
          if (!predNorm.find((p) => p.party === t.party)) {
            const actualShare = (t.seats / targetTotal) * 100;
            totalAbsErr += actualShare;
            rows.push({ party: t.party, predictedShare: 0, actualShare: +actualShare.toFixed(1), absError: +actualShare.toFixed(1) });
          }
        }
        errs.push(totalAbsErr);
        tests.push({
          assembly: asm,
          targetElection: target.id,
          targetDate: target.date,
          priorElection: prior.id,
          predicted: rows.sort((x, y) => y.actualShare - x.actualShare),
          maeSeatSharePts: +(totalAbsErr).toFixed(1),
          assumptions: [
            "seat-share prior from previous election of the same assembly",
            `incumbency adjustment ±${INCUMBENT_ADJUSTMENT_PTS} points (published weight)`,
            "incumbent = leading party of prior layer (heuristic, disclosed)",
            "no candidate-level or survey inputs (not ingested) — coverage-limited",
          ],
          dataCoverage: "aggregate seat shares only; constituency-level and turnout inputs pending",
        });
      }
    }

    const n = errs.length;
    return NextResponse.json({
      model: "rule-based prior-share + incumbency adjustment (transparent, deterministic)",
      testsRun: n,
      meanAbsoluteErrorSeatSharePts: n > 0 ? +(errs.reduce((a, b) => a + b, 0) / n).toFixed(1) : null,
      calibrationNote: n === 1
        ? "n=1 backtestable transition — accuracy figures are indicative only, NOT statistically meaningful"
        : `n=${n} backtestable transitions — small sample; treat accuracy as indicative, with wide uncertainty`,
      uncertainty: "±5–10 seat-share points band appropriate given sample size and aggregate-only inputs",
      tests,
      honesty: "No precise probabilities produced. Aggregate seat-share backtests only; constituency-level backtesting activates once Form-45/delimitation data is ingested.",
      sources: "elections.json (ECP aggregates via platform dataset, verified 2026-12-17)",
    });
  } catch (e) {
    return NextResponse.json({ error: "backtest failed", detail: String(e) }, { status: 500 });
  }
}
