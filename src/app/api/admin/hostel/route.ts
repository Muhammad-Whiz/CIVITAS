/**
 * Hostel CRUD — list + create.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  name: z.string().min(2).max(160),
  type: z.enum(["male", "female", "mixed"]).default("male"),
  wardenName: z.string().max(160).optional().nullable(),
  wardenPhone: z.string().max(40).optional().nullable(),
  capacity: z.number().int().min(0).max(10000).default(0),
  address: z.string().max(500).optional().nullable(),
});

type HostelRow = {
  id: string;
  name: string;
  type: string;
  wardenName: string | null;
  wardenPhone: string | null;
  capacity: number;
  address: string | null;
  createdAt: string;
};

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<HostelRow>(
    `SELECT * FROM Hostel ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ hostels: rows });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid hostel record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("hos-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Hostel (id, name, type, wardenName, wardenPhone, capacity, address, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.name,
    parsed.data.type,
    parsed.data.wardenName || null,
    parsed.data.wardenPhone || null,
    parsed.data.capacity,
    parsed.data.address || null,
    now,
  );

  const created = await d1QuerySingle<HostelRow>(`SELECT * FROM Hostel WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Hostel",
    entityId: id,
    after: { name: parsed.data.name, type: parsed.data.type, capacity: parsed.data.capacity },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ hostel: created }, { status: 201 });
}
