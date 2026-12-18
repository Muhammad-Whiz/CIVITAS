import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const EVENT_ROLES = ["SUPER_ADMIN", "ACADEMIC_ADMIN", "CONTENT_EDITOR"] as const;

const CATEGORIES = ["Campus", "Clinical", "Academic", "Community", "Sports"] as const;

const createSchema = z.object({
  title: z.string().min(3).max(160),
  description: z.string().max(4000).optional().default(""),
  category: z.enum(CATEGORIES).default("Campus"),
  startsAt: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid start date/time"),
  endsAt: z
    .string()
    .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Provide a valid end date/time")
    .optional(),
  location: z.string().max(200).optional(),
  coverUrl: z.string().url().max(500).optional().or(z.literal("")),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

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

export async function GET() {
  const guard = await requireRole([...EVENT_ROLES, "ADMISSIONS_ADMIN", "FINANCE_ADMIN", "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<EventRow>(
    `SELECT * FROM CampusEvent ORDER BY datetime(startsAt) ASC LIMIT 200`
  );
  return NextResponse.json({ events: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole([...EVENT_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid event.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const startsAt = new Date(parsed.data.startsAt).toISOString();
  const endsAt = parsed.data.endsAt ? new Date(parsed.data.endsAt).toISOString() : null;

  const id = genId("evt-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO CampusEvent (id, title, description, category, startsAt, endsAt, location, organizerId, coverUrl, isPublished, isFeatured, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.title,
    parsed.data.description,
    parsed.data.category,
    startsAt,
    endsAt,
    parsed.data.location || null,
    null,
    parsed.data.coverUrl || null,
    toBool(parsed.data.isPublished),
    toBool(parsed.data.isFeatured),
    now,
    now
  );

  const created = await d1QuerySingle<EventRow>(`SELECT * FROM CampusEvent WHERE id = ?`, id);
  const createdMapped = created ? mapRow(created) : null;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "CampusEvent",
    entityId: id,
    after: {
      title: parsed.data.title,
      category: parsed.data.category,
      startsAt,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ event: createdMapped }, { status: 201 });
}
