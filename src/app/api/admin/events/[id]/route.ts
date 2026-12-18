import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const EVENT_ROLES = ["SUPER_ADMIN", "ACADEMIC_ADMIN", "CONTENT_EDITOR"] as const;

const CATEGORIES = ["Campus", "Clinical", "Academic", "Community", "Sports"] as const;

const patchSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  description: z.string().max(4000).optional(),
  category: z.enum(CATEGORIES).optional(),
  startsAt: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid start date/time")
    .optional(),
  endsAt: z
    .string()
    .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Provide a valid end date/time")
    .optional(),
  location: z.string().max(200).optional(),
  coverUrl: z.string().url().max(500).optional().or(z.literal("")),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

type EventRow = {
  id: string;
  title: string;
  description: string;
  category: string;
  startsAt: string;
  endsAt: string | null;
  location: string | null;
  organizerId: string | null;
  coverUrl: string | null;
  isPublished: number;
  isFeatured: number;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: EventRow) {
  return {
    ...r,
    isPublished: fromBool(r.isPublished),
    isFeatured: fromBool(r.isFeatured),
  };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole([...EVENT_ROLES, "ADMISSIONS_ADMIN", "FINANCE_ADMIN", "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const event = await d1QuerySingle<EventRow>(`SELECT * FROM CampusEvent WHERE id = ?`, id);
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  return NextResponse.json({ event: mapRow(event) });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...EVENT_ROLES]);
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

  const existing = await d1QuerySingle<EventRow>(`SELECT * FROM CampusEvent WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Event not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.title !== undefined) {
    sets.push("title = ?");
    setParams.push(parsed.data.title);
  }
  if (parsed.data.description !== undefined) {
    sets.push("description = ?");
    setParams.push(parsed.data.description);
  }
  if (parsed.data.category !== undefined) {
    sets.push("category = ?");
    setParams.push(parsed.data.category);
  }
  if (parsed.data.startsAt !== undefined) {
    sets.push("startsAt = ?");
    setParams.push(new Date(parsed.data.startsAt).toISOString());
  }
  if (parsed.data.endsAt !== undefined) {
    sets.push("endsAt = ?");
    setParams.push(parsed.data.endsAt === "" ? null : new Date(parsed.data.endsAt).toISOString());
  }
  if (parsed.data.location !== undefined) {
    sets.push("location = ?");
    setParams.push(parsed.data.location || null);
  }
  if (parsed.data.coverUrl !== undefined) {
    sets.push("coverUrl = ?");
    setParams.push(parsed.data.coverUrl || null);
  }
  if (parsed.data.isPublished !== undefined) {
    sets.push("isPublished = ?");
    setParams.push(toBool(parsed.data.isPublished));
  }
  if (parsed.data.isFeatured !== undefined) {
    sets.push("isFeatured = ?");
    setParams.push(toBool(parsed.data.isFeatured));
  }

  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(new Date().toISOString());
    setParams.push(id);
    await d1Exec(`UPDATE CampusEvent SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<EventRow>(`SELECT * FROM CampusEvent WHERE id = ?`, id);
  const updatedMapped = updated ? mapRow(updated) : null;

  const isPublishToggle =
    parsed.data.isPublished !== undefined && parsed.data.isPublished !== fromBool(existing.isPublished);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isPublishToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "CampusEvent",
    entityId: id,
    before: {
      title: existing.title,
      category: existing.category,
      isPublished: fromBool(existing.isPublished),
      isFeatured: fromBool(existing.isFeatured),
    },
    after: {
      title: updatedMapped?.title,
      category: updatedMapped?.category,
      isPublished: updatedMapped?.isPublished,
      isFeatured: updatedMapped?.isFeatured,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ event: updatedMapped });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...EVENT_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<EventRow>(`SELECT * FROM CampusEvent WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Event not found." }, { status: 404 });

  await d1Exec(`DELETE FROM CampusEvent WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "CampusEvent",
    entityId: existing.id,
    before: { title: existing.title, category: existing.category },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
