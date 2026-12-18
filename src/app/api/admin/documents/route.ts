import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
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

const createSchema = z.object({
  title: z.string().min(3).max(200),
  category: z.enum(CATEGORIES).default("NOTICES"),
  version: z.string().max(20).default("1.0"),
  fileUrl: z.string().url().max(1000).optional().or(z.literal("")),
  fileType: z.enum(FILE_TYPES).default("PDF"),
  visibility: z.enum(VISIBILITIES).default("PUBLIC"),
  isPublished: z.boolean().default(true),
});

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

export async function GET() {
  const guard = await requireRole([...DOC_ROLES, "ADMISSIONS_ADMIN", "FINANCE_ADMIN", "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<DocRow>(
    `SELECT * FROM SiteDocument ORDER BY category ASC, datetime(publishedAt) DESC LIMIT 200`
  );
  return NextResponse.json({ documents: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole([...DOC_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid document.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const id = genId("doc-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO SiteDocument (id, title, category, version, fileUrl, fileSize, fileType, visibility, isPublished, uploadedBy, publishedAt, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.title,
    parsed.data.category,
    parsed.data.version,
    parsed.data.fileUrl || null,
    null,
    parsed.data.fileType,
    parsed.data.visibility,
    toBool(parsed.data.isPublished),
    guard.user.email,
    now,
    now,
    now
  );

  const created = await d1QuerySingle<DocRow>(`SELECT * FROM SiteDocument WHERE id = ?`, id);
  const createdMapped = created ? mapRow(created) : null;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "SiteDocument",
    entityId: id,
    after: {
      title: parsed.data.title,
      category: parsed.data.category,
      version: parsed.data.version,
      visibility: parsed.data.visibility,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ document: createdMapped }, { status: 201 });
}
