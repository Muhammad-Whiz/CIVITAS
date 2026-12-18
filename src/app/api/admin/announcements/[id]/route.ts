import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const ANNOUNCEMENT_ROLES = ["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN", "CONTENT_EDITOR"] as const;

const patchSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  body: z.string().min(3).max(4000).optional(),
  audience: z.enum(["PUBLIC", "STUDENT", "STAFF", "ALL"]).optional(),
  category: z.enum(["General", "Academic", "Admissions", "Finance", "Event"]).optional(),
  isPinned: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  audience: string;
  category: string;
  isPinned: number;
  isPublished: number;
  publishedAt: string;
  createdAt: string;
};

function mapRow(r: AnnouncementRow) {
  return {
    ...r,
    isPinned: fromBool(r.isPinned),
    isPublished: fromBool(r.isPublished),
  };
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...ANNOUNCEMENT_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const existing = await d1QuerySingle<AnnouncementRow>(
    `SELECT * FROM Announcement WHERE id = ?`,
    id
  );
  if (!existing) return NextResponse.json({ error: "Announcement not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.title !== undefined) {
    sets.push("title = ?");
    setParams.push(parsed.data.title);
  }
  if (parsed.data.body !== undefined) {
    sets.push("body = ?");
    setParams.push(parsed.data.body);
  }
  if (parsed.data.audience !== undefined) {
    sets.push("audience = ?");
    setParams.push(parsed.data.audience);
  }
  if (parsed.data.category !== undefined) {
    sets.push("category = ?");
    setParams.push(parsed.data.category);
  }
  if (parsed.data.isPinned !== undefined) {
    sets.push("isPinned = ?");
    setParams.push(toBool(parsed.data.isPinned));
  }
  if (parsed.data.isPublished !== undefined) {
    sets.push("isPublished = ?");
    setParams.push(toBool(parsed.data.isPublished));
    sets.push("publishedAt = CURRENT_TIMESTAMP");
  }
  if (sets.length > 0) {
    setParams.push(id);
    await d1Exec(`UPDATE Announcement SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<AnnouncementRow>(
    `SELECT * FROM Announcement WHERE id = ?`,
    id
  );
  const updatedMapped = updated ? mapRow(updated) : null;

  const isPublishToggle =
    parsed.data.isPublished !== undefined && parsed.data.isPublished !== fromBool(existing.isPublished);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isPublishToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "Announcement",
    entityId: id,
    before: {
      title: existing.title,
      audience: existing.audience,
      category: existing.category,
      isPinned: fromBool(existing.isPinned),
      isPublished: fromBool(existing.isPublished),
    },
    after: {
      title: updatedMapped?.title,
      audience: updatedMapped?.audience,
      category: updatedMapped?.category,
      isPinned: updatedMapped?.isPinned,
      isPublished: updatedMapped?.isPublished,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ announcement: updatedMapped });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...ANNOUNCEMENT_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<AnnouncementRow>(
    `SELECT * FROM Announcement WHERE id = ?`,
    id
  );
  if (!existing) return NextResponse.json({ error: "Announcement not found." }, { status: 404 });

  await d1Exec(`DELETE FROM Announcement WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Announcement",
    entityId: existing.id,
    before: { title: existing.title, audience: existing.audience, category: existing.category },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
