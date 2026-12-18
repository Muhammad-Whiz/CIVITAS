/**
 * Admin Student detail endpoints — GET / PATCH / DELETE.
 *
 * GET    /api/admin/students/[id]   — full detail (User + Student + recent
 *                                    FeeRecords + recent Applications + recent
 *                                    AuditLogs for this user).
 * PATCH  /api/admin/students/[id]   — update Student + User fields.
 * DELETE /api/admin/students/[id]   — soft delete (isActive=false +
 *                                    status='DROPPED'). Audit history preserved.
 *
 * RBAC: SUPER_ADMIN | ADMISSIONS_ADMIN. Every mutation audit-logged.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STUDENT_ROLES: Role[] = ["SUPER_ADMIN", "ADMISSIONS_ADMIN"];

type StudentDetailRow = {
  id: string;
  userId: string;
  rollNo: string;
  programSlug: string;
  programName: string;
  semester: number;
  section: string;
  status: string;
  cnic: string | null;
  phone: string | null;
  guardianName: string | null;
  admissionDate: string;
  name: string;
  email: string;
  role: string;
  isActive: number;
  tokenVersion: number;
  mfaEnabled: number;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type FeeRow = {
  id: string;
  challanNo: string;
  title: string;
  semester: number | null;
  amountDue: number;
  amountPaid: number;
  status: string;
  dueDate: string | null;
  paidAt: string | null;
  createdAt: string;
};

type AppRow = {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  program: string;
  status: string;
  createdAt: string;
};

type AuditRow = {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entity: string;
  entityId: string | null;
  before: string | null;
  after: string | null;
  ip: string | null;
  createdAt: string;
};

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STUDENT_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const student = await d1QuerySingle<StudentDetailRow>(
    `SELECT s.id, s.userId, s.rollNo, s.programSlug, s.programName, s.semester, s.section, s.status,
            s.cnic, s.phone, s.guardianName, s.admissionDate,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!student) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  const [fees, applications, auditLogs] = await Promise.all([
    d1Query<FeeRow>(
      `SELECT id, challanNo, title, semester, amountDue, amountPaid, status, dueDate, paidAt, createdAt
       FROM FeeRecord WHERE studentId = ? ORDER BY datetime(createdAt) DESC LIMIT 25`,
      student.id,
    ),
    d1Query<AppRow>(
      `SELECT id, referenceId, fullName, email, program, status, createdAt
       FROM Application WHERE email = ? ORDER BY datetime(createdAt) DESC LIMIT 25`,
      student.email,
    ),
    d1Query<AuditRow>(
      `SELECT id, actorEmail, actorRole, action, entity, entityId, before, after, ip, createdAt
       FROM AuditLog WHERE entityId = ? OR actorEmail = ?
       ORDER BY datetime(createdAt) DESC LIMIT 50`,
      student.userId,
      student.email,
    ),
  ]);

  return NextResponse.json({
    student: {
      ...student,
      isActive: fromBool(student.isActive),
      mfaEnabled: fromBool(student.mfaEnabled),
    },
    fees,
    applications,
    auditLogs,
  });
}

const patchSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  programSlug: z.string().min(2).max(80).optional(),
  programName: z.string().min(2).max(120).optional(),
  semester: z.coerce.number().int().min(1).max(12).optional(),
  section: z.string().min(1).max(10).optional(),
  status: z.enum(["ACTIVE", "FROZEN", "GRADUATED", "DROPPED"]).optional(),
  cnic: z.string().max(20).nullable().optional(),
  phone: z.string().max(30).nullable().optional(),
  guardianName: z.string().max(120).nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STUDENT_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const before = await d1QuerySingle<StudentDetailRow>(
    `SELECT s.id, s.userId, s.rollNo, s.programSlug, s.programName, s.semester, s.section, s.status,
            s.cnic, s.phone, s.guardianName, s.admissionDate,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!before) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }
  const d = parsed.data;

  const studentSets: string[] = [];
  const studentParams: unknown[] = [];
  if (d.programSlug !== undefined) {
    studentSets.push("programSlug = ?");
    studentParams.push(d.programSlug);
  }
  if (d.programName !== undefined) {
    studentSets.push("programName = ?");
    studentParams.push(d.programName);
  }
  if (d.semester !== undefined) {
    studentSets.push("semester = ?");
    studentParams.push(d.semester);
  }
  if (d.section !== undefined) {
    studentSets.push("section = ?");
    studentParams.push(d.section);
  }
  if (d.status !== undefined) {
    studentSets.push("status = ?");
    studentParams.push(d.status);
  }
  if (d.cnic !== undefined) {
    studentSets.push("cnic = ?");
    studentParams.push(d.cnic);
  }
  if (d.phone !== undefined) {
    studentSets.push("phone = ?");
    studentParams.push(d.phone);
  }
  if (d.guardianName !== undefined) {
    studentSets.push("guardianName = ?");
    studentParams.push(d.guardianName);
  }
  const userSets: string[] = [];
  const userParams: unknown[] = [];
  if (d.name !== undefined) {
    userSets.push("name = ?");
    userParams.push(d.name);
  }
  if (d.isActive !== undefined) {
    userSets.push("isActive = ?");
    userParams.push(toBool(d.isActive));
  }
  if (userSets.length > 0) {
    userSets.push("updatedAt = ?");
    userParams.push(new Date().toISOString());
  }

  try {
    if (studentSets.length > 0) {
      await d1Exec(
        `UPDATE Student SET ${studentSets.join(", ")} WHERE id = ?`,
        ...studentParams,
        id,
      );
    }
    if (userSets.length > 0) {
      await d1Exec(
        `UPDATE User SET ${userSets.join(", ")} WHERE id = ?`,
        ...userParams,
        before.userId,
      );
    }
  } catch (e) {
    console.error("[students/update] failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to update student record." }, { status: 500 });
  }

  const after = await d1QuerySingle<StudentDetailRow>(
    `SELECT s.id, s.userId, s.rollNo, s.programSlug, s.programName, s.semester, s.section, s.status,
            s.cnic, s.phone, s.guardianName, s.admissionDate,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "Student",
    entityId: id,
    before: {
      name: before.name,
      programSlug: before.programSlug,
      programName: before.programName,
      semester: before.semester,
      section: before.section,
      status: before.status,
      cnic: before.cnic,
      phone: before.phone,
      guardianName: before.guardianName,
      isActive: fromBool(before.isActive),
    },
    after: after
      ? {
          name: after.name,
          programSlug: after.programSlug,
          programName: after.programName,
          semester: after.semester,
          section: after.section,
          status: after.status,
          cnic: after.cnic,
          phone: after.phone,
          guardianName: after.guardianName,
          isActive: fromBool(after.isActive),
        }
      : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    student: after ? { ...after, isActive: fromBool(after.isActive), mfaEnabled: fromBool(after.mfaEnabled) } : null,
  });
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STUDENT_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const before = await d1QuerySingle<{ id: string; userId: string; rollNo: string; status: string; isActive: number; name: string; email: string }>(
    `SELECT s.id, s.userId, s.rollNo, s.status, u.name, u.email, u.isActive
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!before) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  // Soft delete: keep both rows, just deactivate the user and mark the
  // Student row as DROPPED. This preserves the audit trail and lets us
  // restore the account later (unlike a real row DELETE which would
  // cascade to FeeRecord / Enrollment / StudentDocument etc.).
  try {
    await d1Exec(
      "UPDATE User SET isActive = 0, updatedAt = ? WHERE id = ?",
      new Date().toISOString(),
      before.userId,
    );
    await d1Exec("UPDATE Student SET status = 'DROPPED' WHERE id = ?", id);
  } catch (e) {
    console.error("[students/delete] failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to soft-delete student." }, { status: 500 });
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Student",
    entityId: id,
    before: {
      rollNo: before.rollNo,
      status: before.status,
      isActive: fromBool(before.isActive),
      name: before.name,
      email: before.email,
    },
    after: { status: "DROPPED", isActive: false },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
