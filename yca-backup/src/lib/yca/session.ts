import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Admin session: an HMAC-SHA256 signed cookie.
 *
 * Cookie value format:  base64url(JSON payload) + "." + base64url(HMAC)
 * Payload:              { role: "admin", exp: <unix seconds> }
 * Secret:               process.env.SESSION_SECRET (never logged, never
 *                       hardcoded — a missing/weak secret fails closed).
 * Expiry:               8 hours, enforced both by payload `exp` and by
 *                       the cookie's Max-Age.
 */

export const SESSION_COOKIE = "yca_admin_session";
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60; // 8 hours

interface SessionPayload {
  role: string;
  exp: number;
}

function secret(): string {
  const s = process.env.SESSION_SECRET?.trim();
  if (!s || s.length < 32) {
    throw new Error(
      "SESSION_SECRET is missing or too short (need >= 32 chars).",
    );
  }
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

/** Build a fresh signed session token valid for SESSION_MAX_AGE_SECONDS. */
export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
    } satisfies SessionPayload),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** Verify a session token. Returns the payload when valid, null otherwise. */
export function verifySessionToken(
  token: string | undefined | null,
): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!payload || !signature) return null;

  const expected = Buffer.from(sign(payload), "base64url");
  const received = Buffer.from(signature, "base64url");
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;
    if (parsed.role !== "admin" || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { role: parsed.role, exp: parsed.exp };
  } catch {
    return null;
  }
}

/** Extract the session token from an incoming request, if present. */
export function sessionFromRequest(req: NextRequest): string | undefined {
  return req.cookies.get(SESSION_COOKIE)?.value;
}

export function isAdminRequest(req: NextRequest): boolean {
  return verifySessionToken(sessionFromRequest(req)) !== null;
}

/**
 * Route-handler guard. Returns a 401 NextResponse when the caller has no
 * valid admin session, otherwise null so the handler can proceed.
 */
export function guardAdmin(req: NextRequest): NextResponse | null {
  if (isAdminRequest(req)) return null;
  return NextResponse.json(
    { ok: false, error: "Unauthorized. Please sign in again." },
    { status: 401 },
  );
}

/** Constant-time string comparison (both sides hashed first). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}
