/**
 * GET /api/portal/reports/[kind] — student self-service PDF downloads.
 *
 * kind: "transcript" | "fee-statement" | "attendance"
 *
 * Auth: requireRole(["STUDENT"]) — 401/403 for anonymous or wrong role.
 * PDFs are generated with pdf-lib from the student's OWN records only:
 *  - transcript: published ExamRecord rows
 *  - fee-statement: the student's FeeRecord ledger + totals
 *  - attendance: ClassAttendance aggregation per enrolled course
 * Streams back application/pdf with Content-Disposition attachment.
 */
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getStudentDashboard } from "@/lib/portal-data";
import {
  generateTranscriptPdf,
  generateFeeStatementPdf,
  generateAttendanceSummaryPdf,
  type TranscriptData,
  type FeeStatementData,
  type AttendanceSummaryData,
} from "@/lib/cms-pdf";

export const dynamic = "force-dynamic";

const KINDS = ["transcript", "fee-statement", "attendance"] as const;
type Kind = (typeof KINDS)[number];

function refNo(prefix: string): string {
  const now = new Date();
  const y = now.getFullYear();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${y}-${rand}`;
}

function fileSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ kind: string }> }) {
  const guard = await requireRole(["STUDENT"]);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  if (!guard.user.studentId) {
    return NextResponse.json({ error: "No student profile is linked to this account." }, { status: 404 });
  }

  const { kind } = await params;
  if (!KINDS.includes(kind as Kind)) {
    return NextResponse.json({ error: "Unknown report type." }, { status: 404 });
  }

  const data = await getStudentDashboard(guard.user.studentId);
  if (!data) {
    return NextResponse.json({ error: "Student profile not found." }, { status: 404 });
  }

  let pdf: Uint8Array;
  let filename: string;
  let title: string;

  if (kind === "transcript") {
    const payload: TranscriptData = {
      referenceNo: refNo("TRN"),
      studentName: data.student.name,
      rollNo: data.student.rollNo,
      programName: data.student.programName,
      semester: data.student.semester,
      section: data.student.section,
      status: data.student.status,
      admissionDate: data.student.admissionDate,
      subjects: data.results.map((r) => ({
        subject: r.subject,
        total: r.totalMarks,
        obtained: r.obtainedMarks,
        grade: r.grade,
        semester: r.semester,
      })),
      issuedBy: "Controller of Examinations",
    };
    pdf = await generateTranscriptPdf(payload);
    filename = `transcript-${fileSlug(data.student.rollNo)}.pdf`;
    title = "Academic transcript";
  } else if (kind === "fee-statement") {
    const payload: FeeStatementData = {
      referenceNo: refNo("FEE"),
      studentName: data.student.name,
      rollNo: data.student.rollNo,
      programName: data.student.programName,
      semester: data.student.semester,
      rows: data.fees.map((f) => ({
        challanNo: f.challanNo,
        title: f.title,
        semester: f.semester,
        amountDue: f.amountDue,
        amountPaid: f.amountPaid,
        status: f.status,
        dueDate: f.dueDate,
        paidAt: f.paidAt,
      })),
      totalDue: data.feeTotalDue,
      totalPaid: data.feeTotalPaid,
      outstanding: data.feeOutstanding,
      issuedBy: "Accounts Office",
    };
    pdf = await generateFeeStatementPdf(payload);
    filename = `fee-statement-${fileSlug(data.student.rollNo)}.pdf`;
    title = "Fee statement";
  } else {
    const attendance = data.attendance;
    const payload: AttendanceSummaryData = {
      referenceNo: refNo("ATT"),
      studentName: data.student.name,
      rollNo: data.student.rollNo,
      programName: data.student.programName,
      semester: data.student.semester,
      section: data.student.section,
      perCourse: (attendance?.perCourse ?? []).map((c) => ({
        courseCode: c.courseCode,
        courseTitle: c.courseTitle,
        present: c.present,
        absent: c.absent,
        late: c.late,
        leave: c.leave,
        total: c.total,
      })),
      overall: {
        present: attendance?.overall.present ?? 0,
        absent: attendance?.overall.absent ?? 0,
        late: attendance?.overall.late ?? 0,
        leave: attendance?.overall.leave ?? 0,
        total: attendance?.overall.total ?? 0,
      },
      requiredPct: attendance?.requiredPct ?? 75,
      issuedBy: "Director Academics",
    };
    pdf = await generateAttendanceSummaryPdf(payload);
    filename = `attendance-${fileSlug(data.student.rollNo)}.pdf`;
    title = "Attendance summary";
  }

  const body = new Uint8Array(pdf);
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(body.byteLength),
      "Cache-Control": "no-store",
      "X-Report-Kind": title,
    },
  });
}
