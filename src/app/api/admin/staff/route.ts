/**
 * Admin Staff CRUD — list + create.
 *
 * GET  /api/admin/staff?search=&department=&role=&page=1&pageSize=20
 * POST /api/admin/staff   { email, name, employeeId, designation, department,
 *   qualification?, role, password? }
 *
 * RBAC: SUPER_ADMIN | ACADEMIC_ADMIN. Every action audit-logged.
 * A "staff" is a User record + a Staff record, created together.
 * If `password` is omitted, a 12-char CSPRNG password is generated
 * and returned in the response so the admin can share it with the
 * staff member. The plaintext password is NEVER stored and NEVER logged.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool } from "@/lib/d1";
import { requireRole, hashPassword, type Role } from "@/lib/auth";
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

const listSchema = z.object({
  search: z.string().max(120).optional(),
  department: z.string().max(80).optional(),
  role: z.string().max(20).optional(),
  page: z.coerce.number().int().min(1).max(500).optional(),
  pageSize: z.coerce.number().int().min(1).max(200).optional(),
});

type StaffListRow = {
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
  lastLoginAt: string | null;
};

export async function GET(req: NextRequest) {
  const guard = await requireRole(STAFF_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const url = new URL(req.url);
  const parsed = listSchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });
  }

  const page = parsed.data.page ?? 1;
  const pageSize = parsed.data.pageSize ?? 20;
  const offset = (page - 1) * pageSize;

  const where: string[] = [];
  const params: unknown[] = [];
  if (parsed.data.search) {
    where.push("(LOWER(u.email) LIKE ? OR LOWER(u.name) LIKE ? OR LOWER(s.employeeId) LIKE ? OR LOWER(s.designation) LIKE ?)");
    const q = `%${parsed.data.search.toLowerCase()}%`;
    params.push(q, q, q, q);
  }
  if (parsed.data.department) {
    where.push("s.department = ?");
    params.push(parsed.data.department);
  }
  if (parsed.data.role) {
    where.push("u.role = ?");
    params.push(parsed.data.role);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await d1Query<StaffListRow>(
    `SELECT s.id, s.userId, s.employeeId, s.designation, s.department, s.qualification,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.lastLoginAt
     FROM Staff s
     LEFT JOIN User u ON u.id = s.userId
     ${whereSql}
     ORDER BY s.department ASC, s.employeeId ASC
     LIMIT ? OFFSET ?`,
    ...params,
    pageSize,
    offset,
  );

  const totalRow = await d1QuerySingle<{ count: number }>(
    `SELECT COUNT(*) as count FROM Staff s LEFT JOIN User u ON u.id = s.userId ${whereSql}`,
    ...params,
  );

  const data = rows.map((r) => ({
    ...r,
    isActive: fromBool(r.isActive),
    hasActiveSession: fromBool(r.isActive) && !!r.lastLoginAt,
  }));

  return NextResponse.json({
    data,
    total: totalRow ? Number(totalRow.count) : 0,
    page,
    pageSize,
  });
}

const createSchema = z.object({
  email: z.string().email().max(200),
  name: z.string().min(2).max(120),
  employeeId: z.string().min(2).max(40),
  designation: z.string().min(2).max(120),
  department: z.string().min(2).max(80),
  qualification: z.string().max(200).optional(),
  role: z.enum(STAFF_ASSIGNABLE_ROLES),
  password: z.string().min(8).max(128).optional(),
});

export async function POST(req: NextRequest) {
  const guard = await requireRole(STAFF_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid staff data.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }
  const d = parsed.data;

  // Only SUPER_ADMIN can create other SUPER_ADMINs (defense in depth).
  if (d.role === "SUPER_ADMIN" && guard.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may create other Super Admin accounts." },
      { status: 403 },
    );
  }

  const emailTaken = await d1QuerySingle<{ id: string }>(
    "SELECT id FROM User WHERE email = ?",
    d.email.toLowerCase().trim(),
  );
  if (emailTaken) {
    return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
  }
  const empTaken = await d1QuerySingle<{ id: string }>(
    "SELECT id FROM Staff WHERE employeeId = ?",
    d.employeeId.trim(),
  );
  if (empTaken) {
    return NextResponse.json({ error: "A staff member with this employee ID already exists." }, { status: 409 });
  }

  const password = d.password ?? crypto.randomUUID().replace(/-/g, "").slice(0, 12);

  let passwordHash: string;
  try {
    passwordHash = await hashPassword(password);
  } catch {
    return NextResponse.json({ error: "Failed to hash password." }, { status: 500 });
  }

  const userId = genId("usr-");
  const staffId = genId("stf-");
  const now = new Date().toISOString();

  try {
    await d1Exec(
      `INSERT INTO User (id, email, passwordHash, name, role, isActive, tokenVersion, mfaEnabled, lastLoginAt, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, 1, 0, 0, NULL, ?, ?)`,
      userId,
      d.email.toLowerCase().trim(),
      passwordHash,
      d.name.trim(),
      d.role,
      now,
      now,
    );
    await d1Exec(
      `INSERT INTO Staff (id, userId, employeeId, designation, department, qualification)
       VALUES (?, ?, ?, ?, ?, ?)`,
      staffId,
      userId,
      d.employeeId.trim(),
      d.designation,
      d.department,
      d.qualification ?? null,
    );
  } catch (e) {
    console.error("[staff/create] insert failed", e instanceof Error ? e.message : String(e));
    await d1Exec("DELETE FROM User WHERE id = ?", userId);
    return NextResponse.json({ error: "Failed to create staff record." }, { status: 500 });
  }

  const created = await d1QuerySingle<StaffListRow>(
    `SELECT s.id, s.userId, s.employeeId, s.designation, s.department, s.qualification,
            u.name, u.email, u.role, u.isActive, u.tokenVersion, u.lastLoginAt
     FROM Staff s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    staffId,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Staff",
    entityId: staffId,
    after: {
      userId,
      email: d.email,
      name: d.name,
      employeeId: d.employeeId,
      designation: d.designation,
      department: d.department,
      qualification: d.qualification ?? null,
      role: d.role,
      passwordSource: d.password ? "admin-supplied" : "auto-generated",
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json(
    {
      staff: created ? { ...created, isActive: fromBool(created.isActive) } : null,
      generatedPassword: d.password ? null : password,
    },
    { status: 201 },
  );
}
