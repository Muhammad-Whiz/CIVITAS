/**
 * Inventory / Vendor CRUD — list + create.
 *
 * GET  /api/admin/inventory            — list vendors
 * POST /api/admin/inventory            — create vendor
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  name: z.string().min(2).max(160),
  category: z.enum(["general", "medical", "stationery", "equipment", "services"]).default("general"),
  contactPerson: z.string().max(160).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  email: z.string().email().max(160).optional().or(z.literal("")).nullable(),
  address: z.string().max(500).optional().nullable(),
  gstNumber: z.string().max(60).optional().nullable(),
  isActive: z.boolean().default(true),
});

type VendorRow = {
  id: string;
  name: string;
  category: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  gstNumber: string | null;
  isActive: number;
  createdAt: string;
};

function mapRow(r: VendorRow) {
  return { ...r, isActive: fromBool(r.isActive) };
}

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<VendorRow>(
    `SELECT * FROM Vendor ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ vendors: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid vendor record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("ven-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Vendor (id, name, category, contactPerson, phone, email, address, gstNumber, isActive, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.name,
    parsed.data.category,
    parsed.data.contactPerson || null,
    parsed.data.phone || null,
    parsed.data.email || null,
    parsed.data.address || null,
    parsed.data.gstNumber || null,
    toBool(parsed.data.isActive),
    now,
  );

  const created = await d1QuerySingle<VendorRow>(`SELECT * FROM Vendor WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Vendor",
    entityId: id,
    after: { name: parsed.data.name, category: parsed.data.category, isActive: parsed.data.isActive },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ vendor: created ? mapRow(created) : null }, { status: 201 });
}
