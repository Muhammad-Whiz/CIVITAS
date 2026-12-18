import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { pingOutboundWebhook } from "@/lib/integrations";

/**
 * POST /api/admin/integrations/webhook-ping  { url }
 *
 * Sends a REAL POST to a user-managed outbound webhook endpoint and logs the
 * delivery outcome in WebhookEvent (provider OUTBOUND_WEBHOOK, TEST_PING).
 * Honest result — 2xx is success, everything else (including network errors)
 * is reported as failure with the actual HTTP status / error text.
 */
const pingSchema = z.object({
  url: z.string().min(8).max(2000),
});

export async function POST(req: NextRequest) {
  const guard = await requireRole(["SUPER_ADMIN"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = pingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid endpoint URL to ping." }, { status: 400 });
  }

  const result = await pingOutboundWebhook(parsed.data.url);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "WebhookEvent",
    entityId: result.eventId ?? undefined,
    after: { action: "TEST_PING", url: parsed.data.url, ok: result.ok, httpStatus: result.httpStatus ?? null },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json(
    {
      ok: result.ok,
      httpStatus: result.httpStatus ?? null,
      snippet: result.snippet ?? null,
      error: result.error ?? null,
      eventId: result.eventId,
    },
    { status: 200 }
  );
}
