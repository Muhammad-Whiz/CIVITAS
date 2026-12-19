import { listStatusEvents, isTursoLive, type StatusEvent } from "@/lib/turso";

/**
 * GET /api/status — the shared, honest R&D changelog.
 *
 * Reads `status_events` from the shared program database (Turso /
 * libSQL). The same table feeds the MuhammadWhiz portfolio, so both
 * surfaces always describe the same truth. If the shared database
 * is unreachable, the endpoint degrades gracefully: it returns the
 * bundled baseline events (real, dated milestones from Phase Zero)
 * rather than an error — status honesty never depends on uptime.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Real Phase Zero milestones — the fallback baseline. */
const BASELINE: StatusEvent[] = [
  {
    id: "pz-01", ts: "2026-11-14T00:00:00Z", scope: "humanity-os",
    title: "Phase Zero research corpus completed",
    detail: "Twelve research files covering NGO tooling, offline-first field data, grant accounting, supply chain, beneficiary identity, MEAL, interoperability, early warning, privacy and standards — with sources.",
    status: "research",
  },
  {
    id: "pz-02", ts: "2026-11-14T06:00:00Z", scope: "humanity-os",
    title: "Architecture decisions recorded (7 ADRs)",
    detail: "Stack, sync model, database topology, identity & auth, interoperability, no-fabrication doctrine, sovereignty ladder.",
    status: "research",
  },
  {
    id: "pz-03", ts: "2026-11-15T00:00:00Z", scope: "humanity-os",
    title: "380-task execution roadmap published",
    detail: "The complete, individually numbered execution roadmap exists as the durable plan. No task is claimed done.",
    status: "roadmap",
  },
  {
    id: "pz-04", ts: "2026-11-15T06:00:00Z", scope: "humanity-os",
    title: "Public R&D site live — coming soon",
    detail: "humaneos.vercel.app presents the problem, vision, planned modules and honest status. Nothing is presented as shipped software.",
    status: "live-site",
  },
  {
    id: "pz-05", ts: "2026-11-15T08:00:00Z", scope: "muhammadwhiz",
    title: "Shared program database wired (Turso/libSQL)",
    detail: "Contact enquiries and early-access signups from both sites write to one shared store; the changelog you are reading is served from it.",
    status: "development",
  },
  {
    id: "pz-06", ts: "2026-11-16T05:00:00Z", scope: "humanity-os",
    title: "Full public website completed — 22 routes",
    detail: "Product modules, audience pages, pricing, protocol, developers and the OS workspace status page — every capability labelled honestly, nothing presented as shipped.",
    status: "development",
  },
  {
    id: "pz-07", ts: "2026-11-16T06:00:00Z", scope: "humanity-os",
    title: "Crisis intelligence preview live on real feeds",
    detail: "USGS earthquakes and NASA EONET events served with per-feed health (live/cached/unavailable), freshness and an honest integration registry (ReliefWeb: configuration required).",
    status: "development",
  },
  {
    id: "pz-08", ts: "2026-11-16T06:30:00Z", scope: "humanity-os",
    title: "Crisis sandbox live — 13-step simulated walkthrough",
    detail: "Interactive disaster-response sandbox on a hash-chained, append-only event ledger in an isolated simulated=1 namespace. Real machinery, clearly-marked fictional data.",
    status: "development",
  },
];

export async function GET(): Promise<Response> {
  // Try the program database first (shared Turso in production, the
  // local libSQL fallback in development). The bundled baseline is
  // the last resort when no database can be reached at all.
  try {
    const events = await listStatusEvents(24);
    if (events.length > 0) {
      return Response.json(
        { source: isTursoLive() ? "shared-db" : "shared-db-local", events },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
  } catch {
    // fall through to the bundled baseline
  }
  return Response.json(
    { source: "baseline", events: BASELINE },
    { headers: { "Cache-Control": "no-store" } }
  );
}