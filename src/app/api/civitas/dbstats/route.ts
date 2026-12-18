import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// CIVITAS relational-core stats — proof the normalised layer exists and is seeded.
// Serves the snapshot written by tools/civitas/seed-relational.ts (serverless-safe;
// the SQLite file itself lives outside serverless bundles).
export async function GET() {
  try {
    const snapshotPath = path.join(process.cwd(), "public", "data", "relational_stats.json");
    if (fs.existsSync(snapshotPath)) {
      const d = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
      return NextResponse.json(d);
    }
    return NextResponse.json({
      initialised: false,
      note: "relational snapshot not built yet — run: bun run tools/civitas/seed-relational.ts",
    });
  } catch (e) {
    return NextResponse.json({ initialised: false, error: String(e) }, { status: 500 });
  }
}
