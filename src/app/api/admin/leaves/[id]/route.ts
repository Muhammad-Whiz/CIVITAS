/**
 * Leaves / LeaveApplication detail — GET / PATCH / DELETE.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  applicantName: z.string().min(2).max(160).optional(),
  applicantType: z.enum(["staff", "student"]).optional(),
  applicantId: z.string().max(60).optional().nullable(),
  leaveType: z.enum(["casual", "sick", "earned", "maternity", "unpaid"]).optional(),
  startDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid start date").optional(),
  endDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid end date").optional(),
  reason: z.string().min(2).max(4000).optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  reviewedBy: z.string().max(160).optional().nullable(),
});

type Params = { params: Promise<{ id: string }> };

type LeaveRow = {
  id: string;
  applicantName: string;
  applicantType: string;
  applicantId: string | null;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Leave application not found." }, { status: 404 });
  return NextResponse.json({ leave: row });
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

  const existing = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Leave application not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.applicantName !== undefined) { sets.push("applicantName = ?"); setParams.push(parsed.data.applicantName); }
  if (parsed.data.applicantType !== undefined) { sets.push("applicantType = ?"); setParams.push(parsed.data.applicantType); }
  if (parsed.data.applicantId !== undefined) { sets.push("applicantId = ?"); setParams.push(parsed.data.applicantId || null); }
  if (parsed.data.leaveType !== undefined) { sets.push("leaveType = ?"); setParams.push(parsed.data.leaveType); }
  if (parsed.data.startDate !== undefined) { sets.push("startDate = ?"); setParams.push(new Date(parsed.data.startDate).toISOString()); }
  if (parsed.data.endDate !== undefined) { sets.push("endDate = ?"); setParams.push(new Date(parsed.data.endDate).toISOString()); }
  if (parsed.data.reason !== undefined) { sets.push("reason = ?"); setParams.push(parsed.data.reason); }
  if (parsed.data.reviewedBy !== undefined) { sets.push("reviewedBy = ?"); setParams.push(parsed.data.reviewedBy || null); }
  if (parsed.data.status !== undefined) {
    sets.push("status = ?");
    setParams.push(parsed.data.status);
    // When status transitions out of pending, stamp reviewedAt if not already set.
    if (parsed.data.status !== "pending" && !existing.reviewedAt) {
      sets.push("reviewedAt = ?");
      setParams.push(new Date().toISOString());
    }
  }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE LeaveApplication SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);

  const statusChange =
    parsed.data.status !== undefined && parsed.data.status !== existing.status;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: statusChange ? "STATUS_CHANGE" : "UPDATE",
    entity: "LeaveApplication",
    entityId: id,
    before: { applicantName: existing.applicantName, status: existing.status },
    after: updated ? { applicantName: updated.applicantName, status: updated.status } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ leave: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Leave application not found." }, { status: 404 });

  await d1Exec(`DELETE FROM LeaveApplication WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "LeaveApplication",
    entityId: existing.id,
    before: { applicantName: existing.applicantName, leaveType: existing.leaveType },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
