import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const SUPER_ADMIN_ROLE = ["SUPER_ADMIN"] as const;

const CATEGORIES = ["general", "contact", "social", "seo", "admissions", "fees"] as const;

const patchSchema = z.object({
  key: z.string().min(1).max(120),
  value: z.string().max(4000),
  category: z.enum(CATEGORIES).optional(),
});

type SettingRow = {
  id: string;
  key: string;
  value: string;
  category: string;
  updatedAt: string;
};

export async function GET() {
  const guard = await requireRole([...SUPER_ADMIN_ROLE]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const settings = await d1Query<SettingRow>(
    `SELECT * FROM SiteSetting ORDER BY category ASC, key ASC`
  );

  // Group by category
  const grouped: Record<string, { key: string; value: string; updatedAt: string }[]> = {};
  for (const s of settings) {
    if (!grouped[s.category]) grouped[s.category] = [];
    grouped[s.category].push({
      key: s.key,
      value: s.value,
      updatedAt: s.updatedAt,
    });
  }
  return NextResponse.json({ settings: grouped });
}

export async function PATCH(req: NextRequest) {
  const guard = await requireRole([...SUPER_ADMIN_ROLE]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid setting.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const existing = await d1QuerySingle<SettingRow>(
    `SELECT * FROM SiteSetting WHERE key = ?`,
    parsed.data.key
  );
  if (!existing) {
    return NextResponse.json(
      { error: `Setting "${parsed.data.key}" not found. Add it through the seed script or migration.` },
      { status: 404 }
    );
  }

  const now = new Date().toISOString();
  if (parsed.data.category) {
    await d1Exec(
      `UPDATE SiteSetting SET value = ?, category = ?, updatedAt = ? WHERE key = ?`,
      parsed.data.value,
      parsed.data.category,
      now,
      parsed.data.key
    );
  } else {
    await d1Exec(
      `UPDATE SiteSetting SET value = ?, updatedAt = ? WHERE key = ?`,
      parsed.data.value,
      now,
      parsed.data.key
    );
  }

  const updated = await d1QuerySingle<SettingRow>(
    `SELECT * FROM SiteSetting WHERE key = ?`,
    parsed.data.key
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "SiteSetting",
    entityId: updated?.key,
    before: { key: existing.key, value: existing.value, category: existing.category },
    after: { key: updated?.key, value: updated?.value, category: updated?.category },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({
    setting: {
      key: updated?.key,
      value: updated?.value,
      category: updated?.category,
      updatedAt: updated?.updatedAt,
    },
  });
}
