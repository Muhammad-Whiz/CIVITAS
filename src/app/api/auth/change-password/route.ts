/**
 * POST /api/auth/change-password
 *
 * Body: { currentPassword, newPassword }
 *
 * Self-service password change for ANY signed-in user (student,
 * faculty, admin). Calls getAuthUser() to identify the caller,
 * verifies `currentPassword` against the stored hash, then:
 *   - rejects if `newPassword === currentPassword`
 *   - hashes the new password (bcrypt cost 10)
 *   - updates User.passwordHash
 *   - bumps User.tokenVersion (invalidates ALL other sessions —
 *     the user must re-login on every other device)
 *   - sets a fresh session cookie for the new tokenVersion so the
 *     caller stays logged in on THIS device
 *   - audit-logs the change as PASSWORD_CHANGE
 *
 * The plaintext password (old or new) is NEVER logged. The audit
 * record only captures the actor and the fact that the change
 * happened.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import {
  getAuthUser,
  verifyPassword,
  hashPassword,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const schema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }
  const { currentPassword, newPassword } = parsed.data;

  if (currentPassword === newPassword) {
    return NextResponse.json(
      { error: "Please choose a different password." },
      { status: 400 },
    );
  }

  const row = await d1QuerySingle<{ id: string; email: string; name: string; role: string; passwordHash: string; tokenVersion: number }>(
    "SELECT id, email, name, role, passwordHash, tokenVersion FROM User WHERE id = ?",
    user.sub,
  );
  if (!row) {
    // Should never happen (getAuthUser already verified the row), but
    // be defensive against TOCTOU race conditions.
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const ok = await verifyPassword(currentPassword, row.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }

  let newHash: string;
  try {
    newHash = await hashPassword(newPassword);
  } catch {
    return NextResponse.json({ error: "Failed to hash new password." }, { status: 500 });
  }

  try {
    // tokenVersion + 1 invalidates EVERY JWT previously issued for
    // this user — including the one in the cookie on this device
    // (we'll issue a fresh one below to keep this session alive).
    await d1Exec(
      "UPDATE User SET passwordHash = ?, tokenVersion = tokenVersion + 1, updatedAt = ? WHERE id = ?",
      newHash,
      new Date().toISOString(),
      row.id,
    );
  } catch (e) {
    console.error("[change-password] failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to update password." }, { status: 500 });
  }

  // Issue a fresh JWT for the new tokenVersion so the caller stays
  // logged in on THIS device (their other devices are logged out).
  const newTokenVersion = row.tokenVersion + 1;
  const token = await createSessionToken({
    sub: row.id,
    email: row.email,
    name: row.name,
    role: row.role as never,
    tokenVersion: newTokenVersion,
  });
  await setSessionCookie(token);

  await audit({
    actorEmail: row.email,
    actorRole: row.role,
    action: "PASSWORD_CHANGE",
    entity: "User",
    entityId: row.id,
    after: {
      selfService: true,
      tokenVersionBumped: true,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    ok: true,
    message: "Password changed. All other sessions have been logged out.",
  });
}
