/**
 * /api/teacher/notifications — Teacher Portal inbox (merged feed).
 *
 * GET  → merged, newest-first:
 *        1. SystemNotification rows targeted at this teacher:
 *           audience ALL · STAFF · PROGRAM (teacher's course programs) ·
 *           SEMESTER (program + semester of the teacher's courses) ·
 *           SECTION (program + semester + sections taught)
 *        2. Notification rows addressed to the user (userId = user.id)
 *        Returns `unreadPersonalIds` so the client can mark them read.
 *
 * PATCH { ids: string[] }
 *      → marks the caller's OWN Notification rows read (updateMany scoped by
 *        userId — cross-user ids are silently ignored by the row filter).
 *
 * Security: requireRole(["FACULTY","SUPER_ADMIN"]). zod-validated inputs.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { getTeacherCourses } from "@/lib/teacher-courses";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1, "No notification ids provided.").max(200),
});

/** GET — merged system + personal inbox for this teacher. */
export async function GET() {
  const g = await requireRole(["FACULTY", "SUPER_ADMIN"]);
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const user = g.user;

  try {
    const courses = await getTeacherCourses(user.sub, user.name);
    const programSlugs = [...new Set(courses.map((c) => c.programSlug))];
    const semesters = [...new Set(courses.map((c) => c.semester))];

    // Sections actually taught (from enrolled students of my courses) —
    // used only to match SECTION-audience broadcasts.
    const myCourseIds = courses.map((c) => c.id);
    const sections = myCourseIds.length
      ? (
          await db.enrollment.findMany({
            where: { courseId: { in: myCourseIds }, status: "ACTIVE" },
            include: { student: { select: { section: true, semester: true } } },
          })
        ).map((e) => `${e.student.semester}:${e.student.section}`)
      : [];
    const sectionKeys = [...new Set(sections)];

    const [systemRows, personalRows] = await Promise.all([
      db.systemNotification.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
      db.notification.findMany({ where: { userId: user.sub }, orderBy: { createdAt: "desc" }, take: 100 }),
    ]);

    const semesterKey = (slug: string, sem: number) => `${slug}:${sem}`;

    const targeted = systemRows
      .filter((n) => {
        switch (n.audience) {
          case "ALL":
          case "STAFF":
            return true;
          case "PROGRAM":
            return !!n.programSlug && programSlugs.includes(n.programSlug);
          case "SEMESTER":
            return (
              !!n.semester &&
              semesters.includes(n.semester) &&
              (!n.programSlug || programSlugs.includes(n.programSlug))
            );
          case "SECTION":
            return (
              !!n.semester &&
              !!n.section &&
              semesters.includes(n.semester) &&
              (!n.programSlug || programSlugs.includes(n.programSlug)) &&
              sectionKeys.includes(`${n.semester}:${n.section}`)
            );
          default:
            return false;
        }
      })
      .map((n) => ({
        id: n.id,
        kind: "system" as const,
        title: n.title,
        body: n.body,
        type: n.audience,
        link: null,
        isRead: true, // broadcasts have no per-user read state
        createdAt: n.createdAt,
      }));

    const personal = personalRows.map((n) => ({
      id: n.id,
      kind: "personal" as const,
      title: n.title,
      body: n.body,
      type: n.type,
      link: n.link,
      isRead: n.isRead,
      createdAt: n.createdAt,
    }));

    const items = [...personal, ...targeted].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    return NextResponse.json({
      items,
      unreadPersonalIds: personal.filter((p) => !p.isRead).map((p) => p.id),
      counts: { personal: personal.length, system: targeted.length, unread: personal.filter((p) => !p.isRead).length },
    });
  } catch (e) {
    console.error("[api/teacher/notifications GET] failed", e);
    return NextResponse.json({ error: "Could not load notifications." }, { status: 500 });
  }
}

/** PATCH — mark the caller's own personal notifications as read. */
export async function PATCH(req: NextRequest) {
  const g = await requireRole(["FACULTY", "SUPER_ADMIN"]);
  if (!g.ok) return NextResponse.json({ error: g.error }, { status: g.status });
  const user = g.user;

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  }

  try {
    // Scoped by userId — ids belonging to other users simply do not match.
    const res = await db.notification.updateMany({
      where: { id: { in: parsed.data.ids }, userId: user.sub, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ ok: true, updated: res.count });
  } catch (e) {
    console.error("[api/teacher/notifications PATCH] failed", e);
    return NextResponse.json({ error: "Could not mark notifications read." }, { status: 500 });
  }
}
