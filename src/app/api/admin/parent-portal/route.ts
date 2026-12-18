/**
 * Parent Portal / Parent CRUD — list + create.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  name: z.string().min(2).max(160),
  email: z.string().email().max(160),
  phone: z.string().max(40).optional().nullable(),
  cnic: z.string().max(20).optional().nullable(),
  occupation: z.string().max(160).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  isActive: z.boolean().default(true),
});

type ParentRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  cnic: string | null;
  occupation: string | null;
  address: string | null;
  isActive: number;
  createdAt: string;
};

function mapRow(r: ParentRow) {
  return { ...r, isActive: fromBool(r.isActive) };
}

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<ParentRow>(
    `SELECT * FROM Parent ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ parents: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid parent record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("par-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Parent (id, name, email, phone, cnic, occupation, address, isActive, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.name,
    parsed.data.email,
    parsed.data.phone || null,
    parsed.data.cnic || null,
    parsed.data.occupation || null,
    parsed.data.address || null,
    toBool(parsed.data.isActive),
    now,
  );

  const created = await d1QuerySingle<ParentRow>(`SELECT * FROM Parent WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Parent",
    entityId: id,
    after: { name: parsed.data.name, email: parsed.data.email },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ parent: created ? mapRow(created) : null }, { status: 201 });
}
