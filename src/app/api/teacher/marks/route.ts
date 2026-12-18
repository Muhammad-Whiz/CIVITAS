/**
 * /api/teacher/marks — faculty assessment entry (Teacher Portal).
 *
 * GET  ?courseId=…
 *      → enrolled students + the faculty member's OWN ExamRecord rows for
 *        that course (DRAFT / VERIFIED / PUBLISHED, read-only once out of
 *        DRAFT). Course MUST belong to this teacher (403).
 *
 * POST { courseId, title, totalMarks, entries: [{ studentId, obtainedMarks, remarks? }] }
 *      → creates one ExamRecord per student with status "DRAFT",
 *        enteredBy = faculty user id, courseId + course-derived subject /
 *        semester, auto-grade (A+ ≥90 · A ≥80 · B ≥70 · C ≥60 · D ≥50 · F).
 *        Faculty never publish — the Exam Controller verifies.
 *
 * Security: requireRole(["FACULTY","SUPER_ADMIN"]) + course ownership
 * assertion per request (403 for unassigned courses). All inputs zod-validated.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { assertTeacherCourseAccess } from "@/lib/teacher-courses";
import { computeGrade } from "@/lib/grade";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const getSchema = z.object({
  courseId: z.string().min(1).max(64),
});

const postSchema = z.object({
  courseId: z.string().min(1).max(64),
  title: z.string().trim().min(2, "Assessment title is required.").max(120),
  totalMarks: z.number().positive("Total marks must be positive.").max(1000),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1).max(64),
        obtainedMarks: z.number().min(0, "Obtained marks cannot be negative."),
        remarks: z.string().trim().max(300).nullish(),
      }),
    )
    .min(1, "At least one student entry is required.")
    .max(300),
});

/** GET — enrolled students + my existing entries for the course. */
export async function GET(req: NextRequest) {
  const g = await requireRole(["FACULTY", "SUPER_ADMIN"]);
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const user = g.user;

  const parsed = getSchema.safeParse({
    courseId: req.nextUrl.searchParams.get("courseId") ?? "",
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "courseId query parameter is required." }, { status: 400 });
  }
  const courseId = parsed.data.courseId;

  try {
    const course = await assertTeacherCourseAccess(courseId, user);
    if (!course) {
      return NextResponse.json({ error: "You are not assigned to this course." }, { status: 403 });
    }

    const enrollments = await db.enrollment.findMany({
      where: { courseId, status: "ACTIVE" },
      include: { student: { select: { id: true, rollNo: true, section: true, user: { select: { name: true } } } } },
      orderBy: { student: { rollNo: "asc" } },
    });

    // Faculty see their OWN entries for this course (any status, read-only
    // once verified/published). Rows are keyed by enteredBy, never by course
    // alone — another instructor's draft marks are not visible here.
    const records = await db.examRecord.findMany({
      where: { courseId, enteredBy: user.sub },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    // ExamRecord has no FK relation to Student — resolve names ourselves.
    const recordStudentIds = [...new Set(records.map((r) => r.studentId).filter((v): v is string => !!v))];
    const nameRows = recordStudentIds.length
      ? await db.student.findMany({
          where: { id: { in: recordStudentIds } },
          select: { id: true, rollNo: true, user: { select: { name: true } } },
        })
      : [];
    const nameMap = new Map(nameRows.map((s) => [s.id, { name: s.user.name, rollNo: s.rollNo }]));

    return NextResponse.json({
      course: { id: course.id, code: course.code, title: course.title, semester: course.semester },
      students: enrollments.map((e) => ({
        studentId: e.student.id,
        rollNo: e.student.rollNo,
        name: e.student.user.name,
        section: e.student.section,
      })),
      records: records.map((r) => ({
        id: r.id,
        studentId: r.studentId,
        studentName: r.studentId ? nameMap.get(r.studentId)?.name ?? null : null,
        rollNo: r.studentId ? nameMap.get(r.studentId)?.rollNo ?? null : null,
        title: r.title,
        subject: r.subject,
        totalMarks: r.totalMarks,
        obtainedMarks: r.obtainedMarks,
        grade: r.grade,
        status: r.status,
        examDate: r.examDate,
        remarks: r.remarks,
        createdAt: r.createdAt,
      })),
    });
  } catch (e) {
    console.error("[api/teacher/marks GET] failed", e);
    return NextResponse.json({ error: "Could not load marks data." }, { status: 500 });
  }
}

/** POST — create DRAFT ExamRecord rows for one assessment across students. */
export async function POST(req: NextRequest) {
  const g = await requireRole(["FACULTY", "SUPER_ADMIN"]);
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const user = g.user;

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid marks payload." },
      { status: 400 },
    );
  }
  const { courseId, title, totalMarks, entries } = parsed.data;

  const badRange = entries.find((e) => e.obtainedMarks > totalMarks);
  if (badRange) {
    return NextResponse.json(
      { error: "Obtained marks cannot exceed total marks." },
      { status: 400 },
    );
  }

  // De-duplicate per student (last value wins).
  const byStudent = new Map(entries.map((e) => [e.studentId, e]));
  const uniqueEntries = [...byStudent.values()];

  try {
    const course = await assertTeacherCourseAccess(courseId, user);
    if (!course) {
      return NextResponse.json({ error: "You are not assigned to this course." }, { status: 403 });
    }

    const enrolled = await db.enrollment.findMany({
      where: { courseId, status: "ACTIVE" },
      include: { student: { select: { id: true, section: true } } },
    });
    const enrolledMap = new Map(enrolled.map((e) => [e.student.id, e.student.section]));
    const foreign = uniqueEntries.filter((e) => !enrolledMap.has(e.studentId));
    if (foreign.length > 0) {
      return NextResponse.json(
        { error: `${foreign.length} entr(ies) reference students not enrolled in this course.` },
        { status: 400 },
      );
    }

    const created: { id: string; studentId: string | null; grade: string }[] = [];
    for (const e of uniqueEntries) {
      const grade = computeGrade(e.obtainedMarks, totalMarks);
      const row = await db.examRecord.create({
        data: {
          studentId: e.studentId,
          title,
          subject: course.title,
          totalMarks,
          obtainedMarks: e.obtainedMarks,
          grade,
          semester: course.semester,
          examDate: new Date(),
          courseId,
          section: enrolledMap.get(e.studentId) ?? null,
          status: "DRAFT",
          enteredBy: user.sub,
          remarks: e.remarks?.trim() ? e.remarks.trim() : null,
        },
        select: { id: true, studentId: true, grade: true },
      });
      created.push(row);
    }

    await audit({
      actorEmail: user.email,
      actorRole: user.role,
      action: "CREATE",
      entity: "ExamRecord",
      entityId: `${course.code} · ${title}`,
      after: { courseId, title, totalMarks, created: created.length, grades: created.map((c) => c.grade) },
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json({ ok: true, created: created.length, records: created });
  } catch (e) {
    console.error("[api/teacher/marks POST] failed", e);
    return NextResponse.json({ error: "Could not save marks entries." }, { status: 500 });
  }
}
