/**
 * Inventory / Vendor detail — GET / PATCH / DELETE (soft delete).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  category: z.enum(["general", "medical", "stationery", "equipment", "services"]).optional(),
  contactPerson: z.string().max(160).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  email: z.string().email().max(160).optional().or(z.literal("")).nullable(),
  address: z.string().max(500).optional().nullable(),
  gstNumber: z.string().max(60).optional().nullable(),
  isActive: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<VendorRow>(`SELECT * FROM Vendor WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Vendor not found." }, { status: 404 });
  return NextResponse.json({ vendor: mapRow(row) });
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

  const existing = await d1QuerySingle<VendorRow>(`SELECT * FROM Vendor WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Vendor not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.name !== undefined) { sets.push("name = ?"); setParams.push(parsed.data.name); }
  if (parsed.data.category !== undefined) { sets.push("category = ?"); setParams.push(parsed.data.category); }
  if (parsed.data.contactPerson !== undefined) { sets.push("contactPerson = ?"); setParams.push(parsed.data.contactPerson || null); }
  if (parsed.data.phone !== undefined) { sets.push("phone = ?"); setParams.push(parsed.data.phone || null); }
  if (parsed.data.email !== undefined) { sets.push("email = ?"); setParams.push(parsed.data.email || null); }
  if (parsed.data.address !== undefined) { sets.push("address = ?"); setParams.push(parsed.data.address || null); }
  if (parsed.data.gstNumber !== undefined) { sets.push("gstNumber = ?"); setParams.push(parsed.data.gstNumber || null); }
  if (parsed.data.isActive !== undefined) { sets.push("isActive = ?"); setParams.push(toBool(parsed.data.isActive)); }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE Vendor SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<VendorRow>(`SELECT * FROM Vendor WHERE id = ?`, id);

  const isActiveToggle =
    parsed.data.isActive !== undefined && parsed.data.isActive !== fromBool(existing.isActive);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isActiveToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "Vendor",
    entityId: id,
    before: { name: existing.name, category: existing.category, isActive: fromBool(existing.isActive) },
    after: updated ? { name: updated.name, category: updated.category, isActive: fromBool(updated.isActive) } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ vendor: updated ? mapRow(updated) : null });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<VendorRow>(`SELECT * FROM Vendor WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Vendor not found." }, { status: 404 });

  // Soft delete — set isActive = 0 (preserve record for audit / referential integrity)
  await d1Exec(`UPDATE Vendor SET isActive = 0 WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Vendor",
    entityId: existing.id,
    before: { name: existing.name, isActive: fromBool(existing.isActive) },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
