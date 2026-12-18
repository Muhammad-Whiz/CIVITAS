/**
 * Admin Staff detail endpoints — GET / PATCH / DELETE.
 *
 * GET    /api/admin/staff/[id]   — full detail (User + Staff + recent AuditLogs).
 * PATCH  /api/admin/staff/[id]   — update Staff + User fields including role.
 * DELETE /api/admin/staff/[id]   — soft delete (isActive=false). Audit preserved.
 *
 * RBAC: SUPER_ADMIN | ACADEMIC_ADMIN.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STAFF_ROLES: Role[] = ["SUPER_ADMIN", "ACADEMIC_ADMIN"];

const STAFF_ASSIGNABLE_ROLES = [
  "FACULTY",
  "CONTENT_EDITOR",
  "ACADEMIC_ADMIN",
  "FINANCE_ADMIN",
  "ADMISSIONS_ADMIN",
  "SUPER_ADMIN",
] as const;

type StaffDetailRow = {
  id: string;
  userId: string;
  employeeId: string;
  designation: string;
  department: string;
  qualification: string | null;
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
  const guard = await requireRole(STAFF_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const staff = await d1QuerySingle<StaffDetailRow>(
    `SELECT s.id, s.userId, s.employeeId, s.designation, s.department, s.qualification,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!staff) {
    return NextResponse.json({ error: "Staff not found." }, { status: 404 });
  }

  const auditLogs = await d1Query<AuditRow>(
    `SELECT id, actorEmail, actorRole, action, entity, entityId, before, after, ip, createdAt
     FROM AuditLog WHERE entityId = ? OR actorEmail = ?
     ORDER BY datetime(createdAt) DESC LIMIT 50`,
    staff.userId,
    staff.email,
  );

  return NextResponse.json({
    staff: {
      ...staff,
      isActive: fromBool(staff.isActive),
      mfaEnabled: fromBool(staff.mfaEnabled),
    },
    auditLogs,
  });
}

const patchSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  designation: z.string().min(2).max(120).optional(),
  department: z.string().min(2).max(80).optional(),
  qualification: z.string().max(200).nullable().optional(),
  role: z.enum(STAFF_ASSIGNABLE_ROLES).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STAFF_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const before = await d1QuerySingle<StaffDetailRow>(
    `SELECT s.id, s.userId, s.employeeId, s.designation, s.department, s.qualification,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!before) {
    return NextResponse.json({ error: "Staff not found." }, { status: 404 });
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

  // Only SUPER_ADMIN can promote/demote to SUPER_ADMIN.
  if (d.role === "SUPER_ADMIN" && guard.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may assign the Super Admin role." },
      { status: 403 },
    );
  }

  const staffSets: string[] = [];
  const staffParams: unknown[] = [];
  if (d.designation !== undefined) {
    staffSets.push("designation = ?");
    staffParams.push(d.designation);
  }
  if (d.department !== undefined) {
    staffSets.push("department = ?");
    staffParams.push(d.department);
  }
  if (d.qualification !== undefined) {
    staffSets.push("qualification = ?");
    staffParams.push(d.qualification);
  }

  const userSets: string[] = [];
  const userParams: unknown[] = [];
  if (d.name !== undefined) {
    userSets.push("name = ?");
    userParams.push(d.name);
  }
  if (d.role !== undefined) {
    userSets.push("role = ?");
    userParams.push(d.role);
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
    if (staffSets.length > 0) {
      await d1Exec(
        `UPDATE Staff SET ${staffSets.join(", ")} WHERE id = ?`,
        ...staffParams,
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
    console.error("[staff/update] failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to update staff record." }, { status: 500 });
  }

  const after = await d1QuerySingle<StaffDetailRow>(
    `SELECT s.id, s.userId, s.employeeId, s.designation, s.department, s.qualification,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.mfaEnabled, u.lastLoginAt, u.createdAt, u.updatedAt
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "Staff",
    entityId: id,
    before: {
      name: before.name,
      designation: before.designation,
      department: before.department,
      qualification: before.qualification,
      role: before.role,
      isActive: fromBool(before.isActive),
    },
    after: after
      ? {
          name: after.name,
          designation: after.designation,
          department: after.department,
          qualification: after.qualification,
          role: after.role,
          isActive: fromBool(after.isActive),
        }
      : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    staff: after ? { ...after, isActive: fromBool(after.isActive), mfaEnabled: fromBool(after.mfaEnabled) } : null,
  });
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const guard = await requireRole(STAFF_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const before = await d1QuerySingle<{ id: string; userId: string; employeeId: string; name: string; email: string; role: string; isActive: number }>(
    `SELECT s.id, s.userId, s.employeeId, u.name, u.email, u.role, u.isActive
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    id,
  );
  if (!before) {
    return NextResponse.json({ error: "Staff not found." }, { status: 404 });
  }

  // Defense in depth: don't let a SUPER_ADMIN deactivate their OWN account
  // through this route (they could lock themselves out of the CMS).
  if (before.userId === guard.user.sub) {
    return NextResponse.json(
      { error: "You cannot deactivate your own account through this route." },
      { status: 400 },
    );
  }
  // Only SUPER_ADMIN can deactivate other SUPER_ADMINs.
  if (before.role === "SUPER_ADMIN" && guard.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may deactivate other Super Admin accounts." },
      { status: 403 },
    );
  }

  try {
    await d1Exec(
      "UPDATE User SET isActive = 0, updatedAt = ? WHERE id = ?",
      new Date().toISOString(),
      before.userId,
    );
  } catch (e) {
    console.error("[staff/delete] failed", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Failed to deactivate staff." }, { status: 500 });
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Staff",
    entityId: id,
    before: {
      employeeId: before.employeeId,
      name: before.name,
      email: before.email,
      role: before.role,
      isActive: fromBool(before.isActive),
    },
    after: { isActive: false },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
