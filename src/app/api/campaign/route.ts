import { NextResponse } from "next/server";
import { getD1 } from "@/lib/db";

/**
 * Public admissions-campaign endpoint (spec §03).
 * The website NEVER hardcodes an intake - everything is CMS-controlled.
 * Uses direct D1 query on Cloudflare Workers (bypasses Prisma engine).
 */
export async function GET() {
  const now = new Date();
  const d1 = await getD1();

  let active: Record<string, unknown> | null = null;

  if (d1) {
    // Cloudflare Workers: direct D1 query (no Prisma engine = no fs.readdir issue)
    const result = await d1.prepare(
      "SELECT * FROM AdmissionCampaign WHERE isActive = 1 ORDER BY updatedAt DESC LIMIT 1"
    ).first();
    active = result as Record<string, unknown> | null;
  } else {
    // Local dev only - direct SQLite query (avoids Prisma engine on Workers)
    // This branch won't run on Cloudflare (d1 is always present there)
    return NextResponse.json({ campaign: null });
  }

  if (!active) return NextResponse.json({ campaign: null });

  const opensAt = active.opensAt ? new Date(active.opensAt as string) : null;
  const deadline = active.deadline ? new Date(active.deadline as string) : null;

  let status = active.status as string;
  if (opensAt && deadline) {
    status = now < opensAt ? "UPCOMING" : now > deadline ? "CLOSED" : "OPEN";
  } else if (deadline) {
    status = now > deadline ? "CLOSED" : active.status === "CLOSED" ? "CLOSED" : "OPEN";
  }

  const daysLeft = deadline ? Math.ceil((deadline.getTime() - now.getTime()) / 86400000) : null;

  return NextResponse.json({
    campaign: {
      id: active.id,
      label: active.label,
      intakeName: active.intakeName,
      year: active.year,
      status,
      opensAt: active.opensAt,
      deadline: active.deadline,
      classesStart: active.classesStart,
      announcementLine: active.announcementLine,
      ctaLabel: active.ctaLabel,
      ctaHref: active.ctaHref,
      programsNote: active.programsNote,
      daysLeft,
    },
  }, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
