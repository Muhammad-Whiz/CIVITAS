/**
 * GET   /api/cms/homepage-sections — list homepage sections (CMS order)
 * PATCH /api/cms/homepage-sections — toggle visibility or reorder one section
 *       body: { key, isVisible?, move?: "up" | "down" }
 *
 * RBAC: SUPER_ADMIN or CONTENT_EDITOR. Every mutation is audited.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { revalidateTag, revalidatePath } from "next/cache";
import { listHomepageSections } from "@/lib/site-chrome";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  key: z.string().min(1).max(64),
  isVisible: z.boolean().optional(),
  move: z.enum(["up", "down"]).optional(),
});

export async function GET() {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  revalidateTag("site-chrome", "max");
  revalidatePath("/", "layout");
  const sections = await listHomepageSections();
  return NextResponse.json({ sections }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(req: NextRequest) {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const { key, isVisible, move } = parsed.data;

  const row = await d1QuerySingle<{ sortOrder: number }>(
    `SELECT sortOrder FROM HomepageSection WHERE key = ?`,
    key,
  );
  if (!row) {
    return NextResponse.json({ error: "Unknown section key." }, { status: 404 });
  }

  if (typeof isVisible === "boolean") {
    await d1Exec(
      `UPDATE HomepageSection SET isVisible = ?, updatedAt = CURRENT_TIMESTAMP WHERE key = ?`,
      isVisible ? 1 : 0,
      key,
    );
  }

  if (move) {
    const sections = await listHomepageSections();
    const idx = sections.findIndex((s) => s.key === key);
    const neighbour = sections[move === "up" ? idx - 1 : idx + 1];
    if (neighbour && neighbour.key !== key) {
      await d1Exec(
        `UPDATE HomepageSection SET sortOrder = ?, updatedAt = CURRENT_TIMESTAMP WHERE key = ?`,
        Number(neighbour.sortOrder),
        key,
      );
      await d1Exec(
        `UPDATE HomepageSection SET sortOrder = ?, updatedAt = CURRENT_TIMESTAMP WHERE key = ?`,
        Number(row.sortOrder),
        neighbour.key,
      );
    }
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "HomepageSection",
    entityId: key,
    after: { isVisible, move },
    ip: clientIp(req),
  });

  revalidateTag("site-chrome", "max");
  revalidatePath("/", "layout");
  const sections = await listHomepageSections();
  return NextResponse.json({ sections }, { headers: { "Cache-Control": "no-store" } });
}
