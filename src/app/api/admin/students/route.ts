/**
 * Admin Student CRUD — list + create.
 *
 * GET  /api/admin/students?search=&program=&status=&page=1&pageSize=20
 * POST /api/admin/students  { email, name, rollNo, programSlug, programName,
 *   semester, section, cnic?, phone?, guardianName?, password?, sendEmail? }
 *
 * RBAC: SUPER_ADMIN | ADMISSIONS_ADMIN. Every action audit-logged.
 * A "student" is a User record + a Student record, created together.
 * If `password` is omitted, a 12-char CSPRNG password is generated
 * and returned in the response so the admin can share it with the
 * student. The plaintext password is NEVER stored and NEVER logged.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool } from "@/lib/d1";
import { requireRole, hashPassword, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STUDENT_ROLES: Role[] = ["SUPER_ADMIN", "ADMISSIONS_ADMIN"];

const listSchema = z.object({
  search: z.string().max(120).optional(),
  program: z.string().max(80).optional(),
  status: z.string().max(20).optional(),
  page: z.coerce.number().int().min(1).max(500).optional(),
  pageSize: z.coerce.number().int().min(1).max(200).optional(),
});

type StudentListRow = {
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
  isActive: number;
  tokenVersion: number;
  lastLoginAt: string | null;
};

export async function GET(req: NextRequest) {
  const guard = await requireRole(STUDENT_ROLES);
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
    where.push("(LOWER(u.email) LIKE ? OR LOWER(u.name) LIKE ? OR LOWER(s.rollNo) LIKE ?)");
    const q = `%${parsed.data.search.toLowerCase()}%`;
    params.push(q, q, q);
  }
  if (parsed.data.program) {
    where.push("s.programSlug = ?");
    params.push(parsed.data.program);
  }
  if (parsed.data.status) {
    where.push("s.status = ?");
    params.push(parsed.data.status);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await d1Query<StudentListRow>(
    `SELECT s.id, s.userId, s.rollNo, s.programSlug, s.programName,
            s.semester, s.section, s.status, s.cnic, s.phone, s.guardianName,
            s.admissionDate, u.name, u.email, u.isActive, u.tokenVersion, u.lastLoginAt
     FROM Student s
     LEFT JOIN User u ON u.id = s.userId
     ${whereSql}
     ORDER BY datetime(s.admissionDate) DESC, s.rollNo ASC
     LIMIT ? OFFSET ?`,
    ...params,
    pageSize,
    offset,
  );

  const totalRow = await d1QuerySingle<{ count: number }>(
    `SELECT COUNT(*) as count FROM Student s LEFT JOIN User u ON u.id = s.userId ${whereSql}`,
    ...params,
  );

  const data = rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    rollNo: r.rollNo,
    programSlug: r.programSlug,
    programName: r.programName,
    semester: r.semester,
    section: r.section,
    status: r.status,
    cnic: r.cnic,
    phone: r.phone,
    guardianName: r.guardianName,
    admissionDate: r.admissionDate,
    name: r.name,
    email: r.email,
    isActive: fromBool(r.isActive),
    // Sessions are stateless JWTs; "hasActiveSession" is inferred as
    // "user is active AND has logged in at least once". The JWT itself
    // cannot be inspected server-side without the cookie, so this is
    // an approximation for the UI.
    hasActiveSession: fromBool(r.isActive) && !!r.lastLoginAt,
    lastLoginAt: r.lastLoginAt,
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
  rollNo: z.string().min(2).max(40),
  programSlug: z.string().min(2).max(80),
  programName: z.string().min(2).max(120),
  semester: z.coerce.number().int().min(1).max(12).default(1),
  section: z.string().min(1).max(10).default("A"),
  status: z.enum(["ACTIVE", "FROZEN", "GRADUATED", "DROPPED"]).default("ACTIVE"),
  cnic: z.string().max(20).optional(),
  phone: z.string().max(30).optional(),
  guardianName: z.string().max(120).optional(),
  password: z.string().min(8).max(128).optional(),
  sendEmail: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const guard = await requireRole(STUDENT_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid student data.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }
  const d = parsed.data;

  // Uniqueness pre-flight (email + rollNo).
  const emailTaken = await d1QuerySingle<{ id: string }>(
    "SELECT id FROM User WHERE email = ?",
    d.email.toLowerCase().trim(),
  );
  if (emailTaken) {
    return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
  }
  const rollTaken = await d1QuerySingle<{ id: string }>(
    "SELECT id FROM Student WHERE rollNo = ?",
    d.rollNo.trim(),
  );
  if (rollTaken) {
    return NextResponse.json({ error: "A student with this roll number already exists." }, { status: 409 });
  }

  // Generate a 12-char CSPRNG password if the admin didn't supply one.
  // crypto.randomUUID() yields 36 chars including dashes; we strip
  // dashes and slice to 12 — that's 12 hex chars = ~48 bits of entropy.
  const password = d.password ?? crypto.randomUUID().replace(/-/g, "").slice(0, 12);

  let passwordHash: string;
  try {
    passwordHash = await hashPassword(password);
  } catch {
    return NextResponse.json({ error: "Failed to hash password." }, { status: 500 });
  }

  const userId = genId("usr-");
  const studentId = genId("std-");
  const now = new Date().toISOString();

  try {
    await d1Exec(
      `INSERT INTO User (id, email, passwordHash, name, role, isActive, tokenVersion, mfaEnabled, lastLoginAt, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, 'STUDENT', 1, 0, 0, NULL, ?, ?)`,
      userId,
      d.email.toLowerCase().trim(),
      passwordHash,
      d.name.trim(),
      now,
      now,
    );
    await d1Exec(
      `INSERT INTO Student (id, userId, rollNo, programSlug, programName, semester, section, status, cnic, phone, guardianName, admissionDate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      studentId,
      userId,
      d.rollNo.trim(),
      d.programSlug,
      d.programName,
      d.semester,
      d.section,
      d.status,
      d.cnic ?? null,
      d.phone ?? null,
      d.guardianName ?? null,
      now,
    );
  } catch (e) {
    console.error("[students/create] insert failed", e instanceof Error ? e.message : String(e));
    // Best-effort cleanup: delete the orphan User row if Student insert failed.
    await d1Exec("DELETE FROM User WHERE id = ?", userId);
    return NextResponse.json({ error: "Failed to create student record." }, { status: 500 });
  }

  const created = await d1QuerySingle<StudentListRow>(
    `SELECT s.id, s.userId, s.rollNo, s.programSlug, s.programName, s.semester, s.section, s.status,
            s.cnic, s.phone, s.guardianName, s.admissionDate,
            u.name, u.email, u.isActive, u.tokenVersion, u.lastLoginAt
     FROM Student s LEFT JOIN User u ON u.id = s.userId WHERE s.id = ?`,
    studentId,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Student",
    entityId: studentId,
    after: {
      userId,
      email: d.email,
      name: d.name,
      rollNo: d.rollNo,
      programSlug: d.programSlug,
      programName: d.programName,
      semester: d.semester,
      section: d.section,
      status: d.status,
      cnic: d.cnic ?? null,
      phone: d.phone ?? null,
      guardianName: d.guardianName ?? null,
      // NEVER log the password. We log a boolean flag indicating
      // whether the password was admin-supplied vs auto-generated.
      passwordSource: d.password ? "admin-supplied" : "auto-generated",
      sendEmail: !!d.sendEmail,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json(
    {
      student: created
        ? {
            ...created,
            isActive: fromBool(created.isActive),
          }
        : null,
      // Returned so the admin can share it with the student. NEVER
      // stored in plaintext, NEVER logged.
      generatedPassword: d.password ? null : password,
    },
    { status: 201 },
  );
}
