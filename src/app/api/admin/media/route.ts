import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { validateAndUpload, listMedia } from "@/lib/media";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const UPLOAD_ROLES = ["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN", "FINANCE_ADMIN", "CONTENT_EDITOR"] as const;

/** GET /api/admin/media — list assets (search, folder, mime filters) */
export async function GET(req: NextRequest) {
  const guard = await requireRole([...UPLOAD_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { searchParams } = new URL(req.url);
  const assets = await listMedia({
    search: searchParams.get("q") ?? undefined,
    folder: searchParams.get("folder") ?? undefined,
    mime: searchParams.get("mime") ?? undefined,
    limit: Number(searchParams.get("limit") ?? 200),
  });
  return NextResponse.json({ assets });
}

/** POST /api/admin/media — multipart upload with server-side validation */
export async function POST(req: NextRequest) {
  const guard = await requireRole([...UPLOAD_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const result = await validateAndUpload(formData, guard.user);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "MediaAsset",
    entityId: result.assetId,
    after: { url: result.url },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true, assetId: result.assetId, url: result.url }, { status: 201 });
}
