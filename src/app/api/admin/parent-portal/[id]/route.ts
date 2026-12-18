/**
 * Parent Portal / Parent detail — GET / PATCH / DELETE (soft delete).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  email: z.string().email().max(160).optional(),
  phone: z.string().max(40).optional().nullable(),
  cnic: z.string().max(20).optional().nullable(),
  occupation: z.string().max(160).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<ParentRow>(`SELECT * FROM Parent WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Parent not found." }, { status: 404 });
  return NextResponse.json({ parent: mapRow(row) });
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

  const existing = await d1QuerySingle<ParentRow>(`SELECT * FROM Parent WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Parent not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.name !== undefined) { sets.push("name = ?"); setParams.push(parsed.data.name); }
  if (parsed.data.email !== undefined) { sets.push("email = ?"); setParams.push(parsed.data.email); }
  if (parsed.data.phone !== undefined) { sets.push("phone = ?"); setParams.push(parsed.data.phone || null); }
  if (parsed.data.cnic !== undefined) { sets.push("cnic = ?"); setParams.push(parsed.data.cnic || null); }
  if (parsed.data.occupation !== undefined) { sets.push("occupation = ?"); setParams.push(parsed.data.occupation || null); }
  if (parsed.data.address !== undefined) { sets.push("address = ?"); setParams.push(parsed.data.address || null); }
  if (parsed.data.isActive !== undefined) { sets.push("isActive = ?"); setParams.push(toBool(parsed.data.isActive)); }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE Parent SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<ParentRow>(`SELECT * FROM Parent WHERE id = ?`, id);

  const isActiveToggle =
    parsed.data.isActive !== undefined && parsed.data.isActive !== fromBool(existing.isActive);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isActiveToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "Parent",
    entityId: id,
    before: { name: existing.name, email: existing.email, isActive: fromBool(existing.isActive) },
    after: updated ? { name: updated.name, email: updated.email, isActive: fromBool(updated.isActive) } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ parent: updated ? mapRow(updated) : null });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<ParentRow>(`SELECT * FROM Parent WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Parent not found." }, { status: 404 });

  // Soft delete — set isActive = 0
  await d1Exec(`UPDATE Parent SET isActive = 0 WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Parent",
    entityId: existing.id,
    before: { name: existing.name, isActive: fromBool(existing.isActive) },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
