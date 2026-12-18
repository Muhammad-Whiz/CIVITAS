/**
 * Principal — Leave applications list API.
 *
 * GET /api/principal/leaves?status=pending
 *      → { leaves: LeaveRow[], counts: {pending, approved, rejected, total} }
 *
 * Guarded: PRINCIPAL | SUPER_ADMIN. Read-only; decisions are made via
 * PATCH /api/principal/leaves/[id].
 */
import { NextRequest, NextResponse } from "next/server";
import { d1Query } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";

export const dynamic = "force-dynamic";

const PRINCIPAL_ROLES: Role[] = ["PRINCIPAL", "SUPER_ADMIN"];
const STATUSES = ["pending", "approved", "rejected"] as const;

export type LeaveRow = {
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

export async function GET(req: NextRequest) {
  const guard = await requireRole(PRINCIPAL_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim() ?? "";

  let leaves: LeaveRow[];
  if (status && status !== "ALL" && (STATUSES as readonly string[]).includes(status)) {
    leaves = await d1Query<LeaveRow>(
      `SELECT * FROM LeaveApplication WHERE status = ? ORDER BY createdAt DESC LIMIT 200`,
      status,
    );
  } else {
    leaves = await d1Query<LeaveRow>(
      `SELECT * FROM LeaveApplication ORDER BY createdAt DESC LIMIT 200`,
    );
  }

  const countRows = await d1Query<{ status: string; c: number }>(
    `SELECT status, COUNT(*) AS c FROM LeaveApplication GROUP BY status`,
  );
  const counts = { pending: 0, approved: 0, rejected: 0 } as Record<string, number>;
  for (const row of countRows) counts[row.status] = row.c;

  return NextResponse.json({
    leaves,
    counts: { ...counts, total: leaves.length },
  });
}
