import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { d1Query, d1Exec, genId } from "@/lib/d1";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const ROLES = ["SUPER_ADMIN", "CONTENT_EDITOR"] as const;

const themeSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().regex(/^[a-z0-9-]{2,60}$/),
  description: z.string().max(500).nullable().optional(),
  occasionType: z.enum(["NATIONAL", "RELIGIOUS", "INSTITUTIONAL", "SEASONAL"]),
  recurring: z.boolean().default(true),
  startMonth: z.number().int().min(1).max(12),
  startDay: z.number().int().min(1).max(31),
  endMonth: z.number().int().min(1).max(12),
  endDay: z.number().int().min(1).max(31),
  bannerText: z.string().max(160).nullable().optional(),
  greeting: z.string().max(300).nullable().optional(),
  illustrationUrl: z.string().max(500).nullable().optional(),
  palette: z.enum(["default", "greenwhite", "festive", "commemorative"]).default("default"),
  decorations: z.record(z.string(), z.boolean()).default({}),
  isActive: z.boolean().default(false),
  priority: z.number().int().min(0).max(100).default(0),
});

export async function GET() {
  const guard = await requireRole([...ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const themes = await d1Query<Record<string, unknown>>(
    `SELECT id, name, slug, description, occasionType, recurring, startMonth, startDay,
            endMonth, endDay, bannerText, greeting, illustrationUrl, palette,
            decorationsJson, isActive, priority, createdAt, updatedAt
     FROM SeasonalTheme ORDER BY priority DESC, name ASC`
  );
  return NextResponse.json({ themes });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole([...ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = themeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid theme." }, { status: 400 });
  }
  const d = parsed.data;
  const id = genId("theme");
  await d1Exec(
    `INSERT INTO SeasonalTheme (id, name, slug, description, occasionType, recurring, startMonth, startDay,
       endMonth, endDay, bannerText, greeting, illustrationUrl, palette, decorationsJson, isActive, priority,
       createdAt, updatedAt)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'),datetime('now'))`,
    id, d.name, d.slug, d.description ?? null, d.occasionType, d.recurring ? 1 : 0,
    d.startMonth, d.startDay, d.endMonth, d.endDay, d.bannerText ?? null, d.greeting ?? null,
    d.illustrationUrl ?? null, d.palette, JSON.stringify(d.decorations), d.isActive ? 1 : 0, d.priority
  );
  await audit({
    actorEmail: guard.user.email, actorRole: guard.user.role, action: "CREATE",
    entity: "SeasonalTheme", entityId: id, after: { slug: d.slug, active: d.isActive },
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? undefined,
  });
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

const patchSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean().optional(),
  startMonth: z.number().int().min(1).max(12).optional(),
  startDay: z.number().int().min(1).max(31).optional(),
  endMonth: z.number().int().min(1).max(12).optional(),
  endDay: z.number().int().min(1).max(31).optional(),
  bannerText: z.string().max(160).nullable().optional(),
  palette: z.enum(["default", "greenwhite", "festive", "commemorative"]).optional(),
  decorations: z.record(z.string(), z.boolean()).optional(),
  priority: z.number().int().min(0).max(100).optional(),
});

export async function PATCH(req: NextRequest) {
  const guard = await requireRole([...ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  const { id, decorations, ...rest } = parsed.data;

  const sets: string[] = [];
  const vals: unknown[] = [];
  if (rest.isActive !== undefined) { sets.push("isActive = ?"); vals.push(rest.isActive ? 1 : 0); }
  if (rest.startMonth !== undefined) { sets.push("startMonth = ?"); vals.push(rest.startMonth); }
  if (rest.startDay !== undefined) { sets.push("startDay = ?"); vals.push(rest.startDay); }
  if (rest.endMonth !== undefined) { sets.push("endMonth = ?"); vals.push(rest.endMonth); }
  if (rest.endDay !== undefined) { sets.push("endDay = ?"); vals.push(rest.endDay); }
  if (rest.bannerText !== undefined) { sets.push("bannerText = ?"); vals.push(rest.bannerText); }
  if (rest.palette !== undefined) { sets.push("palette = ?"); vals.push(rest.palette); }
  if (rest.priority !== undefined) { sets.push("priority = ?"); vals.push(rest.priority); }
  if (decorations !== undefined) { sets.push("decorationsJson = ?"); vals.push(JSON.stringify(decorations)); }
  if (sets.length === 0) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  sets.push("updatedAt = datetime('now')");
  vals.push(id);

  await d1Exec(`UPDATE SeasonalTheme SET ${sets.join(", ")} WHERE id = ?`, ...vals);
  await audit({
    actorEmail: guard.user.email, actorRole: guard.user.role, action: "UPDATE",
    entity: "SeasonalTheme", entityId: id, after: rest,
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? undefined,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const guard = await requireRole([...ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  await d1Exec(`DELETE FROM SeasonalTheme WHERE id = ?`, id);
  await audit({
    actorEmail: guard.user.email, actorRole: guard.user.role, action: "DELETE",
    entity: "SeasonalTheme", entityId: id,
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? undefined,
  });
  return NextResponse.json({ ok: true });
}
