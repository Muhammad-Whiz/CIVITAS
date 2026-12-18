/**
 * Teacher-side course matching (Teacher Portal).
 *
 * A teacher "owns" a course when:
 *  1. PRIMARY  — Course.instructorId === user.id (set by academic admin / seed)
 *  2. LEGACY   — Course.instructorName === user.name (name-matching fallback for
 *                courses imported before instructorId existed; compared with
 *                case/whitespace normalisation to survive data-entry variance)
 *
 * Security: these helpers are the ONLY sanctioned way for teacher API routes
 * to resolve course scope. Every /api/teacher route re-validates ownership
 * per request via assertTeacherCourseAccess() — teachers can never read or
 * write attendance/marks of courses that are not assigned to them.
 */
import { db } from "@/lib/db";

export type TeacherCourse = {
  id: string;
  code: string;
  title: string;
  programSlug: string;
  semester: number;
  creditHours: number;
  instructorName: string | null;
  instructorId: string | null;
  isPublished: boolean;
  /** Enrollments with status ACTIVE. */
  activeEnrollments: number;
  /** All enrollment rows regardless of status. */
  totalEnrollments: number;
  /** How ownership was resolved — useful for debugging legacy data. */
  matchedBy: "instructorId" | "instructorName";
};

export type CourseOwnerLike = {
  id: string | null;
  instructorName: string | null;
};

export type TeacherUserLike = {
  sub: string;
  name: string;
};

/** Normalise a human name for legacy instructorName matching. */
export function normalizeInstructorName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Pure ownership predicate — shared by list + per-request assertions. */
export function isCourseInstructor(
  course: CourseOwnerLike,
  user: TeacherUserLike,
): boolean {
  if (course.id && course.id === user.sub) return true;
  if (course.instructorName) {
    return normalizeInstructorName(course.instructorName) === normalizeInstructorName(user.name);
  }
  return false;
}

/**
 * All courses assigned to this teacher, ordered by code.
 * Includes ACTIVE enrollment counts for dashboard / register UIs.
 */
export async function getTeacherCourses(
  userId: string,
  userName: string,
): Promise<TeacherCourse[]> {
  // Course table is small; fetch candidates wide and resolve legacy
  // name matches in JS (SQLite cannot normalise inside the query).
  const courses = await db.course.findMany({
    where: {
      OR: [{ instructorId: userId }, { instructorName: { not: null } }],
    },
    orderBy: { code: "asc" },
    include: {
      _count: {
        select: {
          enrollments: { where: { status: "ACTIVE" } },
        },
      },
    },
  });

  const totalByCourse = await db.enrollment.groupBy({
    by: ["courseId"],
    where: { courseId: { in: courses.map((c) => c.id) } },
    _count: { _all: true },
  });
  const totalMap = new Map(totalByCourse.map((g) => [g.courseId, g._count._all]));

  const out: TeacherCourse[] = [];
  const seen = new Set<string>();
  for (const c of courses) {
    // NOTE: pass ONLY the instructor fields — isCourseInstructor's `course.id`
    // contract is the instructor's User.id, not the course row id.
    const owner = { id: c.instructorId, instructorName: c.instructorName };
    if (!isCourseInstructor(owner, { sub: userId, name: userName })) continue;
    if (seen.has(c.id)) continue; // never duplicate (id OR name could both match)
    seen.add(c.id);
    out.push({
      id: c.id,
      code: c.code,
      title: c.title,
      programSlug: c.programSlug,
      semester: c.semester,
      creditHours: c.creditHours,
      instructorName: c.instructorName,
      instructorId: c.instructorId,
      isPublished: c.isPublished,
      activeEnrollments: c._count.enrollments,
      totalEnrollments: totalMap.get(c.id) ?? 0,
      matchedBy: c.instructorId === userId ? "instructorId" : "instructorName",
    });
  }
  return out.sort((a, b) => a.code.localeCompare(b.code));
}

/**
 * Per-request course-ownership assertion for /api/teacher/* routes.
 * Returns the course row when the teacher owns it, or null when the
 * course does not exist OR is not assigned to this teacher (route
 * responds 403 — do NOT reveal which case failed).
 */
export async function assertTeacherCourseAccess(
  courseId: string,
  user: TeacherUserLike,
): Promise<{
  id: string;
  code: string;
  title: string;
  programSlug: string;
  semester: number;
  isPublished: boolean;
} | null> {
  const course = await db.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      code: true,
      title: true,
      programSlug: true,
      semester: true,
      creditHours: true,
      instructorId: true,
      instructorName: true,
      isPublished: true,
    },
  });
  if (!course) return null;
  // NOTE: pass ONLY the instructor fields (see getTeacherCourses note above).
  if (!isCourseInstructor({ id: course.instructorId, instructorName: course.instructorName }, user)) return null;
  return {
    id: course.id,
    code: course.code,
    title: course.title,
    programSlug: course.programSlug,
    semester: course.semester,
    isPublished: course.isPublished,
  };
}
