import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// CIVITAS platform health / monitoring endpoint (spec Phase 10).
export async function GET() {
  const snapshotPath = path.join(process.cwd(), "public", "data", "relational_stats.json");
  const auditPath = path.join(process.cwd(), "public", "data", "cities.json");
  return NextResponse.json({
    status: "ok",
    service: "CIVITAS — Northern Pakistan Intelligence Infrastructure",
    time: new Date().toISOString(),
    dataDate: "2026-12-18",
    relationalLayer: fs.existsSync(snapshotPath) ? "seeded" : "not built",
    settlementRegister: fs.existsSync(auditPath) ? "present" : "missing",
    endpoints: {
      audit: "/api/civitas/audit",
      search: "/api/civitas/search",
      compare: "/api/civitas/compare (POST)",
      backtest: "/api/civitas/backtest",
      accessibility: "/api/civitas/accessibility",
      export: "/api/civitas/export?dataset=…&format=json|csv",
      dbstats: "/api/civitas/dbstats",
    },
    honestyVersion: "founding principle v2 — evidence grades A/B/C/D/U",
  });
}
