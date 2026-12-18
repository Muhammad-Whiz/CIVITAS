import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { MAGIC_USER, isValidMagicToken } from "@/lib/magic-link";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";

/**
 * Magic-link login — emergency access when DB-backed logins fail.
 *
 * GET  /api/auth/magic?token=<MAGIC_LINK_KEY>
 *   - Validates the token against the hardcoded constant.
 *   - Creates a SUPER_ADMIN session for `magic@pinehills.edu.pk`.
 *   - Sets the ph_session cookie.
 *   - Redirects to /cms/dashboard (or ?next= path if provided).
 *
 * POST /api/auth/magic   { token: string, next?: string }
 *   - Same as GET but for programmatic callers.
 *
 * The token is in src/lib/magic-link.ts. Treat it like a password.
 */
export const dynamic = "force-dynamic";

async function issueMagicSession(req: NextRequest, token: string | null, nextPath: string | null) {
  if (!isValidMagicToken(token)) {
    return NextResponse.json(
      { error: "Invalid magic link. The token does not match." },
      { status: 401 },
    );
  }

  // Build a SUPER_ADMIN session token. The `sub` starts with "magic-" so
  // getAuthUser() recognises it and skips the DB lookup.
  const jwt = await createSessionToken({
    sub: MAGIC_USER.sub,
    email: MAGIC_USER.email,
    name: MAGIC_USER.name,
    role: MAGIC_USER.role,
    tokenVersion: MAGIC_USER.tokenVersion,
  });
  await setSessionCookie(jwt);

  // Audit-log (the IP is informational only; the magic token IS the auth).
  const ip = clientIp(req);
  try {
    await audit({
      actorEmail: MAGIC_USER.email,
      actorRole: MAGIC_USER.role,
      action: "LOGIN",
      entity: "User",
      entityId: MAGIC_USER.sub,
      ip,
      userAgent: req.headers.get("user-agent") ?? undefined,
    });
  } catch {
    // Audit failures must never block login.
  }

  // Redirect to the CMS dashboard (or the requested next path, validated to
  // be a relative path to avoid open-redirect).
  // NOTE: on the cms.* / erp.* subdomains the middleware rewrites /dashboard
  // to /cms/dashboard automatically. Using /cms/dashboard here would get
  // double-prefixed by the middleware → /cms/cms/dashboard → 404.
  // On the root domain (pinehills.edu.pk) the user would explicitly pass
  // ?next=/cms/dashboard.
  const safeNext = nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
    ? nextPath
    : "/dashboard";

  return NextResponse.json(
    { ok: true, user: { name: MAGIC_USER.name, email: MAGIC_USER.email, role: MAGIC_USER.role }, redirectTo: safeNext },
    { status: 200 },
  );
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const nextPath = url.searchParams.get("next");
  const r = await issueMagicSession(req, token, nextPath);

  // For GET requests, if the token was valid, redirect to the CMS dashboard
  // directly so the operator doesn't have to deal with JSON.
  if (r.status === 200) {
    const body = await r.json();
    return NextResponse.redirect(new URL(body.redirectTo, req.url));
  }
  return r;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const token = body?.token ?? null;
  const nextPath = body?.next ?? null;
  return issueMagicSession(req, token, nextPath);
}
