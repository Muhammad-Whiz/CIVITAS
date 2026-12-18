import { NextRequest, NextResponse } from "next/server";
import { d1Query } from "@/lib/d1";

/**
 * GET /api/announcements?format=popup
 * GET /api/announcements?format=topbar
 * GET /api/announcements?format=featurebanner
 * GET /api/announcements?format=all
 *
 * Public endpoint — returns active, published announcements filtered by
 * display format, respecting startDate + expiryDate (timezone-aware via
 * datetime('now') on the D1 server which uses UTC).
 *
 * No auth required — this is public marketing content.
 * Sorted by priority DESC, then publishedAt DESC.
 */
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const format = url.searchParams.get("format") || "all";

  try {
    const rows = await d1Query<{
      id: string;
      title: string;
      body: string;
      shortDescription: string | null;
      fullDetails: string | null;
      imageUrl: string | null;
      category: string;
      buttonLabel: string | null;
      destinationUrl: string | null;
      secondaryLabel: string | null;
      secondaryUrl: string | null;
      displayFormat: string;
      priority: number;
      expiryDate: string | null;
    }>(
      `SELECT id, title, body, shortDescription, fullDetails, imageUrl,
              category, buttonLabel, destinationUrl, secondaryLabel, secondaryUrl,
              displayFormat, priority, expiryDate
       FROM Announcement
       WHERE isActive = 1 AND isPublished = 1
         AND (startDate IS NULL OR startDate <= datetime('now'))
         AND (expiryDate IS NULL OR expiryDate > datetime('now'))
         AND (displayFormat = ? OR displayFormat = 'all')
       ORDER BY priority DESC, publishedAt DESC
       LIMIT 10`,
      format,
    );

    // Validate external URLs (basic safety check)
    const validated = rows.map((r) => ({
      ...r,
      destinationUrl: r.destinationUrl
        ? sanitizeUrl(r.destinationUrl)
        : null,
      secondaryUrl: r.secondaryUrl
        ? sanitizeUrl(r.secondaryUrl)
        : null,
    }));

    return NextResponse.json({ announcements: validated });
  } catch (e) {
    console.error("[announcements] error:", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ announcements: [] }, { status: 200 });
  }
}

/** Reject anything that's not http/https or a relative path */
function sanitizeUrl(url: string): string | null {
  if (url.startsWith("/")) return url;
  if (url.startsWith("https://") || url.startsWith("http://")) return url;
  return null;
}
