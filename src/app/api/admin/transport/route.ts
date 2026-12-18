/**
 * Transport / TransportRoute CRUD — list + create.
 *
 * Note: TransportRoute has no createdAt column. We order by routeName.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  routeName: z.string().min(2).max(160),
  routeCode: z.string().min(1).max(40),
  startPoint: z.string().min(1).max(160),
  endPoint: z.string().min(1).max(160),
  stopsJson: z.string().max(20000).optional().nullable(),
  distanceKm: z.number().min(0).max(5000).default(0),
  monthlyFare: z.number().min(0).max(1000000).default(0),
  isActive: z.boolean().default(true),
});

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

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<TransportRouteRow>(
    `SELECT * FROM TransportRoute ORDER BY routeName ASC LIMIT 100`,
  );
  return NextResponse.json({ routes: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid route record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("trt-");
  await d1Exec(
    `INSERT INTO TransportRoute (id, routeName, routeCode, startPoint, endPoint, stopsJson, distanceKm, monthlyFare, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.routeName,
    parsed.data.routeCode,
    parsed.data.startPoint,
    parsed.data.endPoint,
    parsed.data.stopsJson || null,
    parsed.data.distanceKm,
    parsed.data.monthlyFare,
    toBool(parsed.data.isActive),
  );

  const created = await d1QuerySingle<TransportRouteRow>(`SELECT * FROM TransportRoute WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "TransportRoute",
    entityId: id,
    after: { routeName: parsed.data.routeName, routeCode: parsed.data.routeCode },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ route: created ? mapRow(created) : null }, { status: 201 });
}
