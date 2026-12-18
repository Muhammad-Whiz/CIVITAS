/**
 * POST /api/admin/staff/[id]/impersonate
 *
 * Admin clicks "Log in as this staff member". Returns a fresh JWT
 * signed for the staff's User (sub=staff.userId, role=staff.role,
 * tokenVersion=staff.tokenVersion) BUT with an extra `imp` claim
 * containing the admin's userId + email + name. Sets the session
 * cookie via setSessionCookie. The CMS (or portal) pages then
 * render for the admin as if they were the staff member.
 *
 * All impersonation sessions are audited as LOGIN events with
 * `after.impersonatedBy = adminEmail`.
 *
 * RBAC: SUPER_ADMIN | ACADEMIC_ADMIN.
 * Defense-in-depth: only SUPER_ADMIN may impersonate another SUPER_ADMIN.
 */
import { NextRequest, NextResponse } from "next/server";
import { d1QuerySingle } from "@/lib/d1";
import {
  requireRole,
  createImpersonationToken,
  setSessionCookie,
  type Role,
  type SessionPayload,
} from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STAFF_ROLES: Role[] = ["SUPER_ADMIN", "ACADEMIC_ADMIN"];

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STAFF_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const staff = await d1QuerySingle<{
    id: string;
    userId: string;
    employeeId: string;
    name: string;
    email: string;
    role: string;
    isActive: number;
    tokenVersion: number;
  }>(
    `SELECT s.id, s.userId, s.employeeId, u.name, u.email, u.role, u.isActive, u.tokenVersion
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!staff) {
    return NextResponse.json({ error: "Staff not found." }, { status: 404 });
  }
  if (staff.isActive !== 1) {
    return NextResponse.json({ error: "This staff member's account is deactivated." }, { status: 400 });
  }
  // Only SUPER_ADMIN may impersonate another SUPER_ADMIN.
  if (staff.role === "SUPER_ADMIN" && guard.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may impersonate other Super Admins." },
      { status: 403 },
    );
  }
  // Don't allow impersonating yourself through this route — pointless
  // and confuses the audit trail.
  if (staff.userId === guard.user.sub) {
    return NextResponse.json(
      { error: "You are already signed in as yourself." },
      { status: 400 },
    );
  }

  const targetUser: SessionPayload = {
    sub: staff.userId,
    email: staff.email,
    name: staff.name,
    role: staff.role as Role,
    tokenVersion: staff.tokenVersion,
  };

  const adminUser = {
    sub: guard.user.sub,
    email: guard.user.email,
    name: guard.user.name,
  };

  let token: string;
  try {
    token = await createImpersonationToken({ adminUser, targetUser });
  } catch (e) {
    console.error("[staff/impersonate] sign failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to issue impersonation token." }, { status: 500 });
  }

  try {
    await setSessionCookie(token);
  } catch (e) {
    console.error("[staff/impersonate] cookie failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to set session cookie." }, { status: 500 });
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "LOGIN",
    entity: "User",
    entityId: staff.userId,
    after: {
      impersonatedBy: guard.user.email,
      impersonatorId: guard.user.sub,
      targetRole: staff.role,
      targetEmployeeId: staff.employeeId,
      targetEmail: staff.email,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  // If the target's role is an admin role, send them to the CMS dashboard.
  // Otherwise, send them to the student portal (e.g. a FACULTY member
  // would still want to see the portal-style page; the CMS layout's RBAC
  // check decides where they actually land).
  const targetIsAdmin =
    staff.role === "SUPER_ADMIN" ||
    staff.role === "ADMISSIONS_ADMIN" ||
    staff.role === "ACADEMIC_ADMIN" ||
    staff.role === "FINANCE_ADMIN" ||
    staff.role === "CONTENT_EDITOR" ||
    staff.role === "FACULTY";

  return NextResponse.json({
    ok: true,
    redirectTo: targetIsAdmin ? "/cms/dashboard" : "/portal/dashboard",
    target: {
      name: staff.name,
      email: staff.email,
      employeeId: staff.employeeId,
      role: staff.role,
    },
    impersonator: adminUser,
  });
}
