/**
 * Leaves / LeaveApplication CRUD — list + create.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  applicantName: z.string().min(2).max(160),
  applicantType: z.enum(["staff", "student"]).default("staff"),
  applicantId: z.string().max(60).optional().nullable(),
  leaveType: z.enum(["casual", "sick", "earned", "maternity", "unpaid"]),
  startDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid start date"),
  endDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid end date"),
  reason: z.string().min(2).max(4000),
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
  reviewedBy: z.string().max(160).optional().nullable(),
});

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

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<LeaveRow>(
    `SELECT * FROM LeaveApplication ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ leaves: rows });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid leave application.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("lv-");
  const now = new Date().toISOString();
  const startDate = new Date(parsed.data.startDate).toISOString();
  const endDate = new Date(parsed.data.endDate).toISOString();

  await d1Exec(
    `INSERT INTO LeaveApplication (id, applicantName, applicantType, applicantId, leaveType, startDate, endDate, reason, status, reviewedBy, reviewedAt, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.applicantName,
    parsed.data.applicantType,
    parsed.data.applicantId || null,
    parsed.data.leaveType,
    startDate,
    endDate,
    parsed.data.reason,
    parsed.data.status,
    parsed.data.reviewedBy || null,
    parsed.data.status !== "pending" ? now : null,
    now,
  );

  const created = await d1QuerySingle<LeaveRow>(`SELECT * FROM LeaveApplication WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "LeaveApplication",
    entityId: id,
    after: { applicantName: parsed.data.applicantName, leaveType: parsed.data.leaveType, status: parsed.data.status },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ leave: created }, { status: 201 });
}
