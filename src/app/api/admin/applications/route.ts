import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const querySchema = z.object({
  status: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

type ApplicationRow = {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  cnic: string;
  gender: string;
  program: string;
  lastQualification: string;
  obtainedMarks: string;
  totalMarks: string;
  city: string;
  message: string | null;
  status: string;
  adminNotes: string | null;
  campaignLabel: string | null;
  updatedAt: string;
  createdAt: string;
};

type ApplicationEventRow = {
  id: string;
  applicationId: string;
  status: string;
  note: string | null;
  actor: string | null;
  createdAt: string;
};

export async function GET(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const url = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });
  }

  const limit = parsed.data.limit ?? 100;
  const offset = parsed.data.offset ?? 0;

  const baseSql = parsed.data.status
    ? `SELECT * FROM Application WHERE status = ? ORDER BY datetime(createdAt) DESC LIMIT ? OFFSET ?`
    : `SELECT * FROM Application ORDER BY datetime(createdAt) DESC LIMIT ? OFFSET ?`;
  const baseParams = parsed.data.status ? [parsed.data.status, limit, offset] : [limit, offset];

  const [applications, groups, totalRow] = await Promise.all([
    d1Query<ApplicationRow>(baseSql, ...baseParams),
    d1Query<{ status: string; count: number }>(
      `SELECT status, COUNT(*) as count FROM Application GROUP BY status`
    ),
    d1QuerySingle<{ count: number }>(`SELECT COUNT(*) as count FROM Application`),
  ]);

  // Fetch timeline (max 30 per application) for the visible page of applications
  let timelines: Record<string, ApplicationEventRow[]> = {};
  if (applications.length > 0) {
    const placeholders = applications.map(() => "?").join(",");
    const events = await d1Query<ApplicationEventRow>(
      `SELECT * FROM ApplicationEvent WHERE applicationId IN (${placeholders}) ORDER BY datetime(createdAt) DESC`,
      ...applications.map((a) => a.id)
    );
    for (const e of events) {
      if (!timelines[e.applicationId]) timelines[e.applicationId] = [];
      if (timelines[e.applicationId].length < 30) {
        timelines[e.applicationId].push(e);
      }
    }
  }

  const applicationsWithTimeline = applications.map((a) => ({
    ...a,
    timeline: timelines[a.id] ?? [],
  }));

  const counts: Record<string, number> = {};
  for (const g of groups) counts[g.status] = Number(g.count);

  return NextResponse.json({
    applications: applicationsWithTimeline,
    counts,
    total: totalRow ? Number(totalRow.count) : 0,
    limit,
    offset,
  });
}

export async function POST(req: NextRequest) {
  // Manual application intake (front-desk / phone intake) - audited creation.
  const guard = await requireRole(["SUPER_ADMIN", "ADMISSIONS_ADMIN"]);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const body = await req.json().catch(() => null);
  const schema = z.object({
    fullName: z.string().min(3).max(120),
    email: z.string().email().max(200),
    phone: z.string().min(10).max(30),
    cnic: z.string().min(10).max(15),
    gender: z.enum(["male", "female"]),
    program: z.string().min(2).max(120),
    lastQualification: z.string().min(2).max(120),
    obtainedMarks: z.string().min(1).max(10),
    totalMarks: z.string().min(1).max(10),
    city: z.string().min(2).max(80),
    message: z.string().max(2000).optional(),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid application data.", issues: z.flattenError(parsed.error) }, { status: 400 });
  }

  const year = new Date().getFullYear();
  let referenceId = `PH-${year}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  for (let i = 0; i < 5; i++) {
    const exists = await d1QuerySingle(`SELECT id FROM Application WHERE referenceId = ?`, referenceId);
    if (!exists) break;
    referenceId = `PH-${year}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  }

  const id = genId("app-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Application (id, referenceId, fullName, email, phone, cnic, gender, program, lastQualification, obtainedMarks, totalMarks, city, message, status, adminNotes, campaignLabel, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    referenceId,
    parsed.data.fullName,
    parsed.data.email,
    parsed.data.phone,
    parsed.data.cnic,
    parsed.data.gender,
    parsed.data.program,
    parsed.data.lastQualification,
    parsed.data.obtainedMarks,
    parsed.data.totalMarks,
    parsed.data.city,
    parsed.data.message ?? null,
    "new",
    null,
    null,
    now,
    now
  );

  const eventId = genId("appevt-");
  await d1Exec(
    `INSERT INTO ApplicationEvent (id, applicationId, status, note, actor, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
    eventId,
    id,
    "new",
    "Application recorded from the CMS console",
    guard.user.name,
    now
  );

  const created = await d1QuerySingle<ApplicationRow>(`SELECT * FROM Application WHERE id = ?`, id);
  const timeline = await d1Query<ApplicationEventRow>(
    `SELECT * FROM ApplicationEvent WHERE applicationId = ? ORDER BY datetime(createdAt) DESC`,
    id
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Application",
    entityId: id,
    after: { referenceId, fullName: parsed.data.fullName },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ application: { ...created, timeline } }, { status: 201 });
}
