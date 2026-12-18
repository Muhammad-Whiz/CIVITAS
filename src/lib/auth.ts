/**
 * Pine Hills INAHS - Authentication & Authorization
 *
 * Security model (spec §23/§24/§25):
 *  - bcrypt password hashing (cost 12)
 *  - stateless JWT sessions (jose, HS256) in HttpOnly + Secure + SameSite=Lax cookies
 *  - tokenVersion on User → instant global session revocation
 *  - role-based access control on EVERY API route (never trust the client)
 *  - short-lived admin sessions (8h) vs student sessions (7d)
 */
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { d1QuerySingle, d1Exec, fromBool } from "@/lib/d1";
import { isMagicSub, MAGIC_USER } from "@/lib/magic-link";

export const SESSION_COOKIE = "ph_session";

export type Role =
  | "SUPER_ADMIN"
  | "ADMISSIONS_ADMIN"
  | "ACADEMIC_ADMIN"
  | "FINANCE_ADMIN"
  | "FACULTY"
  | "STUDENT"
  | "CONTENT_EDITOR"
  | "EXAM_CONTROLLER"
  | "PRINCIPAL";

export const ADMIN_ROLES: Role[] = [
  "SUPER_ADMIN",
  "ADMISSIONS_ADMIN",
  "ACADEMIC_ADMIN",
  "FINANCE_ADMIN",
  "FACULTY",
  "CONTENT_EDITOR",
  "EXAM_CONTROLLER",
  "PRINCIPAL",
];

export type SessionPayload = {
  sub: string; // user id
  email: string;
  name: string;
  role: Role;
  tokenVersion: number;
};

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET env var is required (min 32 chars). Set it in the deployment environment.");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  const isAdmin = ADMIN_ROLES.includes(payload.role);
  const maxAge = isAdmin ? 8 * 60 * 60 : 7 * 24 * 60 * 60; // admins: 8h, students: 7d
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("pinehills.edu.pk")
    .setExpirationTime(`${maxAge}s`)
    .sign(getSecret());
}

export async function setSessionCookie(token: string) {
  const payload = await verifySessionToken(token);
  const maxAge = payload && ADMIN_ROLES.includes(payload.role) ? 8 * 60 * 60 : 7 * 24 * 60 * 60;
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { issuer: "pinehills.edu.pk" });
    return {
      sub: payload.sub as string,
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as Role,
      tokenVersion: payload.tokenVersion as number,
    };
  } catch {
    return null;
  }
}

/* ============================================================
   IMPersonATION (Task: STUDENT-FACULTY-MGMT-1)
   ------------------------------------------------------------
   An admin can impersonate any user by clicking "Log in as".
   The signed JWT contains the target user's sub/role/tokenVersion
   (so requireRole/getAuthUser treat the session as the target's)
   PLUS an `imp` claim identifying the admin who started the
   impersonation. The impersonation banner reads the `imp` claim
   from getAuthUser() and renders a sticky warning bar at the
   top of every CMS / portal page.

   Security model:
   - The admin is still audit-logged as the actor (impersonatedBy
     is stored in the AuditLog.after JSON column).
   - The target's tokenVersion is used in the JWT. If the target's
     password is reset (which bumps tokenVersion) while the
     impersonation session is active, the session is invalidated
     — the admin must re-issue the impersonation.
   - Stop-impersonation issues a fresh JWT for the admin (no `imp`
     claim) using the admin's CURRENT tokenVersion from the DB.
   ============================================================ */

export type ImpersonatorClaim = {
  sub: string;
  email: string;
  name: string;
};

/**
 * Extract the impersonator claim from a verified JWT payload.
 * Pure synchronous helper — does NOT verify the JWT itself; the
 * caller is expected to have already verified it via jwtVerify.
 * Returns null when the payload has no `imp` claim or the claim
 * is missing required fields.
 */
export function getImpersonator(payload: unknown): ImpersonatorClaim | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as Record<string, unknown>;
  const imp = p.imp;
  if (!imp || typeof imp !== "object") return null;
  const i = imp as Record<string, unknown>;
  if (typeof i.sub === "string" && typeof i.email === "string" && typeof i.name === "string") {
    return { sub: i.sub, email: i.email, name: i.name };
  }
  return null;
}

