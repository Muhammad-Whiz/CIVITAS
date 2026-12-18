/**
 * POST /api/admin/students/[id]/reset-password
 *
 * Body: { newPassword?: string }
 *
 * If `newPassword` is missing, generate a 12-char CSPRNG password.
 * Hash it (bcrypt cost 10), update the User's passwordHash, AND
 * bump tokenVersion (invalidates ALL the user's existing JWTs —
 * the student must re-login everywhere).
 *
 * The new plaintext password is returned to the admin so they can
 * share it with the student. It is NEVER stored in plaintext and
 * NEVER written to the AuditLog. We only audit that the password
 * was changed, by whom, and whether it was admin-supplied or
 * auto-generated.
 *
 * RBAC: SUPER_ADMIN | ADMISSIONS_ADMIN.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, hashPassword, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STUDENT_ROLES: Role[] = ["SUPER_ADMIN", "ADMISSIONS_ADMIN"];

const schema = z.object({
  newPassword: z.string().min(8).max(128).optional(),
});

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STUDENT_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const student = await d1QuerySingle<{ id: string; userId: string; rollNo: string; name: string; email: string }>(
    `SELECT s.id, s.userId, s.rollNo, u.name, u.email
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!student) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  // 12 hex chars = ~48 bits of CSPRNG entropy. Generated from crypto.randomUUID,
  // which on Cloudflare Workers uses the platform CSPRNG.
  const newPassword = parsed.data.newPassword ?? crypto.randomUUID().replace(/-/g, "").slice(0, 12);

  let hash: string;
  try {
    hash = await hashPassword(newPassword);
  } catch {
    return NextResponse.json({ error: "Failed to hash password." }, { status: 500 });
  }

  try {
    // Bumping tokenVersion invalidates every JWT previously issued for
    // this user — they're logged out of every device they had a session on.
    await d1Exec(
      "UPDATE User SET passwordHash = ?, tokenVersion = tokenVersion + 1, updatedAt = ? WHERE id = ?",
      hash,
      new Date().toISOString(),
      student.userId,
    );
  } catch (e) {
    console.error("[students/reset-password] failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "PASSWORD_CHANGE",
    entity: "User",
    entityId: student.userId,
    after: {
      target: "Student",
      targetId: student.id,
      rollNo: student.rollNo,
      email: student.email,
      passwordSource: parsed.data.newPassword ? "admin-supplied" : "auto-generated",
      // Never log the plaintext password or the bcrypt hash.
      tokenVersionBumped: true,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    ok: true,
    newPassword,
    // Returned so the admin can share it with the student. NEVER
    // stored anywhere in plaintext.
    message: "Password reset. All the user's other sessions have been logged out.",
  });
}
