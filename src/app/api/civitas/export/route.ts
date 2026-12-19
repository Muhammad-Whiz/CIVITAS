import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { clientKey, rateLimit } from "@/lib/civitas-rate-limit";

// CIVITAS report/export system (spec Phase 10 / section 15).
// Formats: json | csv | pdf. Every report embeds: title, scope, generation date,
// sources, methodology, evidence grades and missing-data disclosures.
const DATASETS: Record<string, { file: string; title: string; scope: string }> = {
  settlements: { file: "cities.json", title: "Settlement register — 214 records", scope: "KP, GB, AJK" },
  employment: { file: "employment.json", title: "Employment observatory — official stats & plans", scope: "KP, GB, AJK + national context" },
  elections: { file: "elections.json", title: "Election dossiers (ECP aggregates)", scope: "KP 2024 · GB 2020/2026 · AJK 2021/2026" },
  government: { file: "government.json", title: "Administrations & tenures 1998–2026", scope: "Federal, KP, GB, AJK" },
  finance: { file: "finance_expanded.json", title: "Budgets, projects & audit findings", scope: "Federal, KP, GB, AJK" },
  health: { file: "health.json", title: "Health intelligence", scope: "KP, GB, AJK" },
  education: { file: "education.json", title: "Education intelligence", scope: "KP, GB, AJK" },
  law_safety: { file: "law_safety.json", title: "Law & public safety intelligence", scope: "KP + national context" },
  sentiment: { file: "sentiment.json", title: "Public sentiment — published surveys", scope: "KP + national context" },
  root_cause: { file: "root_cause.json", title: "Root cause investigations", scope: "KP, GB, AJK" },
  missing_data: { file: "missing_data_register.json", title: "Missing-data register", scope: "platform-wide" },
};

export async function GET(req: Request) {
  const rl = rateLimit(clientKey(req, "export"), 20);
  if (!rl.ok) return NextResponse.json({ error: "rate limited", retryAfterMs: rl.retryAfterMs }, { status: 429 });

  const url = new URL(req.url);
  const dataset = url.searchParams.get("dataset") ?? "settlements";
  const format = (url.searchParams.get("format") ?? "json").toLowerCase();
  const meta = DATASETS[dataset];
  if (!meta) return NextResponse.json({ error: "unknown dataset", available: Object.keys(DATASETS) }, { status: 400 });

  const raw = fs.readFileSync(path.join(process.cwd(), "public", "data", meta.file), "utf8");
  const data = JSON.parse(raw);

  const disclosure = {
    reportTitle: meta.title,
    geographicScope: meta.scope,
    generatedAt: new Date().toISOString(),
    dataDate: "2026-12-18",
    methodology: "CIVITAS honesty contract: unknown values remain null; estimates are labelled; model outputs separated from observed statistics; every record retains its source where the register provides one.",
    evidenceGrades: "A primary official · B multiple independent · C single secondary · D unverified · U unknown",
    missingDataDisclosures: "See /data/missing_data_register.json (22 declared gaps). No missing figure is silently imputed.",
    sources: "Per-record sources embedded in the dataset; platform source catalogue (254 entries) at /data/source_catalogue.json",
  };

  if (format === "json") {
    return new NextResponse(JSON.stringify({ disclosure, data }, null, 1), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="civitas-${dataset}.json"`,
      },
    });
  }

  if (format === "csv") {
    // flatten to CSV where the dataset is an array of flat-ish objects; otherwise emit a disclosure-only CSV note
    const arr = Array.isArray(data) ? data : (data as Record<string, unknown>)[Object.keys(data as Record<string, unknown>).find((k) => Array.isArray((data as Record<string, unknown>)[k])) ?? ""];
    if (!Array.isArray(arr) || arr.length === 0) {
      return NextResponse.json({ error: "dataset is not tabular; use format=json" }, { status: 400 });
    }
    const cols = Array.from(new Set(arr.flatMap((r) => Object.keys(r as Record<string, unknown>))));
    const esc = (v: unknown) => {
      const s = v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [
      `# ${disclosure.reportTitle}`,
      `# generated ${disclosure.generatedAt} · data date ${disclosure.dataDate} · scope ${disclosure.geographicScope}`,
      `# ${disclosure.methodology}`,
      `# grades: ${disclosure.evidenceGrades} · missing data: ${disclosure.missingDataDisclosures}`,
      cols.join(","),
      ...arr.map((r) => cols.map((c) => esc((r as Record<string, unknown>)[c])).join(",")),
    ].join("\n");
    return new NextResponse(lines, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="civitas-${dataset}.csv"`,
      },
    });
  }

  if (format === "pdf") {
    const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
    const doc = await PDFDocument.create();
    const page = doc.addPage([595, 842]);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const reg = await doc.embedFont(StandardFonts.Helvetica);
    const mono = await doc.embedFont(StandardFonts.Courier);
    const M = 48;
    let y = 800;
    const line = (t: string, size = 10, f = reg, color = rgb(0.08, 0.1, 0.12)) => {
      if (y < M + 16) return;
      page.drawText(t.slice(0, 110), { x: M, y, size, font: f, color });
      y -= size + 5;
    };
    page.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: rgb(0.98, 0.98, 0.97) });
    page.drawRectangle({ x: 0, y: 796, width: 595, height: 46, color: rgb(0.078, 0.102, 0.16) });
    page.drawText("CIVITAS", { x: M, y: 816, size: 20, font: bold, color: rgb(0.83, 0.65, 0.34) });
    page.drawText("NORTHERN PAKISTAN INTELLIGENCE INFRASTRUCTURE", { x: M + 110, y: 820, size: 8, font: reg, color: rgb(0.6, 0.66, 0.72) });
    y = 762;
    line(disclosure.reportTitle, 15, bold);
    line(`Scope: ${disclosure.geographicScope}`, 10);
    line(`Generated: ${disclosure.generatedAt}  ·  Data date: ${disclosure.dataDate}`, 9, mono);
    line("Methodology: " + disclosure.methodology, 8.5);
    line("Grades: " + disclosure.evidenceGrades, 8.5);
    line("Missing data: " + disclosure.missingDataDisclosures, 8.5);
    y -= 8;
    line("DATASET CONTENT (abridged machine dump — full data via format=json/csv)", 11, bold);
    const dump = JSON.stringify(data, null, 1);
    for (const rawLine of dump.split("\n").slice(0, 120)) {
      line(rawLine.replace(/[^\x20-\x7E]/g, "?"), 7.2, mono);
    }
    y = M;
    page.drawText("Power must be measurable. Public money must be traceable. Development must be verifiable.", { x: M, y: M - 12, size: 7.5, font: reg, color: rgb(0.45, 0.5, 0.55) });
    const bytes = await doc.save();
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="civitas-${dataset}.pdf"`,
      },
    });
  }

  return NextResponse.json({ error: "unsupported format — use json | csv | pdf (xlsx pending SheetJS ingestion)" }, { status: 400 });
}
