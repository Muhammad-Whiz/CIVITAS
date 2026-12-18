import { NextResponse } from "next/server";
import { d1Query } from "@/lib/d1";
import { computeActiveThemes, type SeasonalThemeRow } from "@/lib/seasonal";

/**
 * GET /api/seasonal — active seasonal themes (edge-cached 5 min).
 * Public, unauthenticated, never leaks admin-only fields.
 */
export async function GET() {
  let rows: SeasonalThemeRow[] = [];
  try {
    rows = await d1Query<SeasonalThemeRow>(
      `SELECT id, name, slug, description, occasionType, recurring, startMonth, startDay,
              endMonth, endDay, bannerText, greeting, illustrationUrl, palette,
              decorationsJson, isActive, priority
       FROM SeasonalTheme`
    );
  } catch {
    // Table may not exist yet on a fresh database — treat as "no theme".
    rows = [];
  }
  const themes = computeActiveThemes(rows);
  return NextResponse.json(
    { themes },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}
