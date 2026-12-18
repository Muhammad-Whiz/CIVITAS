import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const DOC_ROLES = ["SUPER_ADMIN", "ACADEMIC_ADMIN", "CONTENT_EDITOR"] as const;

const CATEGORIES = [
  "PROSPECTUS",
  "ADMISSIONS",
  "FEES",
  "CRITERIA",
  "ACADEMIC_CALENDAR",
  "POLICIES",
  "FORMS",
  "NOTICES",
  "SYLLABUS",
] as const;

const VISIBILITIES = ["PUBLIC", "REGISTERED", "STAFF"] as const;
const FILE_TYPES = ["PDF", "DOC", "DOCX", "XLS", "XLSX", "PPT", "IMAGE", "LINK"] as const;

const patchSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  category: z.enum(CATEGORIES).optional(),
  version: z.string().max(20).optional(),
  fileUrl: z.string().url().max(1000).optional().or(z.literal("")),
  fileType: z.enum(FILE_TYPES).optional(),
  visibility: z.enum(VISIBILITIES).optional(),
  isPublished: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

type DocRow = {
  id: string;
  title: string;
  category: string;
  version: string;
  fileUrl: string | null;
  fileSize: number | null;
  fileType: string | null;
  visibility: string;
  isPublished: number;
  uploadedBy: string | null;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: DocRow) {
  return { ...r, isPublished: fromBool(r.isPublished) };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole([...DOC_ROLES, "ADMISSIONS_ADMIN", "FINANCE_ADMIN", "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const doc = await d1QuerySingle<DocRow>(`SELECT * FROM SiteDocument WHERE id = ?`, id);
  if (!doc) return NextResponse.json({ error: "Document not found." }, { status: 404 });
  return NextResponse.json({ document: mapRow(doc) });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...DOC_ROLES]);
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

  const existing = await d1QuerySingle<DocRow>(`SELECT * FROM SiteDocument WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Document not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.title !== undefined) {
    sets.push("title = ?");
    setParams.push(parsed.data.title);
  }
  if (parsed.data.category !== undefined) {
    sets.push("category = ?");
    setParams.push(parsed.data.category);
  }
  if (parsed.data.version !== undefined) {
    sets.push("version = ?");
    setParams.push(parsed.data.version);
  }
  if (parsed.data.fileUrl !== undefined) {
    sets.push("fileUrl = ?");
    setParams.push(parsed.data.fileUrl || null);
  }
  if (parsed.data.fileType !== undefined) {
    sets.push("fileType = ?");
    setParams.push(parsed.data.fileType);
  }
  if (parsed.data.visibility !== undefined) {
    sets.push("visibility = ?");
    setParams.push(parsed.data.visibility);
  }
  if (parsed.data.isPublished !== undefined) {
    sets.push("isPublished = ?");
    setParams.push(toBool(parsed.data.isPublished));
  }

  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(new Date().toISOString());
    setParams.push(id);
    await d1Exec(`UPDATE SiteDocument SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<DocRow>(`SELECT * FROM SiteDocument WHERE id = ?`, id);
  const updatedMapped = updated ? mapRow(updated) : null;

  const isPublishToggle =
    parsed.data.isPublished !== undefined && parsed.data.isPublished !== fromBool(existing.isPublished);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isPublishToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "SiteDocument",
    entityId: id,
    before: {
      title: existing.title,
      category: existing.category,
      version: existing.version,
      visibility: existing.visibility,
      isPublished: fromBool(existing.isPublished),
    },
    after: {
      title: updatedMapped?.title,
      category: updatedMapped?.category,
      version: updatedMapped?.version,
      visibility: updatedMapped?.visibility,
      isPublished: updatedMapped?.isPublished,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ document: updatedMapped });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...DOC_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<DocRow>(`SELECT * FROM SiteDocument WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Document not found." }, { status: 404 });

  await d1Exec(`DELETE FROM SiteDocument WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "SiteDocument",
    entityId: existing.id,
    before: { title: existing.title, category: existing.category, version: existing.version },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
