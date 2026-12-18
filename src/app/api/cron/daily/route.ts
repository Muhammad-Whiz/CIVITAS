import { NextRequest, NextResponse } from "next/server";
import { d1Query } from "@/lib/d1";
import { todayPkt } from "@/lib/integrations";

/**
 * GET/POST /api/cron/daily
 *
 * Scheduled health snapshot + safe-maintenance report for the daily cron
 * (see wrangler.jsonc triggers.crons = "0 2 * * *").
 *
 * Authentication (honest, no exceptions):
 *  - CRON_SECRET set   → caller MUST provide ?secret=… or `Authorization: Bearer …`
 *    matching it, otherwise 403.
 *  - CRON_SECRET unset → allowed ONLY from a localhost host header (local dev
 *    manual inspection). Any external host gets 403.
 *
 * The endpoint is READ-ONLY on purpose: WebhookEvent rows are immutable
 * observability data, so we return counts instead of pruning.
 */

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const urlSecret = req.nextUrl.searchParams.get("secret");
    const authHeader = req.headers.get("authorization");
    const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    return urlSecret === secret || bearer === secret;
  }
  // No secret configured: restrict to localhost (development inspection only).
  const host = req.headers.get("host") ?? "";
  return host.startsWith("localhost") || host.startsWith("127.0.0.1");
}

async function countRows(sql: string, ...params: unknown[]): Promise<number> {
  const rows = await d1Query<{ c: number }>(sql, ...params);
  const value = rows[0]?.c;
  return typeof value === "number" ? value : Number(value ?? 0);
}

async function healthSnapshot() {
  const today = todayPkt();
  const [
    students,
    activeStudents,
    staff,
    todayAttendanceRows,
    unpublishedExamSchedules,
    integrationsNotConnected,
    webhookFailures24h,
    webhookReceived24h,
    staleWebhookFailuresOver30d,
    auditLogRows7d,
  ] = await Promise.all([
    countRows(`SELECT COUNT(*) AS c FROM Student`),
    countRows(`SELECT COUNT(*) AS c FROM Student WHERE status = 'ACTIVE'`),
    countRows(`SELECT COUNT(*) AS c FROM Staff`),
    countRows(`SELECT COUNT(*) AS c FROM ClassAttendance WHERE date = ?`, today),
    countRows(`SELECT COUNT(*) AS c FROM ExamSchedule WHERE isPublished = 0`),
    countRows(`SELECT COUNT(*) AS c FROM IntegrationConfig WHERE status NOT IN ('CONNECTED','DISABLED')`),
    countRows(`SELECT COUNT(*) AS c FROM WebhookEvent WHERE status = 'FAILED' AND datetime(createdAt) >= datetime('now','-1 day')`),
    countRows(`SELECT COUNT(*) AS c FROM WebhookEvent WHERE datetime(createdAt) >= datetime('now','-1 day')`),
    countRows(`SELECT COUNT(*) AS c FROM WebhookEvent WHERE status = 'FAILED' AND datetime(createdAt) < datetime('now','-30 days')`),
    countRows(`SELECT COUNT(*) AS c FROM AuditLog WHERE datetime(createdAt) >= datetime('now','-7 days')`),
  ]);

  const integrations = await d1Query<{ provider: string; status: string }>(
    `SELECT provider, status FROM IntegrationConfig ORDER BY provider ASC`
  );

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    timezone: "Asia/Karachi",
    date: today,
    counts: {
      students,
      activeStudents,
      staff,
      todayAttendanceRows,
      unpublishedExamSchedules,
      integrationsNotConnected,
      webhookFailures24h,
      webhookEvents24h: webhookReceived24h,
      staleWebhookFailuresOver30d,
      auditLogRows7d,
    },
    integrations: integrations.map((i) => ({ provider: i.provider, status: i.status })),
    maintenance: {
      performed: false,
      reason:
        "Deliberately read-only: WebhookEvent rows are immutable observability data. staleWebhookFailuresOver30d is reported for operator review instead of being rewritten.",
    },
  };
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json(
      { error: "Forbidden. Provide a valid CRON_SECRET (?secret= or Authorization: Bearer)." },
      { status: 403 }
    );
  }
  return NextResponse.json(await healthSnapshot());
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json(
      { error: "Forbidden. Provide a valid CRON_SECRET (?secret= or Authorization: Bearer)." },
      { status: 403 }
    );
  }
  return NextResponse.json(await healthSnapshot());
}
