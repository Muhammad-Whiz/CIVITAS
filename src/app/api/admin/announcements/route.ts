import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const ANNOUNCEMENT_ROLES = ["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN", "CONTENT_EDITOR"] as const;

const createSchema = z.object({
  title: z.string().min(3).max(160),
  body: z.string().min(3).max(4000),
  audience: z.enum(["PUBLIC", "STUDENT", "STAFF", "ALL"]).default("ALL"),
  category: z.enum(["General", "Academic", "Admissions", "Finance", "Event"]).default("General"),
  isPinned: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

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

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<AnnouncementRow>(
    `SELECT * FROM Announcement ORDER BY isPinned DESC, datetime(publishedAt) DESC LIMIT 200`
  );
  return NextResponse.json({ announcements: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole([...ANNOUNCEMENT_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid announcement.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const id = genId("ann-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Announcement (id, title, body, audience, category, isPinned, isPublished, publishedAt, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.title,
    parsed.data.body,
    parsed.data.audience,
    parsed.data.category,
    toBool(parsed.data.isPinned),
    toBool(parsed.data.isPublished),
    now,
    now
  );

  const created = await d1QuerySingle<AnnouncementRow>(
    `SELECT * FROM Announcement WHERE id = ?`,
    id
  );
  const createdMapped = created ? mapRow(created) : null;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Announcement",
    entityId: id,
    after: {
      title: parsed.data.title,
      audience: parsed.data.audience,
      category: parsed.data.category,
      isPublished: parsed.data.isPublished,
      isPinned: parsed.data.isPinned,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ announcement: createdMapped }, { status: 201 });
}
