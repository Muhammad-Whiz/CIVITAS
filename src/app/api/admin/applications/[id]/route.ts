import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const PIPELINE_STATUSES = [
  "new",
  "under_review",
  "missing_docs",
  "eligible",
  "interview",
  "accepted",
  "waitlisted",
  "rejected",
  "enrolled",
] as const;

const patchSchema = z
  .object({
    status: z.enum(PIPELINE_STATUSES).optional(),
    adminNotes: z.string().max(3000).nullable().optional(),
  })
  .refine((d) => d.status !== undefined || d.adminNotes !== undefined, {
    message: "Nothing to update. Provide a status or admin notes.",
  });

type Params = { params: Promise<{ id: string }> };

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

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole([
    "SUPER_ADMIN",
    "ADMISSIONS_ADMIN",
    "ACADEMIC_ADMIN",
    "FINANCE_ADMIN",
    "FACULTY",
    "CONTENT_EDITOR",
  ]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const application = await d1QuerySingle<ApplicationRow>(
    `SELECT * FROM Application WHERE id = ?`,
    id
  );
  if (!application) return NextResponse.json({ error: "Application not found." }, { status: 404 });

  const timeline = await d1Query<ApplicationEventRow>(
    `SELECT * FROM ApplicationEvent WHERE applicationId = ? ORDER BY datetime(createdAt) DESC`,
    id
  );

  return NextResponse.json({ application: { ...application, timeline } });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  // Pipeline mutations are restricted to Super Admin + Admissions (spec §19)
  const guard = await requireRole(["SUPER_ADMIN", "ADMISSIONS_ADMIN"]);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const existing = await d1QuerySingle<ApplicationRow>(
    `SELECT * FROM Application WHERE id = ?`,
    id
  );
  if (!existing) return NextResponse.json({ error: "Application not found." }, { status: 404 });

  const { status, adminNotes } = parsed.data;
  const statusChanged = status !== undefined && status !== existing.status;
  const notesChanged = adminNotes !== undefined && adminNotes !== existing.adminNotes;

  if (!statusChanged && !notesChanged) {
    const unchanged = await d1QuerySingle<ApplicationRow>(
      `SELECT * FROM Application WHERE id = ?`,
      id
    );
    const unchangedTimeline = await d1Query<ApplicationEventRow>(
      `SELECT * FROM ApplicationEvent WHERE applicationId = ? ORDER BY datetime(createdAt) DESC`,
      id
    );
    return NextResponse.json({ application: { ...unchanged, timeline: unchangedTimeline }, unchanged: true });
  }

  const ip = clientIp(req);
  const userAgent = req.headers.get("user-agent") ?? undefined;
  const now = new Date().toISOString();

  // Replace the previous tx.application.update + tx.applicationEvent.create
  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (statusChanged) {
    sets.push("status = ?");
    setParams.push(status);
  }
  if (notesChanged) {
    sets.push("adminNotes = ?");
    setParams.push(adminNotes ?? null);
  }
  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(now);
    setParams.push(id);
    await d1Exec(
      `UPDATE Application SET ${sets.join(", ")} WHERE id = ?`,
      ...setParams
    );
  }

  if (statusChanged) {
    const eventId = genId("appevt-");
    await d1Exec(
      `INSERT INTO ApplicationEvent (id, applicationId, status, note, actor, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
      eventId,
      id,
      status,
      null,
      guard.user.name,
      now
    );
  }

  // Audit trail - one entry per kind of change
  if (statusChanged) {
    await audit({
      actorEmail: guard.user.email,
      actorRole: guard.user.role,
      action: "STATUS_CHANGE",
      entity: "Application",
      entityId: existing.referenceId,
      before: { status: existing.status },
      after: { status: status! },
      ip,
      userAgent,
    });
  }
  if (notesChanged) {
    await audit({
      actorEmail: guard.user.email,
      actorRole: guard.user.role,
      action: "UPDATE",
      entity: "Application.adminNotes",
      entityId: existing.referenceId,
      before: { adminNotes: existing.adminNotes ?? "" },
      after: { adminNotes: adminNotes ?? "" },
      ip,
      userAgent,
    });
  }

  const full = await d1QuerySingle<ApplicationRow>(
    `SELECT * FROM Application WHERE id = ?`,
    id
  );
  const timeline = await d1Query<ApplicationEventRow>(
    `SELECT * FROM ApplicationEvent WHERE applicationId = ? ORDER BY datetime(createdAt) DESC`,
    id
  );

  return NextResponse.json({ application: { ...full, timeline } });
}
