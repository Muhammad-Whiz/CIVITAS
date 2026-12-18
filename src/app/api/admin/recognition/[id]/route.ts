import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const patchSchema = z.object({
  isPublished: z.boolean(),
});

type Params = { params: Promise<{ id: string }> };

type RecognitionRow = {
  id: string;
  name: string;
  shortName: string;
  category: string;
  relationshipType: string;
  description: string;
  detail: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  verifiedAt: string | null;
  sortOrder: number;
  isPublished: number;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: RecognitionRow) {
  return { ...r, isPublished: fromBool(r.isPublished) };
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide an isPublished boolean." }, { status: 400 });
  }

  const existing = await d1QuerySingle<RecognitionRow>(
    `SELECT * FROM Recognition WHERE id = ?`,
    id
  );
  if (!existing) return NextResponse.json({ error: "Recognition entry not found." }, { status: 404 });

  const now = new Date().toISOString();
  await d1Exec(
    `UPDATE Recognition SET isPublished = ?, updatedAt = ? WHERE id = ?`,
    toBool(parsed.data.isPublished),
    now,
    id
  );

  const updated = await d1QuerySingle<RecognitionRow>(
    `SELECT * FROM Recognition WHERE id = ?`,
    id
  );
  const updatedMapped = updated ? mapRow(updated) : null;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "STATUS_CHANGE",
    entity: "Recognition",
    entityId: existing.shortName,
    before: { isPublished: fromBool(existing.isPublished) },
    after: { isPublished: parsed.data.isPublished },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ recognition: updatedMapped });
}