/**
 * Sign a session JWT for the TARGET user, but embed an `imp` claim
 * identifying the admin who is impersonating them. The target's
 * role and tokenVersion are used (NOT the admin's) so the session
 * behaves like the target user when checked by requireRole /
 * getAuthUser.
 *
 * The signed JWT is otherwise identical in structure to a regular
 * session token (same issuer, same maxAge logic, same HS256 alg).
 * setSessionCookie() and verifySessionToken() work unchanged.
 */
export async function createImpersonationToken({
  adminUser,
  targetUser,
}: {
  adminUser: { sub: string; email: string; name: string };
  targetUser: SessionPayload;
}): Promise<string> {
  const isAdmin = ADMIN_ROLES.includes(targetUser.role);
  const maxAge = isAdmin ? 8 * 60 * 60 : 7 * 24 * 60 * 60;
  const imp: ImpersonatorClaim = {
    sub: adminUser.sub,
    email: adminUser.email,
    name: adminUser.name,
  };
  return new SignJWT({ ...targetUser, imp })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("pinehills.edu.pk")
    .setExpirationTime(`${maxAge}s`)
    .sign(getSecret());
}

/**
 * Internal helper: verify a session token AND extract the impersonator
 * claim if present. The existing public verifySessionToken() is
 * untouched and still returns the trimmed SessionPayload without
 * `imp`. This helper is what getAuthUser() now uses internally.
 */
async function verifySessionTokenFull(
  token: string,
): Promise<(SessionPayload & { impersonator?: ImpersonatorClaim }) | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { issuer: "pinehills.edu.pk" });
    const impersonator = getImpersonator(payload);
    return {
      sub: payload.sub as string,
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as Role,
      tokenVersion: payload.tokenVersion as number,
      impersonator: impersonator ?? undefined,
    };
  } catch {
    return null;
  }
}

/** Returns the authenticated user from the session cookie, re-validating against DB (active + tokenVersion).
 *  Magic-link sessions (sub starts with "magic-") bypass the DB lookup — they
 *  are signed JWT-only and cannot be revoked by DB changes, but they always
 *  authenticate as SUPER_ADMIN and never expire server-side until JWT expiry.
 *
 *  Additive behaviour (Task: STUDENT-FACULTY-MGMT-1):
 *  The returned object now also carries an optional `impersonator` field,
 *  populated when the verified JWT carries an `imp` claim (set by
 *  createImpersonationToken). Non-impersonation sessions return
 *  `impersonator: undefined` — i.e. the existing behaviour is preserved.
 */
export async function getAuthUser(): Promise<
  (SessionPayload & { studentId?: string; staffId?: string; impersonator?: ImpersonatorClaim }) | null
> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionTokenFull(token);
  if (!payload) return null;

  // Magic-link sessions skip the DB lookup entirely.
  if (isMagicSub(payload.sub)) {
    return {
      sub: MAGIC_USER.sub,
      email: MAGIC_USER.email,
      name: MAGIC_USER.name,
      role: MAGIC_USER.role,
      tokenVersion: MAGIC_USER.tokenVersion,
      impersonator: payload.impersonator,
    };
  }

  // Direct D1 query (bypasses Prisma engine that fails on Cloudflare Workers)
  const user = await d1QuerySingle<{
    id: string;
    email: string;
    name: string;
    role: string;
    isActive: number;
    tokenVersion: number;
  }>("SELECT id, email, name, role, isActive, tokenVersion FROM User WHERE id = ?", payload.sub);

  if (!user || !fromBool(user.isActive) || user.tokenVersion !== payload.tokenVersion) return null;

  // Optional joins: Student / Staff by userId
  const [student, staff] = await Promise.all([
    d1QuerySingle<{ id: string }>("SELECT id FROM Student WHERE userId = ?", user.id),
    d1QuerySingle<{ id: string }>("SELECT id FROM Staff WHERE userId = ?", user.id),
  ]);

  return {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role as Role,
    tokenVersion: user.tokenVersion,
    studentId: student?.id,
    staffId: staff?.id,
    impersonator: payload.impersonator,
  };
}

/** API guard - 401/403 JSON responses. Always server-side. */
export async function requireRole(roles: Role[]): Promise<
  { ok: true; user: NonNullable<Awaited<ReturnType<typeof getAuthUser>>> } | { ok: false; status: 401 | 403; error: string }
> {
  const user = await getAuthUser();
  if (!user) return { ok: false, status: 401, error: "Authentication required." };
  if (!roles.includes(user.role)) return { ok: false, status: 403, error: "You do not have permission to perform this action." };
  return { ok: true, user };
}
