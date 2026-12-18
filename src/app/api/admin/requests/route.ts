import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const REVIEW_ROLES = ["SUPER_ADMIN", "ACADEMIC_ADMIN", "ADMISSIONS_ADMIN", "FINANCE_ADMIN"] as const;

const STATUSES = ["Submitted", "Under Review", "Additional Information Required", "Approved", "Rejected", "Completed"] as const;

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(STATUSES),
  reviewerNote: z.string().max(1000).optional().nullable(),
});

/** GET /api/admin/requests — all requests, filterable. */
export async function GET(req: NextRequest) {
  const guard = await requireRole([...REVIEW_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");

  const conditions: string[] = [];
  const params: unknown[] = [];
  if (status && STATUSES.includes(status as (typeof STATUSES)[number])) {
    conditions.push("status = ?");
    params.push(status);
  }
  if (q) {
    conditions.push("(referenceNo LIKE ? OR studentName LIKE ? OR rollNo LIKE ? OR reason LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const requests = await d1Query<Record<string, unknown>>(
    `SELECT id, referenceNo, studentId, studentName, rollNo, programName, semester,
            requestType, subjectCodes, subject, reason, status, reviewerNote, reviewedBy,
            reviewedAt, createdAt, updatedAt
     FROM StudentRequest ${where}
     ORDER BY datetime(createdAt) DESC LIMIT 300`,
    ...params
  );
  return NextResponse.json({ requests });
}

/** PATCH /api/admin/requests — review: approve/reject/return for info + notify student. */
export async function PATCH(req: NextRequest) {
  const guard = await requireRole([...REVIEW_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  const { id, status, reviewerNote } = parsed.data;

  const request = await d1QuerySingle<{ id: string; studentId: string | null; referenceNo: string; status: string }>(
    `SELECT id, studentId, referenceNo, status FROM StudentRequest WHERE id = ?`, id
  );
  if (!request) return NextResponse.json({ error: "Request not found." }, { status: 404 });

  const isFinal = status === "Approved" || status === "Rejected" || status === "Completed";
  await d1Exec(
    `UPDATE StudentRequest
     SET status = ?, reviewerNote = ?, reviewedBy = ?, reviewedAt = datetime('now'),
         processedAt = ${isFinal ? "datetime('now')" : "processedAt"}, updatedAt = datetime('now')
     WHERE id = ?`,
    status, reviewerNote ?? null, guard.user.email, id
  );

  // In-app notification to the student (spec §16) — best effort.
  if (request.studentId) {
    const stu = await d1QuerySingle<{ userId: string }>(
      `SELECT userId FROM Student WHERE id = ?`, request.studentId
    );
    if (stu?.userId) {
      await d1Exec(
        `INSERT INTO Notification (id, userId, title, body, type, link, createdAt)
         VALUES (?,?,?,?,?,?,datetime('now'))`,
        genId("ntf-"), stu.userId,
        `Request ${request.referenceNo}: ${status}`,
        reviewerNote ? `Your request was marked "${status}". Note: ${reviewerNote}` : `Your request status changed to "${status}".`,
        "REQUEST_UPDATE",
        "/portal/requests"
      );
    }
  }

  await audit({
    actorEmail: guard.user.email, actorRole: guard.user.role, action: "STATUS_CHANGE",
    entity: "StudentRequest", entityId: id,
    before: { status: request.status }, after: { status, note: reviewerNote ?? null },
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true });
}
