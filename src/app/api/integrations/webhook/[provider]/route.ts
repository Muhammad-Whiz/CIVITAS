import { NextRequest, NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { isIntegrationProvider, logWebhookEvent, capJson } from "@/lib/integrations";

/**
 * POST /api/integrations/webhook/[provider]
 *
 * PUBLIC inbound connector endpoint (no session) used by future integrations
 * (WhatsApp Cloud callbacks, payment gateways, biometric devices, ...).
 *
 * Security:
 *  - If INBOUND_WEBHOOK_SECRET is configured, the caller MUST send header
 *    `x-webhook-secret` with the exact value — otherwise 401.
 *  - If the env var is unset (local dev), the endpoint is open but heavily
 *    rate-limited and every post is logged.
 *
 * Observability:
 *  - EVERY accepted post is persisted as a WebhookEvent row (status RECEIVED)
 *    with the payload JSON capped at ~20KB.
 *
 * Always responds 202 {received:true} once logged — processing happens
 * asynchronously by future connectors, so we never pretend a result.
 */

const MAX_PAYLOAD_CHARS = 20_000;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;
  const providerName = (provider ?? "").toUpperCase();

  if (!isIntegrationProvider(providerName)) {
    return NextResponse.json(
      { error: `Unknown connector "${provider}". Valid providers: GMAIL, WHATSAPP, GOOGLE_CALENDAR, SMS_GATEWAY, NEWS_FEED, OUTBOUND_WEBHOOK.` },
      { status: 404 }
    );
  }

  const ip = clientIp(req);

  // Anti-spam: 30 inbound posts / minute / IP.
  const rl = await rateLimit(`webhook-in:${providerName}:${ip}`, { limit: 30, windowSec: 60, blockSec: 120 });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  // Optional shared-secret guard (header x-webhook-secret).
  const expectedSecret = process.env.INBOUND_WEBHOOK_SECRET;
  if (expectedSecret) {
    const provided = req.headers.get("x-webhook-secret");
    if (!provided || provided !== expectedSecret) {
      return NextResponse.json({ error: "Invalid or missing x-webhook-secret header." }, { status: 401 });
    }
  }

  // Read the raw body, cap it, and try to parse JSON (fallback: raw text).
  const raw = await req.text().catch(() => "");
  const truncated = raw.length > MAX_PAYLOAD_CHARS;
  const bodySlice = truncated ? raw.slice(0, MAX_PAYLOAD_CHARS) : raw;
  let payload: unknown;
  try {
    payload = bodySlice ? JSON.parse(bodySlice) : {};
  } catch {
    payload = { rawText: bodySlice.slice(0, 2000) };
  }

  const asRecord = (payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null);
  const typeCandidate = typeof asRecord?.type === "string" ? asRecord.type : typeof asRecord?.event === "string" ? asRecord.event : null;
  const eventType = typeCandidate ? typeCandidate.slice(0, 80) : "INBOUND";

  const eventId = await logWebhookEvent({
    provider: providerName,
    eventType: truncated ? `${eventType} (truncated)` : eventType,
    payload: truncated ? { truncated: true, originalLength: raw.length, preview: capJson(payload, 400) } : payload,
    status: "RECEIVED",
  });

  return NextResponse.json(
    {
      received: true,
      provider: providerName,
      eventId,
      note: "Event logged for connector processing. This endpoint never executes payloads.",
    },
    { status: 202 }
  );
}

/** Health probe so operators can confirm the connector route exists. */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;
  return NextResponse.json({
    ok: true,
    provider: provider.toUpperCase(),
    method: "POST",
    auth: process.env.INBOUND_WEBHOOK_SECRET ? "x-webhook-secret header required" : "open (no secret configured)",
  });
}
