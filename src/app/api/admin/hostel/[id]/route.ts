/**
 * Hostel detail — GET / PATCH / DELETE.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  type: z.enum(["male", "female", "mixed"]).optional(),
  wardenName: z.string().max(160).optional().nullable(),
  wardenPhone: z.string().max(40).optional().nullable(),
  capacity: z.number().int().min(0).max(10000).optional(),
  address: z.string().max(500).optional().nullable(),
});

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<HostelRow>(`SELECT * FROM Hostel WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Hostel not found." }, { status: 404 });
  return NextResponse.json({ hostel: row });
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

  const existing = await d1QuerySingle<HostelRow>(`SELECT * FROM Hostel WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Hostel not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.name !== undefined) { sets.push("name = ?"); setParams.push(parsed.data.name); }
  if (parsed.data.type !== undefined) { sets.push("type = ?"); setParams.push(parsed.data.type); }
  if (parsed.data.wardenName !== undefined) { sets.push("wardenName = ?"); setParams.push(parsed.data.wardenName || null); }
  if (parsed.data.wardenPhone !== undefined) { sets.push("wardenPhone = ?"); setParams.push(parsed.data.wardenPhone || null); }
  if (parsed.data.capacity !== undefined) { sets.push("capacity = ?"); setParams.push(parsed.data.capacity); }
  if (parsed.data.address !== undefined) { sets.push("address = ?"); setParams.push(parsed.data.address || null); }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE Hostel SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<HostelRow>(`SELECT * FROM Hostel WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "Hostel",
    entityId: id,
    before: { name: existing.name, type: existing.type, capacity: existing.capacity },
    after: updated ? { name: updated.name, type: updated.type, capacity: updated.capacity } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ hostel: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<HostelRow>(`SELECT * FROM Hostel WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Hostel not found." }, { status: 404 });

  await d1Exec(`DELETE FROM Hostel WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Hostel",
    entityId: existing.id,
    before: { name: existing.name, type: existing.type },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
