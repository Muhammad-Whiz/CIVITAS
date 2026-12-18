/**
 * Scholarships CRUD — list + create.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  name: z.string().min(2).max(160),
  description: z.string().max(4000).optional().nullable(),
  type: z.enum(["merit", "need", "sports", "minority", "staff_child"]).default("merit"),
  amount: z.number().min(0).max(10000000).default(0),
  percentage: z.number().min(0).max(100).optional().nullable(),
  eligibility: z.string().max(2000).optional().nullable(),
  isActive: z.boolean().default(true),
});

type ScholarshipRow = {
  id: string;
  name: string;
  description: string | null;
  type: string;
  amount: number;
  percentage: number | null;
  eligibility: string | null;
  isActive: number;
  createdAt: string;
};

function mapRow(r: ScholarshipRow) {
  return { ...r, isActive: fromBool(r.isActive) };
}

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<ScholarshipRow>(
    `SELECT * FROM Scholarship ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ scholarships: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid scholarship record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("sch-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Scholarship (id, name, description, type, amount, percentage, eligibility, isActive, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.name,
    parsed.data.description || null,
    parsed.data.type,
    parsed.data.amount,
    parsed.data.percentage ?? null,
    parsed.data.eligibility || null,
    toBool(parsed.data.isActive),
    now,
  );

  const created = await d1QuerySingle<ScholarshipRow>(`SELECT * FROM Scholarship WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Scholarship",
    entityId: id,
    after: { name: parsed.data.name, type: parsed.data.type, amount: parsed.data.amount },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ scholarship: created ? mapRow(created) : null }, { status: 201 });
}
