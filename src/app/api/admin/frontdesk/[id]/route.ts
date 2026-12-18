/**
 * Front Desk / VisitorLog detail — GET / PATCH / DELETE.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  visitorName: z.string().min(2).max(160).optional(),
  cnic: z.string().max(20).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  purpose: z.string().min(2).max(200).optional(),
  personToMeet: z.string().min(2).max(160).optional(),
  checkInAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid check-in time").optional(),
  checkOutAt: z.string().refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Provide a valid check-out time").optional().nullable(),
  status: z.enum(["checked_in", "checked_out"]).optional(),
  notes: z.string().max(2000).optional().nullable(),
});

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<VisitorLogRow>(`SELECT * FROM VisitorLog WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Visitor record not found." }, { status: 404 });
  return NextResponse.json({ visitor: row });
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

  const existing = await d1QuerySingle<VisitorLogRow>(`SELECT * FROM VisitorLog WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Visitor record not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.visitorName !== undefined) { sets.push("visitorName = ?"); setParams.push(parsed.data.visitorName); }
  if (parsed.data.cnic !== undefined) { sets.push("cnic = ?"); setParams.push(parsed.data.cnic || null); }
  if (parsed.data.phone !== undefined) { sets.push("phone = ?"); setParams.push(parsed.data.phone || null); }
  if (parsed.data.purpose !== undefined) { sets.push("purpose = ?"); setParams.push(parsed.data.purpose); }
  if (parsed.data.personToMeet !== undefined) { sets.push("personToMeet = ?"); setParams.push(parsed.data.personToMeet); }
  if (parsed.data.checkInAt !== undefined) { sets.push("checkInAt = ?"); setParams.push(new Date(parsed.data.checkInAt).toISOString()); }
  if (parsed.data.checkOutAt !== undefined) {
    sets.push("checkOutAt = ?");
    setParams.push(parsed.data.checkOutAt === "" ? null : (parsed.data.checkOutAt ? new Date(parsed.data.checkOutAt).toISOString() : null));
  }
  if (parsed.data.status !== undefined) { sets.push("status = ?"); setParams.push(parsed.data.status); }
  if (parsed.data.notes !== undefined) { sets.push("notes = ?"); setParams.push(parsed.data.notes || null); }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE VisitorLog SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<VisitorLogRow>(`SELECT * FROM VisitorLog WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "VisitorLog",
    entityId: id,
    before: { visitorName: existing.visitorName, status: existing.status },
    after: updated ? { visitorName: updated.visitorName, status: updated.status } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ visitor: updated });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<VisitorLogRow>(`SELECT * FROM VisitorLog WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Visitor record not found." }, { status: 404 });

  await d1Exec(`DELETE FROM VisitorLog WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "VisitorLog",
    entityId: existing.id,
    before: { visitorName: existing.visitorName, purpose: existing.purpose },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
