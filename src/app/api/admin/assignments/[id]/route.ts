/**
 * Assignments detail — GET / PATCH / DELETE.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  courseCode: z.string().max(40).optional().nullable(),
  description: z.string().max(4000).optional().nullable(),
  dueDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid due date").optional(),
  totalMarks: z.number().min(0).max(10000).optional(),
  status: z.enum(["open", "closed", "graded"]).optional(),
  createdBy: z.string().max(160).optional().nullable(),
});

type Params = { params: Promise<{ id: string }> };

type AssignmentRow = {
  id: string;
  title: string;
  courseCode: string | null;
  description: string | null;
  dueDate: string;
  totalMarks: number;
  status: string;
  createdBy: string | null;
  createdAt: string;
};

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<AssignmentRow>(`SELECT * FROM Assignment WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Assignment not found." }, { status: 404 });
  return NextResponse.json({ assignment: row });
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

  const existing = await d1QuerySingle<AssignmentRow>(`SELECT * FROM Assignment WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Assignment not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.title !== undefined) { sets.push("title = ?"); setParams.push(parsed.data.title); }
  if (parsed.data.courseCode !== undefined) { sets.push("courseCode = ?"); setParams.push(parsed.data.courseCode || null); }
  if (parsed.data.description !== undefined) { sets.push("description = ?"); setParams.push(parsed.data.description || null); }
  if (parsed.data.dueDate !== undefined) { sets.push("dueDate = ?"); setParams.push(new Date(parsed.data.dueDate).toISOString()); }
  if (parsed.data.totalMarks !== undefined) { sets.push("totalMarks = ?"); setParams.push(parsed.data.totalMarks); }
  if (parsed.data.status !== undefined) { sets.push("status = ?"); setParams.push(parsed.data.status); }
  if (parsed.data.createdBy !== undefined) { sets.push("createdBy = ?"); setParams.push(parsed.data.createdBy || null); }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE Assignment SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<AssignmentRow>(`SELECT * FROM Assignment WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "Assignment",
    entityId: id,
    before: { title: existing.title, status: existing.status },
    after: updated ? { title: updated.title, status: updated.status } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ assignment: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<AssignmentRow>(`SELECT * FROM Assignment WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Assignment not found." }, { status: 404 });

  await d1Exec(`DELETE FROM Assignment WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Assignment",
    entityId: existing.id,
    before: { title: existing.title },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
