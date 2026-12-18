/**
 * Exam Controller — Marks verification API (read side).
 *
 * GET /api/exam-controller/marks?status=DRAFT&courseId=xxx
 *      → { records: MarkRecord[], counts: {DRAFT,VERIFIED,PUBLISHED,REJECTED} }
 *
 * Rows are faculty-entered ExamRecord rows (start as DRAFT). Joined with
 * Student/User (whose marks) and Course (which course). Guarded:
 * EXAM_CONTROLLER | SUPER_ADMIN.
 */
import { NextRequest, NextResponse } from "next/server";
import { d1Query } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";

export const dynamic = "force-dynamic";

const EXAM_ROLES: Role[] = ["EXAM_CONTROLLER", "SUPER_ADMIN"];
const STATUSES = ["DRAFT", "VERIFIED", "PUBLISHED", "REJECTED"] as const;

export type MarkRecordRow = {
  id: string;
  studentId: string | null;
  title: string;
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
  grade: string;
  semester: number | null;
  examDate: string;
  courseId: string | null;
  section: string | null;
  status: string;
  enteredBy: string | null;
  verifiedBy: string | null;
  publishedAt: string | null;
  remarks: string | null;
  createdAt: string;
  // joins
  studentName: string | null;
  studentRollNo: string | null;
  studentProgramName: string | null;
  studentSection: string | null;
  courseCode: string | null;
  courseTitle: string | null;
  courseSemester: number | null;
};

export async function GET(req: NextRequest) {
  const guard = await requireRole(EXAM_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim() ?? "";
  const courseId = searchParams.get("courseId")?.trim() ?? "";

  const where: string[] = [];
  const params: unknown[] = [];
  if (status && status !== "ALL" && (STATUSES as readonly string[]).includes(status)) {
    where.push("r.status = ?");
    params.push(status);
  }
  if (courseId && courseId !== "all") {
    where.push("r.courseId = ?");
    params.push(courseId);
  }

  const sql = `
    SELECT
      r.id, r.studentId, r.title, r.subject, r.totalMarks, r.obtainedMarks,
      r.grade, r.semester, r.examDate, r.courseId, r.section, r.status,
      r.enteredBy, r.verifiedBy, r.publishedAt, r.remarks, r.createdAt,
      u.name      AS studentName,
      s.rollNo    AS studentRollNo,
      s.programName AS studentProgramName,
      s.section   AS studentSection,
      c.code      AS courseCode,
      c.title     AS courseTitle,
      c.semester  AS courseSemester
    FROM ExamRecord r
    LEFT JOIN Student s ON s.id = r.studentId
    LEFT JOIN User u    ON u.id = s.userId
    LEFT JOIN Course c  ON c.id = r.courseId
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY r.examDate DESC, r.subject ASC, u.name ASC
    LIMIT 800`;

  const rows = await d1Query<MarkRecordRow>(sql, ...params);

  const countRows = await d1Query<{ status: string; c: number }>(
    `SELECT status, COUNT(*) AS c FROM ExamRecord GROUP BY status`,
  );
  const counts = { DRAFT: 0, VERIFIED: 0, PUBLISHED: 0, REJECTED: 0 } as Record<string, number>;
  for (const row of countRows) {
    counts[row.status] = row.c;
  }

  return NextResponse.json({
    records: rows,
    counts,
  });
}
