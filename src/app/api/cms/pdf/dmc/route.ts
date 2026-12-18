import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { generateDmcPdf, type DmcData, type DmcSubject } from "@/lib/cms-pdf";

/**
 * POST /api/cms/pdf/dmc
 *
 * Generates a Detailed Marks Certificate (DMC) PDF for a Student record.
 * If `studentId` is provided, the route looks up the Student table for
 * name/program/rollNo. Subject marks can be supplied in the body; otherwise
 * sample marks are generated so the DMC can always be produced.
 *
 * The PDF is streamed back inline (application/pdf) and a
 * DetailedMarksCertificate row is persisted with the audit trail.
 *
 * Route is RBAC-guarded: requires an admin role.
 */
const subjectSchema = z.object({
  subject: z.string().min(1).max(120),
  total: z.number().min(1),
  obtained: z.number().min(0),
  grade: z.string().min(1).max(4),
});

const bodySchema = z.object({
  studentId: z.string().optional(),
  studentName: z.string().optional(),
  fatherName: z.string().optional(),
  programName: z.string().optional(),
  rollNo: z.string().optional(),
  semester: z.number().int().min(1).max(8).optional(),
  session: z.string().optional(),
  subjects: z.array(subjectSchema).optional(),
  gpa: z.number().min(0).max(4).optional(),
  cgpa: z.number().min(0).max(4).optional(),
});

function gradeFromPct(pct: number): string {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

const SAMPLE_SUBJECTS = [
  "Anatomy & Physiology",
  "Fundamentals of Nursing",
  "Microbiology",
  "Biochemistry",
  "Psychology for Nurses",
  "Community Health Nursing",
];

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  let { studentId, studentName, fatherName, programName, rollNo, semester, session, subjects, gpa, cgpa } = parsed.data;

  if (studentId) {
    const student = await d1QuerySingle<{
      rollNo: string;
      programName: string;
      programSlug: string;
      semester: number;
      guardianName: string | null;
      cnic: string | null;
      name: string;
    }>(
      `SELECT s.rollNo, s.programName, s.programSlug, s.semester, s.guardianName, s.cnic, u.name
       FROM Student s LEFT JOIN User u ON u.id = s.userId
       WHERE s.id = ?`,
      studentId,
    );
    if (student) {
      studentName = studentName ?? student.name;
      programName = programName ?? student.programName;
      rollNo = rollNo ?? student.rollNo;
      semester = semester ?? student.semester;
      fatherName = fatherName ?? student.guardianName ?? undefined;
    }
  }

  // Generate sample subjects if none provided.
  if (!subjects || subjects.length === 0) {
    subjects = SAMPLE_SUBJECTS.map((s) => {
      const total = 100;
      const obtained = 60 + Math.floor(Math.random() * 38);
      return { subject: s, total, obtained, grade: gradeFromPct(obtained) };
    });
  }

  const refNo = `DMC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`;
  const data: DmcData = {
    referenceNo: refNo,
    studentName: studentName || "Sample Student",
    fatherName: fatherName || "—",
    programName: programName || "BS Nursing",
    rollNo: rollNo || "PH-2026-0001",
    semester: semester ?? 1,
    session: session ?? `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
    subjects: subjects as DmcSubject[],
    gpa,
    cgpa,
    issuedBy: guard.user.email,
  };

  // Persist the DMC row.
  const id = genId("dmc-");
  await d1Exec(
    `INSERT INTO DetailedMarksCertificate (id, studentId, studentName, programName, semester, subjectsJson, gpa, cgpa, issuedAt, issuedBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), ?)`,
    id,
    studentId ?? null,
    data.studentName,
    data.programName,
    data.semester,
    JSON.stringify(data.subjects),
    gpa ?? null,
    cgpa ?? null,
    guard.user.email,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "DetailedMarksCertificate",
    entityId: id,
    after: { studentName: data.studentName, programName: data.programName, refNo },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  const pdfBytes = await generateDmcPdf(data);

  return new NextResponse(new Uint8Array(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="dmc-${data.rollNo}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
