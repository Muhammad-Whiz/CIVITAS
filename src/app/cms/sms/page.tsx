import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { d1Query, d1QuerySingle } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { CmsKpiCard } from "@/components/cms/cms-kpi-card";
import { FadeIn, Stagger } from "@/components/cms/cms-motion";
import { CmsSmsPanel, type SmsEventRow } from "@/components/cms/cms-sms-panel";
import { CmsSmsProviderSettings } from "@/components/cms/cms-sms-provider-settings";
import { PROGRAMS } from "@/components/cms/cms-ui-bits";
import { getSmsProviderEnvValue, resolveEnvStatus } from "@/lib/integrations";

export const metadata: Metadata = { title: "SMS Center" };
export const dynamic = "force-dynamic";

const SMS_PROVIDER_LABELS: Record<string, string> = {
  twilio: "Twilio",
  vonage: "Vonage",
  http: "Custom HTTP",
};

/**
 * SMS Center — honest mode.
 * KPIs come from the real WebhookEvent log (provider SMS_GATEWAY), the
 * recipient figures come from the Student table, and the "credit balance"
 * fake number is gone: credits are reported by the gateway only when real
 * credentials exist, so the card shows the honest gateway state instead.
 */
export default async function CmsSmsPage() {
  const guard = await requireRole(["SUPER_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN"]);
  if (!guard.ok) redirect("/cms");

  const env = resolveEnvStatus("SMS_GATEWAY");
  const providerEnvValue = getSmsProviderEnvValue();

  const [studentCount, reachableCount, events30d, failed30d, recentEvents, gatewayRow] = await Promise.all([
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Student WHERE status = 'ACTIVE'`),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) AS count FROM Student WHERE status = 'ACTIVE' AND phone IS NOT NULL AND phone != ''`),
    d1QuerySingle<{ count: number }>(
      `SELECT COUNT(*) AS count FROM WebhookEvent WHERE provider = 'SMS_GATEWAY' AND datetime(createdAt) >= datetime('now','-30 days')`
    ),
    d1QuerySingle<{ count: number }>(
      `SELECT COUNT(*) AS count FROM WebhookEvent WHERE provider = 'SMS_GATEWAY' AND status = 'FAILED' AND datetime(createdAt) >= datetime('now','-30 days')`
    ),
    d1Query<{ id: string; eventType: string; status: string; error: string | null; payloadJson: string; createdAt: string }>(
      `SELECT id, eventType, status, error, payloadJson, createdAt FROM WebhookEvent WHERE provider = 'SMS_GATEWAY' ORDER BY datetime(createdAt) DESC LIMIT 25`
    ),
    d1QuerySingle<{ configJson: string }>(`SELECT configJson FROM IntegrationConfig WHERE provider = 'SMS_GATEWAY'`),
  ]);

  const activeStudents = studentCount?.count ?? 0;
  const reachable = reachableCount?.count ?? 0;
  const sends30d = events30d?.count ?? 0;
  const failures30d = failed30d?.count ?? 0;

  // Non-secret gateway config (provider preference, sender label, custom sendUrl).
  let gatewayConfig: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(gatewayRow?.configJson ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) gatewayConfig = parsed as Record<string, unknown>;
  } catch {
    gatewayConfig = {};
  }

  // Build a one-line honest summary per event from the stored payload.
  const smsEvents: SmsEventRow[] = recentEvents.map((ev) => {
    let summary = "";
    try {
      const p = JSON.parse(ev.payloadJson) as Record<string, unknown>;
      if (ev.eventType === "BLAST") {
        summary = `Blast · ${String(p.audience ?? "?")} · ${String(p.sent ?? 0)} sent / ${String(p.failed ?? 0)} failed of ${String(p.recipientCount ?? 0)}`;
      } else if (ev.eventType === "SEND_TEST") {
        summary = `Test → ${String(p.to ?? "?")} via ${String(p.providerUsed ?? "gateway")}`;
      } else if (ev.eventType === "TEST_CONNECTION") {
        summary = String(p.message ?? "").slice(0, 120);
      }
    } catch {
      summary = "";
    }
    return { id: ev.id, eventType: ev.eventType, status: ev.status, error: ev.error, summary, createdAt: ev.createdAt };
  });

  const programOptions = PROGRAMS.map((p) => ({
    label: p.name,
    value: p.slug,
    count: reachable, // precise per-program counts are resolved server-side at send time
  }));

  const gatewayReadyLabel = env.ready
    ? providerEnvValue
      ? SMS_PROVIDER_LABELS[providerEnvValue] ?? providerEnvValue
      : "Env ready"
    : "Not configured";

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Operations"
        title="SMS center"
        description="Compose blasts to all students, by programme, by semester or individual. Provider settings, real test sends and the honest gateway event log."
      />

      {/* KPIs — honest figures from the DB and gateway event log */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stagger step={0.05}>
          <CmsKpiCard
            label="Gateway status"
            value={gatewayReadyLabel}
            iconName="Settings"
            accent={env.ready ? "emerald" : "danger"}
            sub={
              env.ready
                ? providerEnvValue
                  ? "Credentials detected — real sends enabled"
                  : "Env vars present — provider preference decides the gateway"
                : `Missing: ${env.missing.join(", ")}`
            }
          />
          <CmsKpiCard
            label="Reachable recipients"
            value={reachable}
            iconName="MessageSquare"
            accent="gold"
            sub={`Active students ${activeStudents} · with phone on file ${reachable}`}
          />
          <CmsKpiCard
            label="Gateway events"
            value={sends30d}
            iconName="Send"
            accent="info"
            sub="Test sends + blasts logged, last 30 days"
          />
          <CmsKpiCard
            label="Failed sends"
            value={failures30d}
            iconName="Zap"
            accent={failures30d > 0 ? "danger" : "emerald"}
            sub="Honest gateway failures, last 30 days"
          />
        </Stagger>
      </div>

      <FadeIn delay={0.2}>
        <CmsSmsPanel
          programOptions={programOptions}
          totalRecipients={reachable}
          events={smsEvents}
        />
      </FadeIn>

      <FadeIn delay={0.25}>
        <CmsSmsProviderSettings
          ready={env.ready}
          missing={env.missing}
          required={env.required}
          optional={env.optional}
          providerEnvValue={providerEnvValue}
          savedProvider={typeof gatewayConfig.provider === "string" ? gatewayConfig.provider : null}
          config={gatewayConfig}
        />
      </FadeIn>
    </div>
  );
}
