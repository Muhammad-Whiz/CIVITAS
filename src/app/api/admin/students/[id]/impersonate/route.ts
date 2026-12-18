/**
 * POST /api/admin/students/[id]/impersonate
 *
 * Admin clicks "Log in as this student". Returns a fresh JWT signed
 * for the student's User (sub=student.userId, role=STUDENT,
 * tokenVersion=student.tokenVersion) BUT with an extra `imp` claim
 * containing the admin's userId + email + name. Sets the session
 * cookie via setSessionCookie. The student's portal pages then
 * render for the admin.
 *
 * All impersonation sessions are audited as LOGIN events with
 * `after.impersonatedBy = adminEmail` so the audit trail clearly
 * shows that the admin (not the student) initiated the session.
 *
 * RBAC: SUPER_ADMIN | ADMISSIONS_ADMIN.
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

const STUDENT_ROLES: Role[] = ["SUPER_ADMIN", "ADMISSIONS_ADMIN"];

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STUDENT_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const student = await d1QuerySingle<{
    id: string;
    userId: string;
    rollNo: string;
    name: string;
    email: string;
    role: string;
    isActive: number;
    tokenVersion: number;
  }>(
    `SELECT s.id, s.userId, s.rollNo, u.name, u.email, u.role, u.isActive, u.tokenVersion
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!student) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }
  if (student.role !== "STUDENT") {
    return NextResponse.json(
      { error: "This user is not a STUDENT. Use the staff impersonation route instead." },
      { status: 400 },
    );
  }
  if (student.isActive !== 1) {
    return NextResponse.json({ error: "This student's account is deactivated." }, { status: 400 });
  }

  const targetUser: SessionPayload = {
    sub: student.userId,
    email: student.email,
    name: student.name,
    role: "STUDENT",
    tokenVersion: student.tokenVersion,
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
    console.error("[students/impersonate] sign failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to issue impersonation token." }, { status: 500 });
  }

  try {
    await setSessionCookie(token);
  } catch (e) {
    console.error("[students/impersonate] cookie failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to set session cookie." }, { status: 500 });
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "LOGIN",
    entity: "User",
    entityId: student.userId,
    after: {
      impersonatedBy: guard.user.email,
      impersonatorId: guard.user.sub,
      targetRole: "STUDENT",
      targetRollNo: student.rollNo,
      targetEmail: student.email,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    ok: true,
    redirectTo: "/portal/dashboard",
    target: {
      name: student.name,
      email: student.email,
      rollNo: student.rollNo,
      role: "STUDENT",
    },
    impersonator: adminUser,
  });
}
