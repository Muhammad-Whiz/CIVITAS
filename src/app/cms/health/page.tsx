import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsSystemHealthPanel } from "@/components/cms/cms-system-health-panel";
import { INTEGRATION_PROVIDERS, PROVIDER_REGISTRY, resolveEnvStatus, todayPkt } from "@/lib/integrations";
import type { IntegrationProvider } from "@/lib/integrations";

export const metadata: Metadata = { title: "System health" };
export const dynamic = "force-dynamic";

/**
 * /cms/health — dedicated system health screen (SUPER_ADMIN).
 * One honest, live picture of the platform: database latency and row
 * counts, media storage, admission/requests backlogs, audit activity,
 * failed-login watch and per-provider integration environment status.
 */
export default async function CmsHealthPage() {
  const guard = await requireRole(["SUPER_ADMIN"]);
  if (!guard.ok) redirect("/cms");

  const startedAt = Date.now();
  const probe = await d1Query<{ ok: number }>(`SELECT 1 AS ok`);
  const dbLatencyMs = probe.length > 0 ? Date.now() - startedAt : null;

  const [
    counts,
    media,
    auditRows,
    failedLogins,
    requestsPending,
    applicationsPending,
    webhooks24h,
    seasonalActive,
  ] = await Promise.all([
    d1Query<{ users: number; students: number; staff: number; courses: number; enrollments: number }>(
      `SELECT
        (SELECT COUNT(*) FROM User) AS users,
        (SELECT COUNT(*) FROM Student) AS students,
        (SELECT COUNT(*) FROM Staff) AS staff,
        (SELECT COUNT(*) FROM Course) AS courses,
        (SELECT COUNT(*) FROM Enrollment) AS enrollments`,
    ),
    d1Query<{ assets: number; totalBytes: number }>(
      `SELECT COUNT(*) AS assets, COALESCE(SUM(sizeBytes), 0) AS totalBytes FROM MediaAsset`,
    ),
    d1Query<{ id: string; actorEmail: string; actorRole: string; action: string; entity: string; createdAt: string }>(
      `SELECT id, actorEmail, actorRole, action, entity, createdAt
         FROM AuditLog ORDER BY datetime(createdAt) DESC LIMIT 12`,
    ),
    d1Query<{ c: number }>(
      `SELECT COUNT(*) AS c FROM AuditLog
        WHERE action = 'LOGIN_FAILED' AND datetime(createdAt) >= datetime('now', '-24 hours')`,
    ),
    d1Query<{ c: number }>(
      `SELECT COUNT(*) AS c FROM StudentRequest WHERE status IN ('Submitted', 'Under Review', 'Additional Information Required')`,
    ),
    d1Query<{ c: number }>(
      `SELECT COUNT(*) AS c FROM Application WHERE status IN ('new', 'under_review', 'missing_docs', 'eligible', 'interview')`,
    ),
    d1Query<{ c: number }>(
      `SELECT COUNT(*) AS c FROM WebhookEvent WHERE datetime(createdAt) >= datetime('now', '-24 hours')`,
    ),
    d1Query<{ name: string; bannerText: string | null }>(
      `SELECT name, bannerText FROM SeasonalTheme WHERE isActive = 1 ORDER BY priority DESC LIMIT 1`,
    ),
  ]);

  const envStatus = INTEGRATION_PROVIDERS.map((provider) => ({
    provider,
    displayName: PROVIDER_REGISTRY[provider as IntegrationProvider].displayName,
    ready: resolveEnvStatus(provider as IntegrationProvider).ready,
    missing: resolveEnvStatus(provider as IntegrationProvider).missing,
  }));

  const panel = {
    dbLatencyMs,
    dbOk: probe.length > 0,
    users: Number(counts[0]?.users ?? 0),
    students: Number(counts[0]?.students ?? 0),
    staff: Number(counts[0]?.staff ?? 0),
    courses: Number(counts[0]?.courses ?? 0),
    enrollments: Number(counts[0]?.enrollments ?? 0),
    mediaAssets: Number(media[0]?.assets ?? 0),
    mediaBytes: Number(media[0]?.totalBytes ?? 0),
    failedLogins24h: Number(failedLogins[0]?.c ?? 0),
    requestsPending: Number(requestsPending[0]?.c ?? 0),
    applicationsPending: Number(applicationsPending[0]?.c ?? 0),
    webhookEvents24h: Number(webhooks24h[0]?.c ?? 0),
    activeTheme: seasonalActive[0]?.name ?? null,
    activeThemeBanner: seasonalActive[0]?.bannerText ?? null,
    pktToday: todayPkt(),
    audit: auditRows.map((r) => ({
      id: r.id,
      actorEmail: r.actorEmail,
      actorRole: r.actorRole,
      action: r.action,
      entity: r.entity,
      createdAt: r.createdAt,
    })),
    integrations: envStatus,
    generatedAt: new Date().toISOString(),
  };

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="System"
        title="System health"
        description="Live operational picture of the platform — database, media storage, workload backlogs, audit trail and integration readiness. All figures are queried the moment this page renders."
      />
      <FadeIn delay={0.15}>
        <CmsSystemHealthPanel data={panel} />
      </FadeIn>
    </div>
  );
}
