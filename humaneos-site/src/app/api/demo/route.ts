import { z } from "zod";
import {
  appendDemoEvent,
  deleteDemoSession,
  listDemoEvents,
  verifyDemoChain,
} from "@/lib/turso";

/**
 * /api/demo — persistence for the crisis sandbox (/demo).
 *
 * Every record written here is SIMULATED: the sandbox is a fictional
 * disaster-response walkthrough, each event carries simulated=1 in the
 * isolated demo_events table, and no production surface reads from it.
 * The API itself is real (validation, append-only hash chain, integrity
 * verification) — it demonstrates the event-sourced architecture the
 * platform is being built around, on clearly-marked fictional data.
 *
 * Actions:
 *   POST { action: "bootstrap" }            → new session id
 *   POST { action: "append", sessionId, events: [{ step, kind, payload }] }
 *                                           → appended events w/ chain
 *   GET  ?session=sim_…                     → session events in order
 *   GET  ?session=sim_…&verify=1            → + integrity verification
 *   DELETE ?session=sim_…                   → reset the session
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 64 * 1024; // sandbox events are small; 64 KB is generous
const MAX_BATCH = 40;

const EventSchema = z.object({
  step: z.number().int().min(1).max(13),
  kind: z
    .string()
    .regex(/^[a-z][a-z0-9_-]{2,31}$/, "kind must be a short lowercase token"),
  payload: z
    .string()
    .max(4096, "payload too large")
    .refine(
      (s) => {
        try {
          JSON.parse(s);
          return true;
        } catch {
          return false;
        }
      },
      { message: "payload must be valid JSON" }
    ),
});

const PostSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("bootstrap") }),
  z.object({
    action: z.literal("append"),
    sessionId: z.string().regex(/^sim_[a-z0-9-]{10,64}$/),
    events: z.array(EventSchema).min(1).max(MAX_BATCH),
  }),
]);

export async function POST(req: Request): Promise<Response> {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return Response.json(
      { ok: false, error: "Content-Type must be application/json" },
      { status: 415 }
    );
  }
  const raw = await req.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BYTES) {
    return Response.json({ ok: false, error: "Payload too large" }, { status: 413 });
  }

  let parsed: z.infer<typeof PostSchema>;
  try {
    parsed = PostSchema.parse(JSON.parse(raw));
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: "Invalid request",
        detail: err instanceof z.ZodError ? err.issues[0]?.message : "malformed JSON",
      },
      { status: 400 }
    );
  }

  try {
    if (parsed.action === "bootstrap") {
      const sessionId = `sim_${crypto.randomUUID()}`;
      return Response.json({ ok: true, sessionId }, { headers: { "cache-control": "no-store" } });
    }

    const appended = [];
    for (const e of parsed.events) {
      appended.push(
        await appendDemoEvent({
          sessionId: parsed.sessionId,
          step: e.step,
          kind: e.kind,
          payload: e.payload,
        })
      );
    }
    return Response.json(
      { ok: true, events: appended },
      { headers: { "cache-control": "no-store" } }
    );
  } catch (err) {
    // Storage failure stays honest but does not leak internals.
    console.error("demo api error", err);
    return Response.json(
      { ok: false, error: "Sandbox storage unavailable" },
      { status: 503 }
    );
  }
}

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const session = url.searchParams.get("session") ?? "";
  if (!/^sim_[a-z0-9-]{10,64}$/.test(session)) {
    return Response.json({ ok: false, error: "Invalid session id" }, { status: 400 });
  }
  const verify = url.searchParams.get("verify") === "1";
  try {
    const events = await listDemoEvents(session);
    const verification = verify ? await verifyDemoChain(session) : undefined;
    return Response.json(
      { ok: true, events, verification },
      { headers: { "cache-control": "no-store" } }
    );
  } catch (err) {
    console.error("demo api read error", err);
    return Response.json(
      { ok: false, error: "Sandbox storage unavailable" },
      { status: 503 }
    );
  }
}

export async function DELETE(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const session = url.searchParams.get("session") ?? "";
  if (!/^sim_[a-z0-9-]{10,64}$/.test(session)) {
    return Response.json({ ok: false, error: "Invalid session id" }, { status: 400 });
  }
  try {
    const removed = await deleteDemoSession(session);
    return Response.json({ ok: true, removed }, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    console.error("demo api delete error", err);
    return Response.json(
      { ok: false, error: "Sandbox storage unavailable" },
      { status: 503 }
    );
  }
}
