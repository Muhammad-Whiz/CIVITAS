/**
 * Principal — Leave application decision API.
 *
 * PATCH /api/principal/leaves/[id]
 *   body: { status: "approved" | "rejected", note?: string }
 *   → sets status, reviewedBy ("Name <email>"), reviewedAt = now.
 *     `note` is not a schema column on LeaveApplication, so it is only
 *     recorded in the audit trail.
 *
 * Guarded: PRINCIPAL | SUPER_ADMIN. Decision is audit-logged (STATUS_CHANGE).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const PRINCIPAL_ROLES: Role[] = ["PRINCIPAL", "SUPER_ADMIN"];

type Params = { params: Promise<{ id: string }> };

type LeaveRow = {
  id: string;
  applicantName: string;
  applicantType: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
};

const patchSchema = z.object({
  status: z.enum(["approved", "rejected"], { message: "Decision must be approved or rejected" }),
  note: z.string().trim().max(1000).optional(),
});

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(PRINCIPAL_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Leave application not found." }, { status: 404 });
  return NextResponse.json({ leave: row });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole(PRINCIPAL_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Leave application not found." }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid decision.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const reviewedBy = `${guard.user.name} <${guard.user.email}>`;
  // Epoch-ms integer matches the Prisma driver-adapter DateTime storage convention.
  const now = Date.now();

  await d1Exec(
    `UPDATE LeaveApplication SET status = ?, reviewedBy = ?, reviewedAt = ? WHERE id = ?`,
    parsed.data.status,
    reviewedBy,
    now,
    id,
  );

  const updated = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "STATUS_CHANGE",
    entity: "LeaveApplication",
    entityId: id,
    before: { applicantName: existing.applicantName, status: existing.status },
    after: {
      applicantName: existing.applicantName,
      status: parsed.data.status,
      reviewedBy,
      ...(parsed.data.note ? { note: parsed.data.note } : {}),
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ leave: updated });
}
