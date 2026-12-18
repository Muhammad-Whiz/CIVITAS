import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/auth";
import { d1Query, d1Exec, d1QuerySingle, genId } from "@/lib/d1";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

/**
 * STUDENT REQUESTS (spec §5.7 — ESSENTIAL)
 * Students submit academic/administrative requests and track their status.
 * A request NEVER changes official enrollment by itself — approval workflow
 * must complete first (reviewers act in the CMS).
 */

export const REQUEST_TYPES = [
  "SUBJECT_SELECTION", "SUBJECT_CHANGE", "COURSE_ENROLLMENT", "SUBJECT_WITHDRAWAL",
  "SECTION_CHANGE", "SEMESTER", "RECORD_CORRECTION", "TRANSCRIPT", "RESULT",
  "EXAMINATION", "FEE", "DOCUMENT", "GENERAL",
] as const;

const submitSchema = z.object({
  requestType: z.enum(REQUEST_TYPES),
  subject: z.string().max(200).optional().nullable(),
  subjectCodes: z.string().max(400).optional().nullable(),
  reason: z.string().min(10, "Please describe your request (at least 10 characters).").max(2000),
});

function makeReference(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 90000 + 10000);
  return `REQ-${year}-${rand}`;
}

/** GET /api/portal/requests — the student's OWN requests only (no IDOR). */
export async function GET() {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (user.role !== "STUDENT" || !user.studentId) {
    return NextResponse.json({ error: "Student access required." }, { status: 403 });
  }

  const requests = await d1Query<Record<string, unknown>>(
    `SELECT id, referenceNo, requestType, subject, subjectCodes, reason, status,
            reviewerNote, reviewedBy, reviewedAt, createdAt, updatedAt
     FROM StudentRequest WHERE studentId = ?
     ORDER BY datetime(createdAt) DESC LIMIT 100`,
    user.studentId
  );
  return NextResponse.json({ requests });
}

/** POST /api/portal/requests — submit a request. */
export async function POST(req: NextRequest) {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (user.role !== "STUDENT" || !user.studentId) {
    return NextResponse.json({ error: "Student access required." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }
  const d = parsed.data;

  const student = await d1QuerySingle<{
    rollNo: string; programName: string; semester: number; userId: string;
  }>(
    `SELECT s.rollNo, s.programName, s.semester, s.userId
     FROM Student s WHERE s.id = ?`,
    user.studentId
  );
  if (!student) return NextResponse.json({ error: "Student record not found." }, { status: 404 });

  // Eligibility guard for subject requests: requested course codes must exist
  // in the student's program (verified against Course table).
  if (d.subjectCodes) {
    const codes = d.subjectCodes.split(",").map((c) => c.trim().toUpperCase()).filter(Boolean).slice(0, 8);
    for (const code of codes) {
      const course = await d1QuerySingle<{ code: string }>(
        `SELECT code FROM Course WHERE UPPER(code) = ? AND programSlug = (SELECT LOWER(programSlug) FROM Student WHERE id = ?) LIMIT 1`,
        code, user.studentId
      );
      if (!course) {
        return NextResponse.json(
          { error: `Course code "${code}" is not offered in your program. Check eligible subjects in My Courses.` },
          { status: 422 }
        );
      }
    }
  }

  const id = genId("req-");
  const referenceNo = makeReference();
  await d1Exec(
    `INSERT INTO StudentRequest (id, referenceNo, studentId, studentName, rollNo, programName, semester,
       requestType, subjectCodes, subject, reason, status, createdAt, updatedAt)
     VALUES (?,?,?,?,?,?,?,?,?,?,?, 'Submitted', datetime('now'), datetime('now'))`,
    id, referenceNo, user.studentId, user.name, student.rollNo, student.programName,
    student.semester ?? null, d.requestType, d.subjectCodes ?? null, d.subject ?? null, d.reason
  );

  await audit({
    actorEmail: user.email, actorRole: user.role, action: "CREATE",
    entity: "StudentRequest", entityId: id, after: { referenceNo, requestType: d.requestType },
    ip: clientIp(req), userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ ok: true, referenceNo, id }, { status: 201 });
}
