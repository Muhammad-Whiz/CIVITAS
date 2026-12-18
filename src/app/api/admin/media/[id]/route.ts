import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const UPLOAD_ROLES = ["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN", "CONTENT_EDITOR"] as const;

const patchSchema = z.object({
  filename: z.string().min(1).max(140).optional(),
  folder: z.string().min(1).max(60).optional(),
  altText: z.string().max(300).nullable().optional(),
  caption: z.string().max(500).nullable().optional(),
  tags: z.string().max(200).nullable().optional(),
  usedIn: z.string().max(500).nullable().optional(),
});

/** PATCH /api/admin/media/[id] — edit metadata (rename, alt text, tags, folder) */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireRole([...UPLOAD_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }

  const before = await d1QuerySingle<Record<string, unknown>>(
    `SELECT id, filename, folder, altText, caption, tags, usedIn FROM MediaAsset WHERE id = ?`, id
  );
  if (!before) return NextResponse.json({ error: "Asset not found." }, { status: 404 });

  const d = parsed.data;
  const sets: string[] = [];
  const vals: unknown[] = [];
  if (d.filename !== undefined) { sets.push("filename = ?"); vals.push(d.filename.replace(/[^a-zA-Z0-9._-]/g, "_")); }
  if (d.folder !== undefined) { sets.push("folder = ?"); vals.push(d.folder.replace(/[^a-zA-Z0-9._-]/g, "-")); }
  if (d.altText !== undefined) { sets.push("altText = ?"); vals.push(d.altText); }
  if (d.caption !== undefined) { sets.push("caption = ?"); vals.push(d.caption); }
  if (d.tags !== undefined) { sets.push("tags = ?"); vals.push(d.tags); }
  if (d.usedIn !== undefined) { sets.push("usedIn = ?"); vals.push(d.usedIn); }
  if (sets.length === 0) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  sets.push("uploadedAt = uploadedAt"); // no-op keeps SQL valid
  vals.push(id);

  await d1Exec(`UPDATE MediaAsset SET ${sets.join(", ")} WHERE id = ?`, ...vals);

  await audit({
    actorEmail: guard.user.email, actorRole: guard.user.role, action: "UPDATE",
    entity: "MediaAsset", entityId: id, before, after: d,
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? undefined,
  });
  return NextResponse.json({ ok: true });
}

/**
 * DELETE /api/admin/media/[id] — hard-deletes an asset + chunks.
 * Metadata (usedIn) is returned to warn about in-use assets; the CMS UI asks
 * for confirmation before removing an asset marked as used.
 */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireRole([...UPLOAD_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await ctx.params;
  const asset = await d1QuerySingle<{ id: string; filename: string; usedIn: string | null }>(
    `SELECT id, filename, usedIn FROM MediaAsset WHERE id = ?`, id
  );
  if (!asset) return NextResponse.json({ error: "Asset not found." }, { status: 404 });

  await d1Exec(`DELETE FROM MediaChunk WHERE assetId = ?`, id);
  await d1Exec(`DELETE FROM MediaAsset WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email, actorRole: guard.user.role, action: "DELETE",
    entity: "MediaAsset", entityId: id, before: { filename: asset.filename, usedIn: asset.usedIn },
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? undefined,
  });
  return NextResponse.json({ ok: true, wasInUse: Boolean(asset.usedIn) });
}
