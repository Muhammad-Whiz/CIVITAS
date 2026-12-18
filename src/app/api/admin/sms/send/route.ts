import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";
import { logWebhookEvent, resolveEnvStatus, sendSmsViaGateway } from "@/lib/integrations";

/**
 * POST /api/admin/sms/send  — bulk SMS blast
 * { audience: "all"|"program"|"semester", programSlug?, semester?, message }
 *
 * Resolves real ACTIVE students (with a stored phone number) from the DB and
 * sends each a real message through the configured gateway, capped at 150
 * recipients per request. One WebhookEvent row (eventType BLAST) records the
 * honest summary — attempted / sent / failed — never a fake delivery rate.
 */
const sendSchema = z.object({
  audience: z.enum(["all", "program", "semester"]),
  programSlug: z.string().max(60).optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  message: z.string().min(1).max(480),
});

const ALLOWED = ["SUPER_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN"] as const;
const MAX_RECIPIENTS = 150;

export async function POST(req: NextRequest) {
  const guard = await requireRole([...ALLOWED]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const ip = clientIp(req);
  const rl = await rateLimit(`sms-send:${guard.user.email}:${ip}`, { limit: 3, windowSec: 600, blockSec: 600 });
  if (!rl.allowed) {
    return NextResponse.json({ error: `Blast rate limit reached. Wait ${Math.ceil(rl.retryAfterSec / 60)} minute(s).` }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = sendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid blast request.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }
  const { audience, programSlug, semester, message } = parsed.data;

  const env = resolveEnvStatus("SMS_GATEWAY");
  if (!env.ready) {
    return NextResponse.json(
      {
        ok: false,
        error: `SMS gateway is not configured. Missing required environment variables: ${env.missing.join(", ")}. No messages were sent.`,
        missing: env.missing,
      },
      { status: 400 }
    );
  }

  // Resolve real recipients: ACTIVE students with a phone number on file.
  const { d1Query } = await import("@/lib/d1");
  const clauses: string[] = [`s.status = 'ACTIVE'`, `s.phone IS NOT NULL AND s.phone != ''`];
  const params: unknown[] = [];
  if (audience === "program") {
    if (!programSlug) return NextResponse.json({ error: "Pick a programme for this blast." }, { status: 400 });
    clauses.push(`s.programSlug = ?`);
    params.push(programSlug);
  }
  if (audience === "semester") {
    if (!semester) return NextResponse.json({ error: "Pick a semester for this blast." }, { status: 400 });
    clauses.push(`s.semester = ?`);
    params.push(semester);
  }
  const recipients = await d1Query<{ id: string; phone: string }>(
    `SELECT s.id, s.phone FROM Student s WHERE ${clauses.join(" AND ")} LIMIT ${MAX_RECIPIENTS}`,
    ...params
  );

  if (recipients.length === 0) {
    return NextResponse.json(
      { ok: false, error: "No ACTIVE students with a phone number match this audience. Nothing was sent." },
      { status: 400 }
    );
  }

  const { d1QuerySingle } = await import("@/lib/d1");
  const row = await d1QuerySingle<{ configJson: string }>(`SELECT configJson FROM IntegrationConfig WHERE provider = 'SMS_GATEWAY'`);
  let config: Record<string, unknown> = {};
  try {
    const parsedConfig = JSON.parse(row?.configJson ?? "{}");
    if (parsedConfig && typeof parsedConfig === "object" && !Array.isArray(parsedConfig)) config = parsedConfig;
  } catch {
    config = {};
  }

  // Sequential real sends (gateway rate limits are friendlier than parallel floods).
  let sent = 0;
  let failed = 0;
  const errors: string[] = [];
  for (const r of recipients) {
    const result = await sendSmsViaGateway({ to: r.phone, message, config });
    if (result.ok) {
      sent += 1;
    } else {
      failed += 1;
      if (errors.length < 5) errors.push(result.error ?? "unknown gateway error");
    }
  }

  await logWebhookEvent({
    provider: "SMS_GATEWAY",
    eventType: "BLAST",
    payload: {
      audience,
      programSlug: programSlug ?? null,
      semester: semester ?? null,
      recipientCount: recipients.length,
      sent,
      failed,
      errors,
      characters: message.length,
      sentBy: guard.user.email,
    },
    status: sent > 0 ? "PROCESSED" : "FAILED",
    error: sent === 0 ? errors[0] ?? "All gateway sends failed." : null,
  });

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "WebhookEvent",
    entityId: undefined,
    after: { action: "SMS_BLAST", audience, recipientCount: recipients.length, sent, failed },
    ip,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: sent > 0, attempted: recipients.length, sent, failed, errors });
}
