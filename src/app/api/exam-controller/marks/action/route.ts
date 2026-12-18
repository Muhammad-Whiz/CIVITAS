/**
 * Exam Controller — Marks verification state machine (write side).
 *
 * POST /api/exam-controller/marks/action
 *   body: { action: "VERIFY" | "REJECT" | "PUBLISH", ids: string[], remarks?: string }
 *
 * Transitions (invalid current statuses are skipped and reported):
 *   VERIFY  : DRAFT     → VERIFIED   (verifiedBy = controller User.id)
 *   REJECT  : DRAFT|VERIFIED → REJECTED (remarks REQUIRED; Notification row
 *             written to the entering teacher's User.id when known)
 *   PUBLISH : VERIFIED  → PUBLISHED  (publishedAt = now; students then see
 *             the result through any student-facing results surface that
 *             filters on status = PUBLISHED)
 *
 * Guarded: EXAM_CONTROLLER | SUPER_ADMIN. Every transition is audit-logged
 * per record (STATUS_CHANGE).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { requireRole, type Role } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const EXAM_ROLES: Role[] = ["EXAM_CONTROLLER", "SUPER_ADMIN"];

const actionSchema = z.object({
  action: z.enum(["VERIFY", "REJECT", "PUBLISH"]),
  ids: z.array(z.string().min(1)).min(1, "Select at least one marks record").max(500, "Too many records in one request"),
  remarks: z.string().trim().max(1000).optional(),
});

type RecordRow = {
  id: string;
  studentId: string | null;
  title: string;
  subject: string;
  status: string;
  enteredBy: string | null;
  remarks: string | null;
};

export async function POST(req: NextRequest) {
  const guard = await requireRole(EXAM_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid action.", issues: z.flattenError(parsed.error) },
      { status: 400 },
    );
  }

  const { action, ids } = parsed.data;
  const remarks = parsed.data.remarks?.trim() ?? "";

  if (action === "REJECT" && remarks.length < 3) {
    return NextResponse.json({ error: "Remarks are required when rejecting a marks entry." }, { status: 400 });
  }

  // Load the current rows (dedupe ids to avoid double-processing).
  const uniqueIds = [...new Set(ids)];
  const placeholders = uniqueIds.map(() => "?").join(", ");
  const rows = await d1Query<RecordRow>(
    `SELECT id, studentId, title, subject, status, enteredBy, remarks FROM ExamRecord WHERE id IN (${placeholders})`,
    ...uniqueIds,
  );

  const allowedFrom: Record<string, string[]> = {
    VERIFY: ["DRAFT"],
    REJECT: ["DRAFT", "VERIFIED"],
    PUBLISH: ["VERIFIED"],
  };

  const eligible = rows.filter((r) => allowedFrom[action].includes(r.status));
  const skipped = rows
    .filter((r) => !allowedFrom[action].includes(r.status))
    .map((r) => ({ id: r.id, from: r.status, reason: `Cannot ${action.toLowerCase()} a record in ${r.status} status.` }));
  const missing = uniqueIds.length - rows.length;

  let updated = 0;
  let notified = 0;
  // Epoch-ms integers match the Prisma driver-adapter DateTime storage convention.
  const now = Date.now();

  for (const row of eligible) {
    if (action === "VERIFY") {
      await d1Exec(
        `UPDATE ExamRecord SET status = ?, verifiedBy = ?, remarks = NULL WHERE id = ?`,
        "VERIFIED",
        guard.user.sub,
        row.id,
      );
    } else if (action === "REJECT") {
      await d1Exec(
        `UPDATE ExamRecord SET status = ?, remarks = ? WHERE id = ?`,
        "REJECTED",
        remarks,
        row.id,
      );

      // Notify the teacher who entered the marks (when the row is linked
      // to a faculty User.id). Best-effort — never blocks the transition.
      if (row.enteredBy) {
        const teacher = await d1QuerySingle<{ id: string }>(`SELECT id FROM User WHERE id = ?`, row.enteredBy);
        if (teacher) {
          await d1Exec(
            `INSERT INTO Notification (id, userId, title, body, type, link, isRead, createdAt) VALUES (?, ?, ?, ?, 'EXAM', ?, 0, ?)`,
            genId("ntf-"),
            teacher.id,
            `Marks rejected — ${row.subject}`,
            `Your marks entry "${row.title}" (${row.subject}) was rejected by the Exam Controller. Reason: ${remarks}`,
            "/teacher",
            now,
          );
          notified += 1;
        }
      }
    } else {
      // PUBLISH
      await d1Exec(
        `UPDATE ExamRecord SET status = ?, publishedAt = ? WHERE id = ?`,
        "PUBLISHED",
        now,
        row.id,
      );
    }

    updated += 1;

    await audit({
      actorEmail: guard.user.email,
      actorRole: guard.user.role,
      action: "STATUS_CHANGE",
      entity: "ExamRecord",
      entityId: row.id,
      before: { status: row.status, subject: row.subject, title: row.title },
      after: {
        status: action === "VERIFY" ? "VERIFIED" : action === "REJECT" ? "REJECTED" : "PUBLISHED",
        ...(action === "VERIFY" ? { verifiedBy: guard.user.sub } : {}),
        ...(action === "REJECT" ? { remarks } : {}),
        ...(action === "PUBLISH" ? { publishedAt: now } : {}),
      },
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent") ?? undefined,
    });
  }

  return NextResponse.json({
    ok: true,
    action,
    updated,
    skipped,
    missing: missing > 0 ? missing : undefined,
    notified: action === "REJECT" ? notified : undefined,
  });
}
