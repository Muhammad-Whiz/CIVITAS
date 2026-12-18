/**
 * LMS / Syllabus detail — GET / PATCH / DELETE.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  courseCode: z.string().min(1).max(40).optional(),
  courseTitle: z.string().min(2).max(200).optional(),
  programSlug: z.string().max(80).optional().nullable(),
  semester: z.number().int().min(1).max(12).optional().nullable(),
  weekCount: z.number().int().min(1).max(52).optional(),
  outlineJson: z.string().max(20000).optional(),
  instructor: z.string().max(160).optional().nullable(),
  status: z.enum(["draft", "approved", "published"]).optional(),
});

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<SyllabusRow>(`SELECT * FROM Syllabus WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Syllabus not found." }, { status: 404 });
  return NextResponse.json({ syllabus: row });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const existing = await d1QuerySingle<SyllabusRow>(`SELECT * FROM Syllabus WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Syllabus not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.courseCode !== undefined) { sets.push("courseCode = ?"); setParams.push(parsed.data.courseCode); }
  if (parsed.data.courseTitle !== undefined) { sets.push("courseTitle = ?"); setParams.push(parsed.data.courseTitle); }
  if (parsed.data.programSlug !== undefined) { sets.push("programSlug = ?"); setParams.push(parsed.data.programSlug || null); }
  if (parsed.data.semester !== undefined) { sets.push("semester = ?"); setParams.push(parsed.data.semester ?? null); }
  if (parsed.data.weekCount !== undefined) { sets.push("weekCount = ?"); setParams.push(parsed.data.weekCount); }
  if (parsed.data.outlineJson !== undefined) { sets.push("outlineJson = ?"); setParams.push(parsed.data.outlineJson); }
  if (parsed.data.instructor !== undefined) { sets.push("instructor = ?"); setParams.push(parsed.data.instructor || null); }
  if (parsed.data.status !== undefined) { sets.push("status = ?"); setParams.push(parsed.data.status); }

  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(new Date().toISOString());
    setParams.push(id);
    await d1Exec(`UPDATE Syllabus SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<SyllabusRow>(`SELECT * FROM Syllabus WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "Syllabus",
    entityId: id,
    before: { courseCode: existing.courseCode, courseTitle: existing.courseTitle, status: existing.status },
    after: updated ? { courseCode: updated.courseCode, courseTitle: updated.courseTitle, status: updated.status } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ syllabus: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<SyllabusRow>(`SELECT * FROM Syllabus WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Syllabus not found." }, { status: 404 });

  await d1Exec(`DELETE FROM Syllabus WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Syllabus",
    entityId: existing.id,
    before: { courseCode: existing.courseCode, courseTitle: existing.courseTitle },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
