import {
  getFeedStatuses,
  getIntegrationRegistry,
  type FeedStatus,
  type RegistryRow,
} from "@/lib/feeds";

/**
 * GET /api/feeds — the live public crisis-feed preview.
 *
 * Returns every configured feed with its honest health state
 * (live / cached / unavailable / configuration-required / planned),
 * the time of last successful fetch, and the records as received
 * from the provider — never generated, altered or extrapolated.
 * No registration or credential required.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const generatedAt = new Date().toISOString();
  let feeds: FeedStatus[] = [];
  try {
    feeds = await getFeedStatuses();
  } catch (err) {
    // getFeedStatuses already degrades per feed; reaching here means a
    // programming error — report it honestly rather than fabricating.
    return Response.json(
      {
        ok: false,
        error: "feed pipeline failure",
        detail: err instanceof Error ? err.message : "unknown",
        generatedAt,
      },
      { status: 500 }
    );
  }

  const registry: RegistryRow[] = getIntegrationRegistry();

  return Response.json(
    { ok: true, generatedAt, feeds, registry },
    { headers: { "cache-control": "no-store" } }
  );
}
