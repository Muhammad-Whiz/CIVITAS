/**
 * Exam Controller — Exam Schedule collection API.
 *
 * GET  /api/exam-controller/schedule?program=&semester=&q=
 *      → { exams: ExamScheduleRow[], programs: {slug,name}[] , counts }
 * POST /api/exam-controller/schedule            (create; examDate must be future)
 *
 * Guarded: EXAM_CONTROLLER | SUPER_ADMIN. Every mutation is audit-logged.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const EXAM_ROLES: Role[] = ["EXAM_CONTROLLER", "SUPER_ADMIN"];

type ExamScheduleRow = {
  id: string;
  title: string;
  programSlug: string;
  semester: number;
  subject: string;
  examDate: string;
  startTime: string;
  durationMin: number;
  venue: string | null;
  totalMarks: number;
  isPublished: number;
  isLocked: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
};

const createSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(160),
  programSlug: z.string().trim().min(2, "Program is required").max(60),
  semester: z.coerce.number().int("Semester must be a whole number").min(1, "Semester must be 1-8").max(8, "Semester must be 1-8"),
  subject: z.string().trim().min(2, "Subject is required").max(160),
  examDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid exam date"),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Start time must be in 24h HH:MM format"),
  durationMin: z.coerce.number().int("Duration must be a whole number").min(15, "Duration must be at least 15 minutes").max(480, "Duration cannot exceed 8 hours"),
  venue: z.string().trim().max(120).optional().nullable(),
  totalMarks: z.coerce.number().min(1, "Total marks must be positive").max(1000, "Total marks cannot exceed 1000"),
  isPublished: z.boolean().default(false),
});

/** Serialize a raw row for the client (ints → booleans, dates kept ISO). */
function serialize(row: ExamScheduleRow) {
  return {
    ...row,
    isPublished: fromBool(row.isPublished),
    isLocked: fromBool(row.isLocked),
  };
}

export async function GET(req: NextRequest) {
  const guard = await requireRole(EXAM_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { searchParams } = new URL(req.url);
  const program = searchParams.get("program")?.trim() ?? "";
  const semester = searchParams.get("semester")?.trim() ?? "";
  const q = searchParams.get("q")?.trim() ?? "";

  const where: string[] = [];
  const params: unknown[] = [];
  if (program && program !== "all") {
    where.push("programSlug = ?");
    params.push(program);
  }
  if (semester && semester !== "all") {
    const sem = Number(semester);
    if (Number.isInteger(sem) && sem >= 1 && sem <= 8) {
      where.push("semester = ?");
      params.push(sem);
    }
  }
  if (q) {
    where.push("(subject LIKE ? OR title LIKE ?)");
    params.push(`%${q}%`, `%${q}%`);
  }

  const sql = `SELECT * FROM ExamSchedule ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY examDate ASC, startTime ASC LIMIT 500`;
  const rows = await d1Query<ExamScheduleRow>(sql, ...params);

  // Distinct programmes for filters + create dialog datalist (union of
  // catalog courses, existing schedules and enrolled students).
  const [programRows, courseRows, scheduleProgramRows] = await Promise.all([
    d1Query<{ programSlug: string; programName: string }>(
      `SELECT DISTINCT programSlug, programName FROM Student ORDER BY programSlug`,
    ),
    d1Query<{ programSlug: string }>(`SELECT DISTINCT programSlug FROM Course ORDER BY programSlug`),
    d1Query<{ programSlug: string }>(`SELECT DISTINCT programSlug FROM ExamSchedule`),
  ]);
  const names = new Map(programRows.map((p) => [p.programSlug, p.programName]));
  const slugs = new Set<string>([...courseRows.map((c) => c.programSlug), ...scheduleProgramRows.map((s) => s.programSlug), ...programRows.map((p) => p.programSlug)]);
  const programs = [...slugs].sort().map((slug) => ({ slug, name: names.get(slug) ?? null }));

  const counts = {
    total: rows.length,
    published: rows.filter((r) => fromBool(r.isPublished)).length,
    locked: rows.filter((r) => fromBool(r.isLocked)).length,
  };

  return NextResponse.json({
    exams: rows.map(serialize),
    programs,
    counts,
  });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(EXAM_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid exam schedule.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const data = parsed.data;
  // Business rule: a NEW exam must be scheduled in the future.
  if (new Date(data.examDate).getTime() <= Date.now()) {
    return NextResponse.json({ error: "Exam date must be in the future." }, { status: 400 });
  }

  const id = genId("exm-");
  const now = new Date().toISOString();
  // Store epoch-ms to match the Prisma driver-adapter DateTime convention (INTEGER).
  const examDateMs = new Date(data.examDate).getTime();

  await d1Exec(
    `INSERT INTO ExamSchedule (id, title, programSlug, semester, subject, examDate, startTime, durationMin, venue, totalMarks, isPublished, isLocked, createdBy, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    id,
    data.title,
    data.programSlug.toLowerCase(),
    data.semester,
    data.subject,
    examDateMs,
    data.startTime,
    data.durationMin,
    data.venue || null,
    data.totalMarks,
    data.isPublished ? 1 : 0,
    guard.user.email,
    now,
    now,
  );

  const created = await d1QuerySingle<ExamScheduleRow>(`SELECT * FROM ExamSchedule WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "ExamSchedule",
    entityId: id,
    after: { title: data.title, subject: data.subject, programSlug: data.programSlug, semester: data.semester, examDate: new Date(examDateMs).toISOString(), isPublished: data.isPublished },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ exam: created ? serialize(created) : null }, { status: 201 });
}
