import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsIntegrationsPanel,
  type ConnectorEventRow,
  type IntegrationStatusBadge,
  type ProviderCard,
} from "@/components/cms/cms-integrations-panel";
import { Blocks, ShieldAlert } from "lucide-react";
import {
  INTEGRATION_PROVIDERS,
  PROVIDER_REGISTRY,
  getOAuthConnectUrl,
  resolveEnvStatus,
  resolveProviderStatus,
  type IntegrationProvider,
} from "@/lib/integrations";

export const metadata: Metadata = { title: "Integration Centre" };
export const dynamic = "force-dynamic";

/**
 * Integration Centre (spec §13) — SUPER_ADMIN only.
 * Registry of the 6 platform integrations with honest states:
 * env-var presence (names only), non-secret config editor, real test
 * connections, one-click OAuth links and the WebhookEvent log.
 */
export default async function CmsIntegrationsPage() {
  const guard = await requireRole(["SUPER_ADMIN"]);
  if (!guard.ok) redirect("/cms");

  const [rows, events] = await Promise.all([
    d1Query<{
      provider: string;
      displayName: string;
      status: string;
      configJson: string;
      lastSyncAt: string | null;
      updatedBy: string | null;
      updatedAt: string;
    }>(
      `SELECT provider, displayName, status, configJson, lastSyncAt, updatedBy, updatedAt FROM IntegrationConfig`
    ),
    d1Query<{
      id: string;
      provider: string;
      eventType: string;
      status: string;
      error: string | null;
      createdAt: string;
    }>(
      `SELECT id, provider, eventType, status, error, createdAt FROM WebhookEvent ORDER BY datetime(createdAt) DESC LIMIT 30`
    ),
  ]);

  const providers: ProviderCard[] = INTEGRATION_PROVIDERS.map((provider) => {
    const def = PROVIDER_REGISTRY[provider as IntegrationProvider];
    const row = rows.find((r) => r.provider === provider) ?? null;
    const env = resolveEnvStatus(provider as IntegrationProvider);
    const dbStatus = row?.status ?? "NOT_CONFIGURED";
    let config: Record<string, unknown> = {};
    try {
      const parsed = JSON.parse(row?.configJson ?? "{}");
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) config = parsed as Record<string, unknown>;
    } catch {
      config = {};
    }
    return {
      provider,
      displayName: row?.displayName ?? def.displayName,
      description: def.description,
      docsUrl: def.docsUrl,
      capabilities: def.capabilities,
      requiredEnvVars: def.requiredEnvVars,
      envStatus: env,
      status: resolveProviderStatus(dbStatus, env.ready) as IntegrationStatusBadge,
      config,
      lastSyncAt: row?.lastSyncAt ?? null,
      updatedBy: row?.updatedBy ?? null,
      updatedAt: row?.updatedAt ?? null,
      oauthUrl: getOAuthConnectUrl(provider as IntegrationProvider),
    };
  });

  const connected = providers.filter((p) => p.status === "CONNECTED").length;
  const needingConfig = providers.filter((p) => p.status === "CONFIGURATION_REQUIRED").length;

  const eventRows: ConnectorEventRow[] = events.map((e) => ({
    id: e.id,
    provider: e.provider,
    eventType: e.eventType,
    status: e.status,
    error: e.error,
    createdAt: e.createdAt,
  }));

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="System"
        title="Integration centre"
        description="Per-provider connection state for Gmail, WhatsApp, Google Calendar, the SMS gateway, health news feeds and outbound webhooks. Honest states only — a provider reads CONNECTED when it was actually verified."
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2E7D6B]/40 bg-[#2E7D6B]/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-[#7BC4B0]">
              <Blocks className="size-3" /> {connected} connected
            </span>
            {needingConfig > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-amber-300">
                <ShieldAlert className="size-3" /> {needingConfig} need env vars
              </span>
            ) : null}
          </div>
        }
      />

      <FadeIn delay={0.15}>
        <CmsIntegrationsPanel providers={providers} events={eventRows} />
      </FadeIn>
    </div>
  );
}
