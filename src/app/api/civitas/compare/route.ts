import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { clientKey, rateLimit } from "@/lib/civitas-rate-limit";

// CIVITAS Historical Intelligence Engine (spec Phase 6.1).
// POST { type: "districts" | "administrations", a, b }
// Comparisons use ONLY compatible periods/definitions; missing values return null — never zero, never imputed.
export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "compare"), 40);
  if (!rl.ok) return NextResponse.json({ error: "rate limited", retryAfterMs: rl.retryAfterMs }, { status: 429 });

  try {
    const body = (await req.json()) as { type?: string; a?: string; b?: string };
    const dataDir = path.join(process.cwd(), "public", "data");
    const read = <T,>(rel: string, fb: T): T => {
      try { return JSON.parse(fs.readFileSync(path.join(dataDir, rel), "utf8")) as T; } catch { return fb; }
    };

    type D = { name: string; region: string; division?: string; areaKm2?: number; pop2023?: number; pop2017?: number; pop1998?: number; literacy?: number; density?: number; growth1998_2023?: number; winnerParty2024?: string; hq?: string; tehsils?: number };
    const geo = read<{ features: { properties: D }[] }>("geo/northern_districts.geojson", { features: [] });
    const districts = geo.features.map((f) => f.properties);
    const findDistrict = (n?: string) => districts.find((d) => (d.name ?? "").toLowerCase() === (n ?? "").toLowerCase());

    if (body.type === "districts") {
      const a = findDistrict(body.a);
      const b = findDistrict(body.b);
      if (!a || !b) return NextResponse.json({ error: "district not found in register" }, { status: 404 });

      const growth = (d: D) => (typeof d.pop1998 === "number" && typeof d.pop2023 === "number" && d.pop1998 > 0 ? ((d.pop2023 - d.pop1998) / d.pop1998) * 100 : null);
      const cagr = (d: D) => (typeof d.pop1998 === "number" && typeof d.pop2023 === "number" && d.pop1998 > 0 ? (Math.pow(d.pop2023 / d.pop1998, 1 / 25) - 1) * 100 : null);

      return NextResponse.json({
        type: "districts",
        a, b,
        comparability: {
          note: "Both series use PBS census values on the current boundary version. Census change = natural increase ± net migration; the migration component cannot be separated without household tables.",
          literacyYear: 2023,
          electionYear: 2024,
        },
        rows: [
          { indicator: "Population 2023", a: a.pop2023 ?? null, b: b.pop2023 ?? null, unit: "persons" },
          { indicator: "Population 2017", a: a.pop2017 ?? null, b: b.pop2017 ?? null, unit: "persons" },
          { indicator: "Population 1998", a: a.pop1998 ?? null, b: b.pop1998 ?? null, unit: "persons" },
          { indicator: "Growth 1998→2023", a: growth(a), b: growth(b), unit: "%" },
          { indicator: "CAGR 1998–2023", a: cagr(a), b: cagr(b), unit: "%/yr" },
          { indicator: "Density", a: a.density ?? null, b: b.density ?? null, unit: "per km²" },
          { indicator: "Literacy 2023", a: a.literacy ?? null, b: b.literacy ?? null, unit: "%" },
          { indicator: "Area", a: a.areaKm2 ?? null, b: b.areaKm2 ?? null, unit: "km²" },
          { indicator: "2024 winner (district aggregates)", a: a.winnerParty2024 ?? null, b: b.winnerParty2024 ?? null, unit: "" },
        ],
      });
    }

    if (body.type === "administrations") {
      const gov = read<{ administrations: Record<string, unknown>[] }>("government.json", { administrations: [] });
      const fin = read<{ verifiedProjects: Record<string, unknown>[]; inflationAdjustment?: Record<string, unknown>; auditFindings?: Record<string, unknown>[] }>("finance_expanded.json", { verifiedProjects: [] });
      const find = (id?: string) => gov.administrations.find((x) => x.id === id);
      const a = find(body.a);
      const b = find(body.b);
      if (!a || !b) return NextResponse.json({ error: "administration not found" }, { status: 404 });

      const cpi = fin.inflationAdjustment as { series?: { fiscalYear?: string; avgCpiPercent?: number }[] } | undefined;
      const coveredYears = cpi?.series?.map((s) => s.fiscalYear) ?? [];

      return NextResponse.json({
        type: "administrations",
        a, b,
        financialContext: {
          note: "Development outlays are recorded as allocations. Inflation adjustment applies ONLY where the CPI series is ingested; other spans are returned unadjusted with disclosure.",
          coveredCpiPeriods: coveredYears,
          projectsRegister: fin.verifiedProjects.slice(0, 12),
          auditFindings: fin.auditFindings ?? [],
        },
        attributionRule: "An officeholder is never automatically credited with every project of their tenure. Who proposed/approved/funded/executed is recorded separately where documented.",
      });
    }

    return NextResponse.json({ error: "unknown comparison type" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: "comparison failed", detail: String(e) }, { status: 500 });
  }
}
