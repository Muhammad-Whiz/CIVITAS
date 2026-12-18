/**
 * Exam Controller — Exam Schedule item API.
 *
 * PATCH  /api/exam-controller/schedule/[id]   edit fields / publish toggle / lock toggle
 * DELETE /api/exam-controller/schedule/[id]   delete (only when not published)
 *
 * Lock semantics: when `isLocked` is true the row is frozen — the ONLY
 * accepted patch is `{ isLocked: false }` (the unlock itself). Everything
 * else returns 409. Deleting a locked row also requires unlocking first.
 *
 * Guarded: EXAM_CONTROLLER | SUPER_ADMIN. Every mutation is audit-logged.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const EXAM_ROLES: Role[] = ["EXAM_CONTROLLER", "SUPER_ADMIN"];

type Params = { params: Promise<{ id: string }> };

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

const patchSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  programSlug: z.string().trim().min(2).max(60).optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  subject: z.string().trim().min(2).max(160).optional(),
  examDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid exam date").optional(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Start time must be in 24h HH:MM format").optional(),
  durationMin: z.coerce.number().int().min(15).max(480).optional(),
  venue: z.string().trim().max(120).optional().nullable(),
  totalMarks: z.coerce.number().min(1).max(1000).optional(),
  isPublished: z.boolean().optional(),
  isLocked: z.boolean().optional(),
});

function serialize(row: ExamScheduleRow) {
  return {
    ...row,
    isPublished: fromBool(row.isPublished),
    isLocked: fromBool(row.isLocked),
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(EXAM_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<ExamScheduleRow>(`SELECT * FROM ExamSchedule WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Exam schedule not found." }, { status: 404 });
  return NextResponse.json({ exam: serialize(row) });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole(EXAM_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<ExamScheduleRow>(`SELECT * FROM ExamSchedule WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Exam schedule not found." }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const wasLocked = fromBool(row.isLocked);
  const wasPublished = fromBool(row.isPublished);
  const lockOnly = Object.keys(data).length === 1 && data.isLocked !== undefined;

  // Locked rows are frozen — only the unlock itself is accepted.
  if (wasLocked && !lockOnly) {
    return NextResponse.json(
      { error: "This exam is locked by the Exam Controller. Unlock it before editing." },
      { status: 409 },
    );
  }

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (data.title !== undefined) { sets.push("title = ?"); setParams.push(data.title); }
  if (data.programSlug !== undefined) { sets.push("programSlug = ?"); setParams.push(data.programSlug.toLowerCase()); }
  if (data.semester !== undefined) { sets.push("semester = ?"); setParams.push(data.semester); }
  if (data.subject !== undefined) { sets.push("subject = ?"); setParams.push(data.subject); }
  if (data.examDate !== undefined) { sets.push("examDate = ?"); setParams.push(new Date(data.examDate).getTime()); }
  if (data.startTime !== undefined) { sets.push("startTime = ?"); setParams.push(data.startTime); }
  if (data.durationMin !== undefined) { sets.push("durationMin = ?"); setParams.push(data.durationMin); }
  if (data.venue !== undefined) { sets.push("venue = ?"); setParams.push(data.venue || null); }
  if (data.totalMarks !== undefined) { sets.push("totalMarks = ?"); setParams.push(data.totalMarks); }
  if (data.isPublished !== undefined) { sets.push("isPublished = ?"); setParams.push(data.isPublished ? 1 : 0); }
  if (data.isLocked !== undefined) { sets.push("isLocked = ?"); setParams.push(data.isLocked ? 1 : 0); }

  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(new Date().toISOString());
    setParams.push(id);
    await d1Exec(`UPDATE ExamSchedule SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<ExamScheduleRow>(`SELECT * FROM ExamSchedule WHERE id = ?`, id);

  const isPublishChange = data.isPublished !== undefined && data.isPublished !== wasPublished;
  const isLockChange = data.isLocked !== undefined && data.isLocked !== wasLocked;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isPublishChange || isLockChange ? "STATUS_CHANGE" : "UPDATE",
    entity: "ExamSchedule",
    entityId: id,
    before: {
      title: row.title,
      subject: row.subject,
      examDate: row.examDate,
      isPublished: wasPublished,
      isLocked: wasLocked,
    },
    after: updated
      ? {
          title: updated.title,
          subject: updated.subject,
          examDate: updated.examDate,
          isPublished: fromBool(updated.isPublished),
          isLocked: fromBool(updated.isLocked),
        }
      : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ exam: updated ? serialize(updated) : null });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(EXAM_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<ExamScheduleRow>(`SELECT * FROM ExamSchedule WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Exam schedule not found." }, { status: 404 });

  if (fromBool(row.isPublished)) {
    return NextResponse.json(
      { error: "Published exams cannot be deleted. Unpublish it first." },
      { status: 409 },
    );
  }
  if (fromBool(row.isLocked)) {
    return NextResponse.json(
      { error: "This exam is locked. Unlock it before deleting." },
      { status: 409 },
    );
  }

  await d1Exec(`DELETE FROM ExamSchedule WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "ExamSchedule",
    entityId: id,
    before: { title: row.title, subject: row.subject, programSlug: row.programSlug, semester: row.semester, examDate: row.examDate },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
