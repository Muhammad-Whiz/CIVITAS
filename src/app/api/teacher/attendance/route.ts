/**
 * /api/teacher/attendance — daily class register (Teacher Portal).
 *
 * GET  ?courseId=…&date=YYYY-MM-DD
 *      → enrolled students (roll no + name) with any previously marked
 *        status for that PKT day. Course MUST belong to this teacher (403).
 *
 * POST { courseId, date, entries: [{ studentId, status, note? }] }
 *      → bulk upsert on @@unique([courseId, studentId, date]).
 *        Only students actively enrolled in the course can be marked.
 *        Every save is audit-logged (who · what · when · after).
 *
 * Security: requireRole(["FACULTY","SUPER_ADMIN"]) + per-request course
 * ownership assertion — a teacher can NEVER read or write attendance for a
 * course that is not assigned to them (403, indistinguishable from 404).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { assertTeacherCourseAccess } from "@/lib/teacher-courses";
import { isReasonablePKTDate, isValidPKTDate, todayPKT } from "@/lib/pkt-date";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const ATTENDANCE_STATUSES = ["PRESENT", "ABSENT", "LATE", "LEAVE", "EXCUSED"] as const;

const getSchema = z.object({
  courseId: z.string().min(1).max(64),
  date: z
    .string()
    .refine((v) => isValidPKTDate(v), "date must be YYYY-MM-DD")
    .optional(),
});

const postSchema = z.object({
  courseId: z.string().min(1).max(64),
  date: z.string().refine((v) => isValidPKTDate(v), "date must be YYYY-MM-DD"),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1).max(64),
        status: z.enum(ATTENDANCE_STATUSES),
        note: z.string().max(300).nullish(),
      }),
    )
    .min(1, "At least one attendance entry is required.")
    .max(300),
});

/** GET — register payload: students + existing marks for the day. */
export async function GET(req: NextRequest) {
  const g = await requireRole(["FACULTY", "SUPER_ADMIN"]);
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const user = g.user;

  const parsed = getSchema.safeParse({
    courseId: req.nextUrl.searchParams.get("courseId") ?? "",
    date: req.nextUrl.searchParams.get("date") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "courseId (and optional date=YYYY-MM-DD) required." }, { status: 400 });
  }
  const { courseId } = parsed.data;
  const date = parsed.data.date ?? todayPKT();

  try {
    const course = await assertTeacherCourseAccess(courseId, user);
    if (!course) {
      return NextResponse.json({ error: "You are not assigned to this course." }, { status: 403 });
    }

    const enrollments = await db.enrollment.findMany({
      where: { courseId, status: "ACTIVE" },
      include: {
        student: {
          select: {
            id: true,
            rollNo: true,
            section: true,
            semester: true,
            user: { select: { name: true } },
          },
        },
      },
      orderBy: { student: { rollNo: "asc" } },
    });

    const marks = await db.classAttendance.findMany({
      where: { courseId, date },
      select: { studentId: true, status: true, note: true, markedBy: true, updatedAt: true },
    });
    const markMap = new Map(marks.map((m) => [m.studentId, m]));

    return NextResponse.json({
      course: { id: course.id, code: course.code, title: course.title, semester: course.semester },
      date,
      students: enrollments.map((e) => {
        const m = markMap.get(e.student.id);
        return {
          studentId: e.student.id,
          rollNo: e.student.rollNo,
          name: e.student.user.name,
          section: e.student.section,
          semester: e.student.semester,
          existing: m
            ? { status: m.status, note: m.note, markedBy: m.markedBy, updatedAt: m.updatedAt }
            : null,
        };
      }),
    });
  } catch (e) {
    console.error("[api/teacher/attendance GET] failed", e);
    return NextResponse.json({ error: "Could not load the register." }, { status: 500 });
  }
}

/** POST — bulk upsert the register for one course + PKT day. */
export async function POST(req: NextRequest) {
  const g = await requireRole(["FACULTY", "SUPER_ADMIN"]);
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const user = g.user;

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid attendance payload." },
      { status: 400 },
    );
  }
  const { courseId, date, entries } = parsed.data;
  if (!isReasonablePKTDate(date)) {
    return NextResponse.json({ error: "Date is outside the accepted register window." }, { status: 400 });
  }

  // De-duplicate entries (last value wins) to keep the audit summary honest.
  const byStudent = new Map(entries.map((e) => [e.studentId, e]));
  const uniqueEntries = [...byStudent.values()];

  try {
    const course = await assertTeacherCourseAccess(courseId, user);
    if (!course) {
      return NextResponse.json({ error: "You are not assigned to this course." }, { status: 403 });
    }

    // Only actively enrolled students of THIS course may be marked.
    const enrolled = await db.enrollment.findMany({
      where: { courseId, status: "ACTIVE" },
      select: { studentId: true },
    });
    const enrolledIds = new Set(enrolled.map((e) => e.studentId));
    const foreign = uniqueEntries.filter((e) => !enrolledIds.has(e.studentId));
    if (foreign.length > 0) {
      return NextResponse.json(
        { error: `${foreign.length} entr(ies) reference students not enrolled in this course.` },
        { status: 400 },
      );
    }

    let saved = 0;
    const statusCounts: Record<string, number> = {};
    for (const e of uniqueEntries) {
      await db.classAttendance.upsert({
        where: { courseId_studentId_date: { courseId, studentId: e.studentId, date } },
        update: { status: e.status, note: e.note ?? null, markedBy: user.sub },
        create: { courseId, studentId: e.studentId, date, status: e.status, note: e.note ?? null, markedBy: user.sub },
      });
      saved += 1;
      statusCounts[e.status] = (statusCounts[e.status] ?? 0) + 1;
    }

    await audit({
      actorEmail: user.email,
      actorRole: user.role,
      action: "UPDATE",
      entity: "ClassAttendance",
      entityId: `${course.code} · ${date}`,
      after: { courseId, date, saved, statusCounts, markedBy: user.sub },
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json({ ok: true, saved, date, courseId, statusCounts });
  } catch (e) {
    console.error("[api/teacher/attendance POST] failed", e);
    return NextResponse.json({ error: "Could not save the register." }, { status: 500 });
  }
}
