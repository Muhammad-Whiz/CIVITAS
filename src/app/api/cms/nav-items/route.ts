/**
 * Navigation items API — CMS navigation editor.
 *
 * GET    /                list header menus + footer links
 * POST   /                create a footer custom link
 * PATCH  /                update one item (header visibility/order, footer label/href/visibility)
 * DELETE /?id=…           delete a footer custom link
 *
 * RBAC: SUPER_ADMIN or CONTENT_EDITOR. Mutations audited.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { d1QuerySingle, d1Query, d1Exec, genId } from "@/lib/d1";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { revalidateTag, revalidatePath } from "next/cache";
import { listNavItems } from "@/lib/site-chrome";

export const dynamic = "force-dynamic";

const footerCreateSchema = z.object({
  label: z.string().min(1).max(80),
  href: z.string().min(1).max(300),
});

const patchSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(80).optional(),
  href: z.string().min(1).max(300).optional(),
  isVisible: z.boolean().optional(),
  move: z.enum(["up", "down"]).optional(),
});

export async function GET() {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  revalidateTag("site-chrome", "max");
  revalidatePath("/", "layout");
  const data = await listNavItems();
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const parsed = footerCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Label and href are required." }, { status: 400 });
  }

  const max = await d1QuerySingle<{ m: number | null }>(
    `SELECT MAX(sortOrder) AS m FROM NavItem WHERE location = 'FOOTER'`,
  );
  const id = genId("nv_");
  await d1Exec(
    `INSERT INTO NavItem (id, label, href, location, sortOrder, isVisible, updatedAt)
     VALUES (?, ?, ?, 'FOOTER', ?, 1, CURRENT_TIMESTAMP)`,
    id,
    parsed.data.label,
    parsed.data.href,
    (Number(max?.m ?? 0) || 0) + 10,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "NavItem",
    entityId: id,
    after: { ...parsed.data, location: "FOOTER" },
    ip: clientIp(req),
  });

  revalidateTag("site-chrome", "max");
  revalidatePath("/", "layout");
  const data = await listNavItems();
  return NextResponse.json(data, { status: 201, headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(req: NextRequest) {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  const { id, label, href, isVisible, move } = parsed.data;

  const row = await d1QuerySingle<{
    id: string;
    label: string;
    href: string;
    location: string;
    sortOrder: number;
    isVisible: number;
  }>(`SELECT id, label, href, location, sortOrder, isVisible FROM NavItem WHERE id = ?`, id);
  if (!row) return NextResponse.json({ error: "Item not found." }, { status: 404 });

  if (typeof isVisible === "boolean") {
    await d1Exec(
      `UPDATE NavItem SET isVisible = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      isVisible ? 1 : 0,
      id,
    );
  }
  if (label || href) {
    await d1Exec(
      `UPDATE NavItem SET label = COALESCE(?, label), href = COALESCE(?, href), updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      label ?? null,
      href ?? null,
      id,
    );
  }
  if (move) {
    const siblings = await d1Query<{ id: string; sortOrder: number }>(
      `SELECT id, sortOrder FROM NavItem WHERE location = ? ORDER BY sortOrder ASC`,
      row.location,
    );
    const idx = siblings.findIndex((s) => s.id === id);
    const neighbour = siblings[move === "up" ? idx - 1 : idx + 1];
    if (neighbour) {
      await d1Exec(
        `UPDATE NavItem SET sortOrder = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        Number(neighbour.sortOrder),
        id,
      );
      await d1Exec(
        `UPDATE NavItem SET sortOrder = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
        Number(row.sortOrder),
        neighbour.id,
      );
    }
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "NavItem",
    entityId: id,
    after: { label, href, isVisible, move },
    ip: clientIp(req),
  });

  revalidateTag("site-chrome", "max");
  revalidatePath("/", "layout");
  const data = await listNavItems();
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(req: NextRequest) {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ error: "id is required." }, { status: 400 });

  const row = await d1QuerySingle<{ id: string; label: string; location: string }>(
    `SELECT id, label, location FROM NavItem WHERE id = ?`,
    id,
  );
  if (!row) return NextResponse.json({ error: "Item not found." }, { status: 404 });
  if (row.location === "HEADER") {
    return NextResponse.json(
      { error: "Header menus are managed by toggling visibility, not deleting." },
      { status: 400 },
    );
  }

  await d1Exec(`DELETE FROM NavItem WHERE id = ?`, id);
  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "NavItem",
    entityId: id,
    before: { label: row.label },
    ip: clientIp(req),
  });

  revalidateTag("site-chrome", "max");
  revalidatePath("/", "layout");
  const data = await listNavItems();
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
