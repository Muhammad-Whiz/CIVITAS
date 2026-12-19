import { z } from "zod";
import { storeSignup } from "@/lib/turso";

/**
 * POST /api/access — early-access interest signup.
 *
 * Registration records interest only — nothing is provisioned, no
 * account is created, nothing is live. JSON only, with the same
 * honeypot and no-leak response contract as /api/contact.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 20 * 1024; // 20 KB payload cap

const AccessSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("A valid email is required").max(254),
  org: z.string().trim().max(120).optional(),
  role: z.enum(["ngo", "un-agency", "donor", "field-ops", "researcher", "developer", "other"]).optional(),
  interest: z.string().trim().max(400).optional(),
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

  const parsed = AccessSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  try {
    await storeSignup({ source: "humanity-os", ...parsed.data });
    return Response.json({ ok: true, stored: true });
  } catch {
    // Never leak internals — interest is simply not recorded.
    return Response.json({ ok: true, stored: false });
  }
}
