import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const FACULTY_ROLES = ["SUPER_ADMIN", "ACADEMIC_ADMIN"] as const;

const createSchema = z.object({
  name: z.string().min(2).max(120),
  designation: z.string().min(2).max(120),
  department: z.string().min(2).max(120),
  qualification: z.string().max(200).optional(),
  specialization: z.string().max(200).optional(),
  email: z.string().email().max(160).optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  photoUrl: z.string().url().max(500).optional().or(z.literal("")),
  bio: z.string().max(4000).optional(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

type FacultyRow = {
  id: string;
  staffId: string;
  name: string;
  designation: string;
  department: string;
  qualification: string | null;
  email: string | null;
  phone: string | null;
  specialization: string | null;
  joinDate: string;
  isActive: number;
  sortOrder: number;
  photoUrl: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: FacultyRow) {
  return { ...r, isActive: fromBool(r.isActive) };
}

export async function GET() {
  const guard = await requireRole([...FACULTY_ROLES, "ADMISSIONS_ADMIN", "CONTENT_EDITOR", "FINANCE_ADMIN", "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<FacultyRow>(
    `SELECT * FROM Faculty ORDER BY sortOrder ASC, name ASC LIMIT 200`
  );
  return NextResponse.json({ faculty: rows.map(mapRow) });
}

export async function POST(req: NextRequest) {
  const guard = await requireRole([...FACULTY_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid faculty record.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  // Build a unique staffId from name (slug-ish) when caller doesn't supply one.
  const slugBase = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "faculty";
  let staffId = slugBase;
  const exists = await d1QuerySingle(`SELECT id FROM Faculty WHERE staffId = ?`, staffId);
  if (exists) staffId = `${slugBase}-${Date.now().toString(36).slice(-4)}`;

  const id = genId("fac-");
  const now = new Date().toISOString();
  await d1Exec(
    `INSERT INTO Faculty (id, staffId, name, designation, department, qualification, email, phone, specialization, joinDate, isActive, sortOrder, photoUrl, bio, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    staffId,
    parsed.data.name,
    parsed.data.designation,
    parsed.data.department,
    parsed.data.qualification || null,
    parsed.data.email || null,
    parsed.data.phone || null,
    parsed.data.specialization || null,
    now,
    toBool(parsed.data.isActive),
    parsed.data.sortOrder,
    parsed.data.photoUrl || null,
    parsed.data.bio || null,
    now,
    now
  );

  const created = await d1QuerySingle<FacultyRow>(
    `SELECT * FROM Faculty WHERE id = ?`,
    id
  );
  const createdMapped = created ? mapRow(created) : null;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Faculty",
    entityId: id,
    after: {
      name: parsed.data.name,
      designation: parsed.data.designation,
      department: parsed.data.department,
      isActive: parsed.data.isActive,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ faculty: createdMapped }, { status: 201 });
}
