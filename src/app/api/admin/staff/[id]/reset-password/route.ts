/**
 * POST /api/admin/staff/[id]/reset-password
 *
 * Body: { newPassword?: string }
 *
 * If `newPassword` is missing, generate a 12-char CSPRNG password.
 * Hash it (bcrypt cost 10), update the User's passwordHash, AND
 * bump tokenVersion (invalidates ALL the user's existing JWTs —
 * the staff member must re-login everywhere).
 *
 * The new plaintext password is returned to the admin so they can
 * share it with the staff member. It is NEVER stored in plaintext
 * and NEVER written to the AuditLog.
 *
 * RBAC: SUPER_ADMIN | ACADEMIC_ADMIN.
 * Defense-in-depth: only SUPER_ADMIN can reset another SUPER_ADMIN's
 * password.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, hashPassword, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STAFF_ROLES: Role[] = ["SUPER_ADMIN", "ACADEMIC_ADMIN"];

const schema = z.object({
  newPassword: z.string().min(8).max(128).optional(),
});

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STAFF_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const staff = await d1QuerySingle<{ id: string; userId: string; employeeId: string; name: string; email: string; role: string }>(
    `SELECT s.id, s.userId, s.employeeId, u.name, u.email, u.role
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!staff) {
    return NextResponse.json({ error: "Staff not found." }, { status: 404 });
  }

  // Defense in depth: only SUPER_ADMIN may reset another SUPER_ADMIN's password.
  if (staff.role === "SUPER_ADMIN" && guard.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may reset other Super Admin passwords." },
      { status: 403 },
    );
  }
  // Don't let a user reset their own password through this admin route
  // — they should use the self-service change-password endpoint instead
  // (which verifies their current password first).
  if (staff.userId === guard.user.sub) {
    return NextResponse.json(
      { error: "Use the change-password page to change your own password." },
      { status: 400 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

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
      staff.userId,
    );
  } catch (e) {
    console.error("[staff/reset-password] failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "PASSWORD_CHANGE",
    entity: "User",
    entityId: staff.userId,
    after: {
      target: "Staff",
      targetId: staff.id,
      employeeId: staff.employeeId,
      email: staff.email,
      role: staff.role,
      passwordSource: parsed.data.newPassword ? "admin-supplied" : "auto-generated",
      tokenVersionBumped: true,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    ok: true,
    newPassword,
    message: "Password reset. All the user's other sessions have been logged out.",
  });
}
