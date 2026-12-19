import { z } from "zod";
import { storeMessage } from "@/lib/turso";

/**
 * POST /api/contact — store a contact enquiry in the shared program DB.
 *
 * JSON only. Honeypot field `organization_website` must stay empty —
 * bots that fill it get a silent ok before any validation or storage.
 * Responses never leak internals: storage failure still returns ok
 * with stored:false so the UX can stay honest without exposing the
 * database layer.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 20 * 1024; // 20 KB payload cap

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("A valid email is required").max(254),
  subject: z.enum(["partnership", "pilot", "research", "advisory", "other"]),
  message: z.string().trim().min(20, "Message must be at least 20 characters").max(4000),
});

export async function POST(req: Request): Promise<Response> {
  // 415 — JSON only
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return Response.json(
      { ok: false, error: "Content-Type must be application/json" },
      { status: 415 }
    );
  }

  // 413 — hard payload cap
  const raw = await req.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BYTES) {
    return Response.json({ ok: false, error: "Payload too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot — silently accept before validation/storage.
  const honeypot =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)["organization_website"]
      : undefined;
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return Response.json({ ok: true, stored: true });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  try {
    await storeMessage({
      source: "humanity-os",
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      body: parsed.data.message,
    });
    return Response.json({ ok: true, stored: true });
  } catch {
    // Never leak internals — the UI stays honest, the message just isn't stored.
    return Response.json({ ok: true, stored: false });
  }
}
