import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const INQUIRY_ROLES = ["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN"] as const;

const patchSchema = z.object({
  response: z.string().max(8000).optional(),
  status: z.enum(["NEW", "READ", "RESPONDED", "CLOSED"]).optional(),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]).optional(),
  assignedTo: z.string().max(160).optional().or(z.literal("")),
  isRead: z.boolean().optional(),
});

type Params = { params: Promise<{ id: string }> };

type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  response: string | null;
  isRead: number;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: InquiryRow) {
  return { ...r, isRead: fromBool(r.isRead) };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const guard = await requireRole([...INQUIRY_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const inquiry = await d1QuerySingle<InquiryRow>(`SELECT * FROM ContactInquiry WHERE id = ?`, id);
  if (!inquiry) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });

  // Mark as read on view (idempotent - never reverts to unread)
  if (!fromBool(inquiry.isRead)) {
    const newStatus = inquiry.status === "NEW" ? "READ" : inquiry.status;
    await d1Exec(
      `UPDATE ContactInquiry SET isRead = ?, status = ?, updatedAt = ? WHERE id = ?`,
      toBool(true),
      newStatus,
      new Date().toISOString(),
      id
    );
    const updated = await d1QuerySingle<InquiryRow>(`SELECT * FROM ContactInquiry WHERE id = ?`, id);
    return NextResponse.json({ inquiry: updated ? mapRow(updated) : inquiry });
  }

  return NextResponse.json({ inquiry: mapRow(inquiry) });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...INQUIRY_ROLES]);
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

  const existing = await d1QuerySingle<InquiryRow>(`SELECT * FROM ContactInquiry WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });

  const sets: string[] = [];
  const setParams: unknown[] = [];
  if (parsed.data.response !== undefined) {
    sets.push("response = ?");
    setParams.push(parsed.data.response || null);
  }
  if (parsed.data.status !== undefined) {
    sets.push("status = ?");
    setParams.push(parsed.data.status);
  }
  if (parsed.data.priority !== undefined) {
    sets.push("priority = ?");
    setParams.push(parsed.data.priority);
  }
  if (parsed.data.assignedTo !== undefined) {
    sets.push("assignedTo = ?");
    setParams.push(parsed.data.assignedTo || null);
  }
  if (parsed.data.isRead !== undefined) {
    sets.push("isRead = ?");
    setParams.push(toBool(parsed.data.isRead));
  }
  // Auto-advance status when a response is written
  if (
    parsed.data.response !== undefined &&
    parsed.data.response.trim().length > 0 &&
    existing.status !== "CLOSED"
  ) {
    sets.push("status = ?");
    setParams.push("RESPONDED");
  }

  if (sets.length > 0) {
    sets.push("updatedAt = ?");
    setParams.push(new Date().toISOString());
    setParams.push(id);
    await d1Exec(`UPDATE ContactInquiry SET ${sets.join(", ")} WHERE id = ?`, ...setParams);
  }

  const updated = await d1QuerySingle<InquiryRow>(`SELECT * FROM ContactInquiry WHERE id = ?`, id);
  const updatedMapped = updated ? mapRow(updated) : null;

  const isStatusChange = parsed.data.status !== undefined && parsed.data.status !== existing.status;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: isStatusChange ? "STATUS_CHANGE" : "UPDATE",
    entity: "ContactInquiry",
    entityId: id,
    before: {
      status: existing.status,
      priority: existing.priority,
      assignedTo: existing.assignedTo,
      hasResponse: !!existing.response,
    },
    after: {
      status: updatedMapped?.status,
      priority: updatedMapped?.priority,
      assignedTo: updatedMapped?.assignedTo,
      hasResponse: !!updatedMapped?.response,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ inquiry: updatedMapped });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = await requireRole([...INQUIRY_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { id } = await params;
  const existing = await d1QuerySingle<InquiryRow>(`SELECT * FROM ContactInquiry WHERE id = ?`, id);
  if (!existing) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });

  await d1Exec(`DELETE FROM ContactInquiry WHERE id = ?`, id);

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "DELETE",
    entity: "ContactInquiry",
    entityId: existing.id,
    before: { name: existing.name, subject: existing.subject, status: existing.status },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
