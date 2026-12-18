import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const FACULTY_ROLES = ["SUPER_ADMIN", "ACADEMIC_ADMIN"] as const;

const patchSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  designation: z.string().min(2).max(120).optional(),
  department: z.string().min(2).max(120).optional(),
  qualification: z.string().max(200).optional(),
  specialization: z.string().max(200).optional(),
  email: z.string().email().max(160).optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  photoUrl: z.string().url().max(500).optional().or(z.literal("")),
  bio: z.string().max(4000).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole([...FACULTY_ROLES, "CONTENT_EDITOR", "ADMISSIONS_ADMIN", "FINANCE_ADMIN", "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const faculty = await d1QuerySingle<FacultyRow>(`SELECT * FROM Faculty WHERE id = ?`, id);
  if (!faculty) return NextResponse.json({ error: "Faculty record not found." }, { status: 404 });
  return NextResponse.json({ faculty: mapRow(faculty) });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...FACULTY_ROLES]);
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

  const existing = await d1QuerySingle<FacultyRow>(`SELECT * FROM Faculty WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Faculty record not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.name !== undefined) {
    sets.push("name = ?");
    setParams.push(parsed.data.name);
  }
  if (parsed.data.designation !== undefined) {
    sets.push("designation = ?");
    setParams.push(parsed.data.designation);
  }
  if (parsed.data.department !== undefined) {
    sets.push("department = ?");
    setParams.push(parsed.data.department);
  }
  if (parsed.data.qualification !== undefined) {
    sets.push("qualification = ?");
    setParams.push(parsed.data.qualification || null);
  }
  if (parsed.data.specialization !== undefined) {
    sets.push("specialization = ?");
    setParams.push(parsed.data.specialization || null);
  }
  if (parsed.data.email !== undefined) {
    sets.push("email = ?");
    setParams.push(parsed.data.email || null);
  }
  if (parsed.data.phone !== undefined) {
    sets.push("phone = ?");
    setParams.push(parsed.data.phone || null);
  }
  if (parsed.data.photoUrl !== undefined) {
    sets.push("photoUrl = ?");
    setParams.push(parsed.data.photoUrl || null);
  }
  if (parsed.data.bio !== undefined) {
    sets.push("bio = ?");
    setParams.push(parsed.data.bio || null);
  }
  if (parsed.data.sortOrder !== undefined) {
    sets.push("sortOrder = ?");
    setParams.push(parsed.data.sortOrder);
  }
  if (parsed.data.isActive !== undefined) {
    sets.push("isActive = ?");
    setParams.push(toBool(parsed.data.isActive));
  }

  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(new Date().toISOString());
    setParams.push(id);
    await d1Exec(`UPDATE Faculty SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<FacultyRow>(`SELECT * FROM Faculty WHERE id = ?`, id);
  const updatedMapped = updated ? mapRow(updated) : null;

  const isActiveToggle =
    parsed.data.isActive !== undefined && parsed.data.isActive !== fromBool(existing.isActive);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isActiveToggle ? "STATUS_CHANGE" : "UPDATE",
    entity: "Faculty",
    entityId: id,
    before: {
      name: existing.name,
      designation: existing.designation,
      department: existing.department,
      isActive: fromBool(existing.isActive),
    },
    after: {
      name: updatedMapped?.name,
      designation: updatedMapped?.designation,
      department: updatedMapped?.department,
      isActive: updatedMapped?.isActive,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ faculty: updatedMapped });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...FACULTY_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<FacultyRow>(`SELECT * FROM Faculty WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Faculty record not found." }, { status: 404 });

  await d1Exec(`DELETE FROM Faculty WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "Faculty",
    entityId: existing.id,
    before: { name: existing.name, designation: existing.designation },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
