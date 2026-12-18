/**
 * LMS / Syllabus CRUD — list + create.
 *
 * GET  /api/admin/lms                  — list syllabi
 * POST /api/admin/lms                  — create syllabus
 *
 * RBAC: ADMIN_ROLES (SUPER_ADMIN, ACADEMIC_ADMIN, FINANCE_ADMIN,
 *   ADMISSIONS_ADMIN, FACULTY, CONTENT_EDITOR).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  courseCode: z.string().min(1).max(40),
  courseTitle: z.string().min(2).max(200),
  programSlug: z.string().max(80).optional().nullable(),
  semester: z.number().int().min(1).max(12).optional().nullable(),
  weekCount: z.number().int().min(1).max(52).default(16),
  outlineJson: z.string().max(20000).default("[]"),
  instructor: z.string().max(160).optional().nullable(),
  status: z.enum(["draft", "approved", "published"]).default("draft"),
});

type SyllabusRow = {
  id: string;
  courseCode: string;
  courseTitle: string;
  programSlug: string | null;
  semester: number | null;
  weekCount: number;
  outlineJson: string;
  instructor: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<SyllabusRow>(
    `SELECT * FROM Syllabus ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ syllabi: rows });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid syllabus record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("syl-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Syllabus (id, courseCode, courseTitle, programSlug, semester, weekCount, outlineJson, instructor, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.courseCode,
    parsed.data.courseTitle,
    parsed.data.programSlug || null,
    parsed.data.semester ?? null,
    parsed.data.weekCount,
    parsed.data.outlineJson,
    parsed.data.instructor || null,
    parsed.data.status,
    now,
    now,
  );

  const created = await d1QuerySingle<SyllabusRow>(`SELECT * FROM Syllabus WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Syllabus",
    entityId: id,
    after: {
      courseCode: parsed.data.courseCode,
      courseTitle: parsed.data.courseTitle,
      status: parsed.data.status,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ syllabus: created }, { status: 201 });
}
