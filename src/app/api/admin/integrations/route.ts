import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";
import {
  INTEGRATION_PROVIDERS,
  PROVIDER_REGISTRY,
  getOAuthConnectUrl,
  resolveEnvStatus,
  resolveProviderStatus,
  findSecretLikeKeys,
  type IntegrationProvider,
  type IntegrationStatus,
} from "@/lib/integrations";

const SUPER_ADMIN_ROLE = ["SUPER_ADMIN"] as const;

/**
 * GET /api/admin/integrations
 * Returns the full provider registry merged with DB state + env presence.
 * Env var VALUES never leave the server — only NAMES and presence booleans.
 */
export async function GET(req: NextRequest) {
  const guard = await requireRole([...SUPER_ADMIN_ROLE]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<{
    provider: string;
    displayName: string;
    status: string;
    configJson: string;
    lastSyncAt: string | null;
    updatedBy: string | null;
    updatedAt: string;
  }>(`SELECT provider, displayName, status, configJson, lastSyncAt, updatedBy, updatedAt FROM IntegrationConfig`);

  const providers = INTEGRATION_PROVIDERS.map((provider) => {
    const def = PROVIDER_REGISTRY[provider];
    const row = rows.find((r) => r.provider === provider) ?? null;
    const env = resolveEnvStatus(provider);
    const dbStatus = row?.status ?? "NOT_CONFIGURED";
    const effectiveStatus = resolveProviderStatus(dbStatus, env.ready);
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
      dbStatus,
      status: effectiveStatus,
      config,
      lastSyncAt: row?.lastSyncAt ?? null,
      updatedBy: row?.updatedBy ?? null,
      updatedAt: row?.updatedAt ?? null,
      oauthUrl: getOAuthConnectUrl(provider),
    };
  });

  return NextResponse.json({ providers });
}

/* ============================================================
   PATCH — update admin-controlled state (status, non-secret config)
   ============================================================ */

const patchSchema = z.object({
  provider: z.enum(INTEGRATION_PROVIDERS),
  /** Admin intent. CONFIGURATION_REQUIRED is computed server-side and cannot be set by hand. */
  status: z.enum(["CONNECTED", "NOT_CONFIGURED", "DISABLED"]).optional(),
  /** Non-secret settings as a JSON string (validated + secret-key filtered). */
  configJson: z.string().max(8000).optional(),
});

export async function PATCH(req: NextRequest) {
  const guard = await requireRole([...SUPER_ADMIN_ROLE]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid integration update.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }
  const { provider, status, configJson } = parsed.data;

  const existing = await d1QuerySingle<{
    provider: string;
    displayName: string;
    status: string;
    configJson: string;
    updatedAt: string;
  }>(`SELECT provider, displayName, status, configJson, updatedAt FROM IntegrationConfig WHERE provider = ?`, provider);
  if (!existing) {
    return NextResponse.json(
      { error: `Integration "${provider}" has no row. Re-run the seed script to create the provider rows.` },
      { status: 404 }
    );
  }

  const env = resolveEnvStatus(provider as IntegrationProvider);
  const beforeConfig = (() => {
    try {
      return JSON.parse(existing.configJson || "{}") as Record<string, unknown>;
    } catch {
      return {};
    }
  })();

  // ---- Validate + sanitize configJson (non-secret JSON object only) ----
  let nextConfig = beforeConfig;
  if (configJson !== undefined) {
    let parsedConfig: unknown;
    try {
      parsedConfig = JSON.parse(configJson);
    } catch {
      return NextResponse.json({ error: "configJson is not valid JSON." }, { status: 400 });
    }
    if (!parsedConfig || typeof parsedConfig !== "object" || Array.isArray(parsedConfig)) {
      return NextResponse.json({ error: "configJson must be a JSON object ({} with keys)." }, { status: 400 });
    }
    const secretKeys = findSecretLikeKeys(parsedConfig as Record<string, unknown>);
    if (secretKeys.length > 0) {
      return NextResponse.json(
        {
          error: `Refused to save. Key(s) ${secretKeys.map((k) => `"${k}"`).join(", ")} look like credentials. Secrets belong in environment variables, never in the database.`,
          secretKeys,
        },
        { status: 400 }
      );
    }
    nextConfig = parsedConfig as Record<string, unknown>;
  }

  // ---- Resolve the honest status: admin intent is honoured only when env allows it ----
  const requestedStatus: IntegrationStatus = status ?? (existing.status as IntegrationStatus);
  const effective = resolveProviderStatus(requestedStatus, env.ready);
  const now = new Date().toISOString();

  await d1Exec(
    `UPDATE IntegrationConfig SET status = ?, configJson = ?, updatedBy = ?, updatedAt = ? WHERE provider = ?`,
    effective,
    JSON.stringify(nextConfig),
    guard.user.email,
    now,
    provider
  );

  const updated = await d1QuerySingle<{
    provider: string;
    displayName: string;
    status: string;
    configJson: string;
    lastSyncAt: string | null;
    updatedBy: string | null;
    updatedAt: string;
  }>(`SELECT provider, displayName, status, configJson, lastSyncAt, updatedBy, updatedAt FROM IntegrationConfig WHERE provider = ?`, provider);

  // before/after contain only non-secret config + status names — safe to audit.
  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "IntegrationConfig",
    entityId: provider,
    before: { status: existing.status, config: beforeConfig },
    after: { status: updated?.status, config: nextConfig },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  const def = PROVIDER_REGISTRY[provider];
  return NextResponse.json({
    provider,
    displayName: updated?.displayName ?? def.displayName,
    status: effective,
    dbStatus: updated?.status,
    envStatus: env,
    config: nextConfig,
    updatedBy: updated?.updatedBy ?? null,
    updatedAt: updated?.updatedAt ?? null,
    oauthUrl: getOAuthConnectUrl(provider),
  });
}
