/**
 * Front Desk / VisitorLog CRUD — list + create.
 *
 * Note: VisitorLog has no createdAt column. We order by datetime(checkInAt) DESC.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  visitorName: z.string().min(2).max(160),
  cnic: z.string().max(20).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  purpose: z.string().min(2).max(200),
  personToMeet: z.string().min(2).max(160),
  checkInAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid check-in time").optional(),
  checkOutAt: z.string().refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Provide a valid check-out time").optional().nullable(),
  status: z.enum(["checked_in", "checked_out"]).default("checked_in"),
  notes: z.string().max(2000).optional().nullable(),
});

type VisitorLogRow = {
  id: string;
  visitorName: string;
  cnic: string | null;
  phone: string | null;
  purpose: string;
  personToMeet: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: string;
  notes: string | null;
};

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<VisitorLogRow>(
    `SELECT * FROM VisitorLog ORDER BY datetime(checkInAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ visitors: rows });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid visitor record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("vis-");
  const now = new Date().toISOString();
  const checkInAt = parsed.data.checkInAt ? new Date(parsed.data.checkInAt).toISOString() : now;
  const checkOutAt = parsed.data.checkOutAt ? new Date(parsed.data.checkOutAt).toISOString() : null;

  await d1Exec(
    `INSERT INTO VisitorLog (id, visitorName, cnic, phone, purpose, personToMeet, checkInAt, checkOutAt, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.visitorName,
    parsed.data.cnic || null,
    parsed.data.phone || null,
    parsed.data.purpose,
    parsed.data.personToMeet,
    checkInAt,
    checkOutAt,
    parsed.data.status,
    parsed.data.notes || null,
  );

  const created = await d1QuerySingle<VisitorLogRow>(`SELECT * FROM VisitorLog WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "VisitorLog",
    entityId: id,
    after: { visitorName: parsed.data.visitorName, purpose: parsed.data.purpose, personToMeet: parsed.data.personToMeet },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ visitor: created }, { status: 201 });
}
