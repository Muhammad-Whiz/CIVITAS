/* GET /api/health — minimal liveness probe. No database, no counters,
   no fabricated state: the site is static R&D presence, and this route
   only certifies that the process is up. */
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ ok: true });
}
