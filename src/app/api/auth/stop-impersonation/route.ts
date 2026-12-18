/**
 * POST /api/auth/stop-impersonation
 *
 * Ends the current impersonation session. If the verified JWT carries
 * an `imp` claim (set by /api/admin/{students,staff}/[id]/impersonate),
 * look up the admin's User row, issue a FRESH session for the admin
 * (no `imp` claim) using their CURRENT tokenVersion from the DB, and
 * set the cookie. The admin is then returned to the CMS dashboard.
 *
 * If the current session is NOT an impersonation, return 400.
 *
 * Audit-logged as LOGOUT with `after.stoppedImpersonation = targetEmail`
 * so the audit trail clearly shows when the admin stopped impersonating
 * and who they were impersonating.
 */
import { NextRequest, NextResponse } from "next/server";
import { d1QuerySingle } from "@/lib/d1";
import {
  getAuthUser,
  createSessionToken,
  setSessionCookie,
  type Role,
} from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!user.impersonator) {
    return NextResponse.json(
      { error: "Not currently impersonating." },
      { status: 400 },
    );
  }

  // Look up the admin's CURRENT User row (tokenVersion may have changed
  // since the impersonation started — e.g. if the admin was logged out
  // elsewhere). The fresh session uses the admin's current tokenVersion
  // so the existing-session check in getAuthUser() passes.
  const admin = await d1QuerySingle<{
    id: string;
    email: string;
    name: string;
    role: string;
    isActive: number;
    tokenVersion: number;
  }>(
    "SELECT id, email, name, role, isActive, tokenVersion FROM User WHERE id = ?",
    user.impersonator.sub,
  );
  if (!admin || admin.isActive !== 1) {
    // The admin's account was deactivated while the impersonation was
    // active. We can't restore their session. Clear the cookie and let
    // them sign in fresh.
    return NextResponse.json(
      {
        error: "Your admin account is no longer active. Please sign in again.",
        redirectTo: "/cms",
      },
      { status: 403 },
    );
  }

  const token = await createSessionToken({
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role as Role,
    tokenVersion: admin.tokenVersion,
  });
  await setSessionCookie(token);

  await audit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: "LOGOUT",
    entity: "User",
    entityId: admin.id,
    after: {
      stoppedImpersonation: user.email,
      targetId: user.sub,
      targetName: user.name,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    ok: true,
    redirectTo: "/cms/dashboard",
  });
}
