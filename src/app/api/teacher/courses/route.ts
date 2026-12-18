/**
 * GET /api/teacher/courses
 *
 * Courses assigned to the authenticated faculty member
 * (Course.instructorId === user.id, legacy fallback instructorName === user.name)
 * plus today's PKT date so clients can default attendance registers correctly.
 *
 * Security: requireRole(["FACULTY","SUPER_ADMIN"]). FACULTY sees only their
 * own courses; SUPER_ADMIN is allowed through the role gate but must still be
 * the assigned instructor to see a course listed here.
 */
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getTeacherCourses } from "@/lib/teacher-courses";
import { todayPKT } from "@/lib/pkt-date";

export const dynamic = "force-dynamic";

export async function GET() {
  const g = await requireRole(["FACULTY", "SUPER_ADMIN"]);
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const user = g.user;

  try {
    const courses = await getTeacherCourses(user.sub, user.name);
    return NextResponse.json({
      courses: courses.map((c) => ({
        id: c.id,
        code: c.code,
        title: c.title,
        programSlug: c.programSlug,
        semester: c.semester,
        creditHours: c.creditHours,
        isPublished: c.isPublished,
        activeEnrollments: c.activeEnrollments,
        totalEnrollments: c.totalEnrollments,
        matchedBy: c.matchedBy,
      })),
      today: todayPKT(),
    });
  } catch (e) {
    console.error("[api/teacher/courses] failed", e);
    return NextResponse.json({ error: "Could not load your courses." }, { status: 500 });
  }
}
