/**
 * Scholarships detail — GET / PATCH / DELETE (soft delete).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  description: z.string().max(4000).optional().nullable(),
  type: z.enum(["merit", "need", "sports", "minority", "staff_child"]).optional(),
  amount: z.number().min(0).max(10000000).optional(),
  percentage: z.number().min(0).max(100).optional().nullable(),
  eligibility: z.string().max(2000).optional().nullable(),
  isActive: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<ScholarshipRow>(`SELECT * FROM Scholarship WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Scholarship not found." }, { status: 404 });
  return NextResponse.json({ scholarship: mapRow(row) });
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

  const existing = await d1QuerySingle<ScholarshipRow>(`SELECT * FROM Scholarship WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Scholarship not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.name !== undefined) { sets.push("name = ?"); setParams.push(parsed.data.name); }
  if (parsed.data.description !== undefined) { sets.push("description = ?"); setParams.push(parsed.data.description || null); }
  if (parsed.data.type !== undefined) { sets.push("type = ?"); setParams.push(parsed.data.type); }
  if (parsed.data.amount !== undefined) { sets.push("amount = ?"); setParams.push(parsed.data.amount); }
  if (parsed.data.percentage !== undefined) { sets.push("percentage = ?"); setParams.push(parsed.data.percentage ?? null); }
  if (parsed.data.eligibility !== undefined) { sets.push("eligibility = ?"); setParams.push(parsed.data.eligibility || null); }
  if (parsed.data.isActive !== undefined) { sets.push("isActive = ?"); setParams.push(toBool(parsed.data.isActive)); }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE Scholarship SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<ScholarshipRow>(`SELECT * FROM Scholarship WHERE id = ?`, id);

  const isActiveToggle =
    parsed.data.isActive !== undefined && parsed.data.isActive !== fromBool(existing.isActive);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isActiveToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "Scholarship",
    entityId: id,
    before: { name: existing.name, type: existing.type, isActive: fromBool(existing.isActive) },
    after: updated ? { name: updated.name, type: updated.type, isActive: fromBool(updated.isActive) } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ scholarship: updated ? mapRow(updated) : null });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<ScholarshipRow>(`SELECT * FROM Scholarship WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Scholarship not found." }, { status: 404 });

  // Soft delete — set isActive = 0
  await d1Exec(`UPDATE Scholarship SET isActive = 0 WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Scholarship",
    entityId: existing.id,
    before: { name: existing.name, isActive: fromBool(existing.isActive) },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
