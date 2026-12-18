import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getSmsProviderEnvValue, resolveEnvStatus } from "@/lib/integrations";

/**
 * GET /api/admin/sms/env-status
 *
 * Env-var presence checklist for the SMS gateway. Only NAMES + presence
 * booleans are returned — credential VALUES never leave the server.
 * SMS_PROVIDER's VALUE is safe to expose (it is an enum, not a secret).
 */
export async function GET(_req: NextRequest) {
  const guard = await requireRole(["SUPER_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const env = resolveEnvStatus("SMS_GATEWAY");
  return NextResponse.json({
    provider: "SMS_GATEWAY",
    ready: env.ready,
    missing: env.missing,
    required: env.required,
    optional: env.optional,
    providerEnvValue: getSmsProviderEnvValue(),
  });
}
