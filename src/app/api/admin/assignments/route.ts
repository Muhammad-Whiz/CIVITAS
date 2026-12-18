/**
 * Assignments CRUD — list + create.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const createSchema = z.object({
  title: z.string().min(2).max(200),
  courseCode: z.string().max(40).optional().nullable(),
  description: z.string().max(4000).optional().nullable(),
  dueDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Provide a valid due date"),
  totalMarks: z.number().min(0).max(10000).default(100),
  status: z.enum(["open", "closed", "graded"]).default("open"),
  createdBy: z.string().max(160).optional().nullable(),
});

type AssignmentRow = {
  id: string;
  title: string;
  courseCode: string | null;
  description: string | null;
  dueDate: string;
  totalMarks: number;
  status: string;
  createdBy: string | null;
  createdAt: string;
};

export async function GET() {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<AssignmentRow>(
    `SELECT * FROM Assignment ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );
  return NextResponse.json({ assignments: rows });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid assignment record.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const id = genId("asg-");
  const now = new Date().toISOString();
  const dueDate = new Date(parsed.data.dueDate).toISOString();

  await d1Exec(
    `INSERT INTO Assignment (id, title, courseCode, description, dueDate, totalMarks, status, createdBy, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    parsed.data.title,
    parsed.data.courseCode || null,
    parsed.data.description || null,
    dueDate,
    parsed.data.totalMarks,
    parsed.data.status,
    parsed.data.createdBy || null,
    now,
  );

  const created = await d1QuerySingle<AssignmentRow>(`SELECT * FROM Assignment WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Assignment",
    entityId: id,
    after: { title: parsed.data.title, dueDate, status: parsed.data.status },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ assignment: created }, { status: 201 });
}
