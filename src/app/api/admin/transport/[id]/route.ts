/**
 * Transport / TransportRoute detail — GET / PATCH / DELETE (soft delete).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  routeName: z.string().min(2).max(160).optional(),
  routeCode: z.string().min(1).max(40).optional(),
  startPoint: z.string().min(1).max(160).optional(),
  endPoint: z.string().min(1).max(160).optional(),
  stopsJson: z.string().max(20000).optional().nullable(),
  distanceKm: z.number().min(0).max(5000).optional(),
  monthlyFare: z.number().min(0).max(1000000).optional(),
  isActive: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

type TransportRouteRow = {
  id: string;
  routeName: string;
  routeCode: string;
  startPoint: string;
  endPoint: string;
  stopsJson: string | null;
  distanceKm: number;
  monthlyFare: number;
  isActive: number;
};

function mapRow(r: TransportRouteRow) {
  return { ...r, isActive: fromBool(r.isActive) };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const row = await d1QuerySingle<TransportRouteRow>(`SELECT * FROM TransportRoute WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Route not found." }, { status: 404 });
  return NextResponse.json({ route: mapRow(row) });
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

  const existing = await d1QuerySingle<TransportRouteRow>(`SELECT * FROM TransportRoute WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Route not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.routeName !== undefined) { sets.push("routeName = ?"); setParams.push(parsed.data.routeName); }
  if (parsed.data.routeCode !== undefined) { sets.push("routeCode = ?"); setParams.push(parsed.data.routeCode); }
  if (parsed.data.startPoint !== undefined) { sets.push("startPoint = ?"); setParams.push(parsed.data.startPoint); }
  if (parsed.data.endPoint !== undefined) { sets.push("endPoint = ?"); setParams.push(parsed.data.endPoint); }
  if (parsed.data.stopsJson !== undefined) { sets.push("stopsJson = ?"); setParams.push(parsed.data.stopsJson || null); }
  if (parsed.data.distanceKm !== undefined) { sets.push("distanceKm = ?"); setParams.push(parsed.data.distanceKm); }
  if (parsed.data.monthlyFare !== undefined) { sets.push("monthlyFare = ?"); setParams.push(parsed.data.monthlyFare); }
  if (parsed.data.isActive !== undefined) { sets.push("isActive = ?"); setParams.push(toBool(parsed.data.isActive)); }

  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE TransportRoute SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<TransportRouteRow>(`SELECT * FROM TransportRoute WHERE id = ?`, id);

  const isActiveToggle =
    parsed.data.isActive !== undefined && parsed.data.isActive !== fromBool(existing.isActive);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isActiveToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "TransportRoute",
    entityId: id,
    before: { routeName: existing.routeName, routeCode: existing.routeCode, isActive: fromBool(existing.isActive) },
    after: updated ? { routeName: updated.routeName, routeCode: updated.routeCode, isActive: fromBool(updated.isActive) } : undefined,
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ route: updated ? mapRow(updated) : null });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<TransportRouteRow>(`SELECT * FROM TransportRoute WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Route not found." }, { status: 404 });

  // Soft delete — set isActive = 0
  await d1Exec(`UPDATE TransportRoute SET isActive = 0 WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "TransportRoute",
    entityId: existing.id,
    before: { routeName: existing.routeName, isActive: fromBool(existing.isActive) },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
