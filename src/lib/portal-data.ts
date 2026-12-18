/**
 * Pine Hills INAHS - Student Portal shared data layer.
 *
 * One authoritative loader (`getStudentDashboard`) used by the
 * /api/portal/me route AND every portal server page, so the dashboard
 * tabs and the dedicated sub-pages always agree on the same numbers.
 *
 * Dates are serialised to ISO strings so the result can cross the
 * server → client component boundary safely.
 *
 * NOTE: This module talks directly to Cloudflare D1 via the helpers in
 * @/lib/d1, bypassing Prisma's Node.js engine (which cannot run on
 * Cloudflare Workers because it shells out to fs.readdir at runtime).
 * The return shapes are kept identical to the original Prisma-backed
 * version so portal pages do not need to change.
 */
import { d1Query, d1QuerySingle, fromBool } from "@/lib/d1";

export type PortalStudent = {
  id: string;
  name: string;
  email: string;
  rollNo: string;
  programSlug: string;
  programName: string;
  semester: number;
  section: string;
  status: string;
  phone: string | null;
  cnic: string | null;
  guardianName: string | null;
  admissionDate: string;
};

export type PortalEnrollment = {
  id: string;
  progress: number;
  status: string;
  course: {
    code: string;
    title: string;
    semester: number;
    creditHours: number;
    instructorName: string | null;
  };
};

export type PortalFee = {
  id: string;
  challanNo: string;
  title: string;
  semester: number | null;
  amountDue: number;
  amountPaid: number;
  status: string; // PENDING | PAID | PARTIAL | OVERDUE
  dueDate: string | null;
  paidAt: string | null;
};

export type PortalDocument = {
  id: string;
  title: string;
  category: string;
  note: string | null;
  isDownloadable: boolean;
  fileUrl: string | null;
  issuedAt: string;
};

/**
 * Fee voucher (challan) issued against a student. Mirrors the FeeVoucher
 * Prisma model with all dates serialised to ISO so it can cross the
 * server → client boundary safely.
 */
export type PortalVoucher = {
  id: string;
  voucherNo: string;
  studentId: string;
  feeRecordId: string | null;
  semester: number | null;
  amount: number;
  description: string;
  issueDate: string;
  dueDate: string;
  status: string; // PENDING | PAID | CANCELLED | EXPIRED
  paidAt: string | null;
  paymentMethod: string | null;
  transactionId: string | null;
  generatedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Lightweight student snapshot used by the voucher print card. */
export type PortalVoucherStudent = {
  id: string;
  name: string;
  rollNo: string;
  programName: string;
  programSlug: string;
  semester: number;
  section: string;
};

export type PortalAnnouncement = {
  id: string;
  title: string;
  body: string;
  category: string;
  isPinned: boolean;
  publishedAt: string;
};

export type PortalAttendanceSummary = {
  perCourse: {
    courseId: string;
    courseCode: string;
    courseTitle: string;
    present: number;
    absent: number;
    late: number;
    leave: number;
    total: number;
    ratePct: number;
  }[];
  overall: { present: number; absent: number; late: number; leave: number; total: number; ratePct: number };
  /** Minimum attendance rate (%) required for exam eligibility. */
  requiredPct: number;
  /** "YYYY-MM-DD" of the most recent marked day (Asia/Karachi). */
  lastMarkedDate: string | null;
};

export type PortalResult = {
  id: string;
  title: string;
  subject: string;
  totalMarks: number;
  obtainedMarks: number;
  grade: string;
  semester: number | null;
  examDate: string | null;
  remarks: string | null;
};

export type StudentDashboardData = {
  student: PortalStudent;
  enrollments: PortalEnrollment[];
  fees: PortalFee[];
  documents: PortalDocument[];
  announcements: PortalAnnouncement[];
  /** Sum of (amountDue − amountPaid) across non-PAID records, in PKR. */
  feeOutstanding: number;
  feeTotalDue: number;
  feeTotalPaid: number;
  /** Real attendance summary from ClassAttendance (marked by faculty); null when nothing is marked yet. */
  attendance: PortalAttendanceSummary | null;
  /** Published exam results (ExamRecord with status = PUBLISHED). */
  results: PortalResult[];
};

/** Programme length in semesters lives in @/lib/portal-format (client-safe). */

/* ------------------------------------------------------------------ */
/* Internal row shapes returned by raw D1 queries                     */
/* ------------------------------------------------------------------ */

type StudentRow = {
  id: string;
  userId: string;
  rollNo: string;
  programSlug: string;
  programName: string;
  semester: number;
  section: string;
  status: string;
  cnic: string | null;
  phone: string | null;
  guardianName: string | null;
  admissionDate: string | null;
  userName: string;
  userEmail: string;
};

type EnrollmentRow = {
  id: string;
  studentId: string;
  courseId: string;
  progress: number;
  status: string;
  createdAt: string;
  courseCode: string;
  courseTitle: string;
  courseSemester: number;
  courseCreditHours: number;
  courseInstructorName: string | null;
};

type FeeRecordRow = {
  id: string;
  studentId: string;
  challanNo: string;
  title: string;
  semester: number | null;
  amountDue: number;
  amountPaid: number;
  dueDate: string | null;
  status: string;
  paidAt: string | null;
  createdAt: string;
};

type StudentDocumentRow = {
  id: string;
  studentId: string;
  title: string;
  category: string;
  fileUrl: string | null;
  isDownloadable: number;
  note: string | null;
  issuedAt: string;
};

type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  audience: string;
  category: string;
  isPinned: number;
  isPublished: number;
  publishedAt: string;
  createdAt: string;
};

type FeeVoucherRow = {
  id: string;
  voucherNo: string;
  studentId: string;
  feeRecordId: string | null;
  semester: number | null;
  amount: number;
  description: string;
  issueDate: string;
  dueDate: string;
  status: string;
  paidAt: string | null;
  paymentMethod: string | null;
  transactionId: string | null;
  generatedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

type VoucherWithStudentRow = FeeVoucherRow & {
  studentRollNo: string;
  studentProgramName: string;
  studentProgramSlug: string;
  studentSemester: number;
  studentSection: string;
  studentUserName: string;
};

/** Safely coerce a possibly-null SQLite date string into an ISO string. */
function iso(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toISOString();
}

export async function getStudentDashboard(studentId: string): Promise<StudentDashboardData | null> {
  const student = await d1QuerySingle<StudentRow>(
    `SELECT
        s.id, s.userId, s.rollNo, s.programSlug, s.programName,
        s.semester, s.section, s.status, s.cnic, s.phone,
        s.guardianName, s.admissionDate,
        u.name  AS userName,
        u.email AS userEmail
       FROM Student s
       JOIN User u ON u.id = s.userId
       WHERE s.id = ?`,
    studentId,
  );
  if (!student) return null;

  const [enrollments, fees, documents, announcements, attendanceRows, resultRows] = await Promise.all([
    d1Query<EnrollmentRow>(
      `SELECT
          e.id, e.studentId, e.courseId, e.progress, e.status, e.createdAt,
          c.code            AS courseCode,
          c.title           AS courseTitle,
          c.semester        AS courseSemester,
          c.creditHours     AS courseCreditHours,
          c.instructorName  AS courseInstructorName
         FROM Enrollment e
         JOIN Course c ON c.id = e.courseId
         WHERE e.studentId = ?
         ORDER BY e.createdAt ASC`,
      studentId,
    ),
    d1Query<FeeRecordRow>(
      `SELECT * FROM FeeRecord
         WHERE studentId = ?
         ORDER BY (dueDate IS NULL), dueDate ASC, createdAt ASC`,
      studentId,
    ),
    d1Query<StudentDocumentRow>(
      `SELECT * FROM StudentDocument
         WHERE studentId = ?
         ORDER BY issuedAt DESC`,
      studentId,
    ),
    d1Query<AnnouncementRow>(
      `SELECT * FROM Announcement
         WHERE audience IN ('STUDENT', 'ALL')
           AND isPublished = 1
         ORDER BY isPinned DESC, publishedAt DESC
         LIMIT 8`,
    ),
    d1Query<{
      courseId: string;
      status: string;
      courseCode: string | null;
      courseTitle: string | null;
    }>(
      `SELECT a.courseId, a.status, c.code AS courseCode, c.title AS courseTitle
         FROM ClassAttendance a
         LEFT JOIN Course c ON c.id = a.courseId
         WHERE a.studentId = ?`,
      studentId,
    ),
    d1Query<{
      id: string;
      title: string;
      subject: string;
      totalMarks: number;
      obtainedMarks: number;
      grade: string;
      semester: number | null;
      examDate: string | null;
      remarks: string | null;
    }>(
      `SELECT id, title, subject, totalMarks, obtainedMarks, grade, semester, examDate, remarks
         FROM ExamRecord
         WHERE studentId = ? AND status = 'PUBLISHED'
         ORDER BY datetime(examDate) DESC, datetime(createdAt) DESC`,
      studentId,
    ),
  ]);

  const feeOutstanding = fees
    .filter((f) => f.status !== "PAID")
    .reduce((sum, f) => sum + Math.max(0, f.amountDue - f.amountPaid), 0);
  const feeTotalDue = fees.reduce((sum, f) => sum + f.amountDue, 0);
  const feeTotalPaid = fees.reduce((sum, f) => sum + f.amountPaid, 0);

  // Attendance summary — aggregate counts per course and overall.
  let attendance: PortalAttendanceSummary | null = null;
  if (attendanceRows.length > 0) {
    const REQUIRED_PCT = 75;
    const perCourseMap = new Map<
      string,
      {
        courseId: string;
        courseCode: string;
        courseTitle: string;
        present: number;
        absent: number;
        late: number;
        leave: number;
        total: number;
      }
    >();
    const overall = { present: 0, absent: 0, late: 0, leave: 0, total: 0 };
    for (const row of attendanceRows) {
      const bucket =
        row.status === "PRESENT"
          ? "present"
          : row.status === "ABSENT"
            ? "absent"
            : row.status === "LATE"
              ? "late"
              : "leave"; // LEAVE | EXCUSED
      const entry = perCourseMap.get(row.courseId) ?? {
        courseId: row.courseId,
        courseCode: row.courseCode ?? "—",
        courseTitle: row.courseTitle ?? "Unknown course",
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
        total: 0,
      };
      entry[bucket as "present" | "absent" | "late" | "leave"] += 1;
      entry.total += 1;
      perCourseMap.set(row.courseId, entry);
      overall[bucket as "present" | "absent" | "late" | "leave"] += 1;
      overall.total += 1;
    }
    const perCourse = [...perCourseMap.values()].map((c) => ({
      ...c,
      ratePct: c.total > 0 ? Math.round(((c.present + c.late) / c.total) * 100) : 0,
    }));
    attendance = {
      perCourse,
      overall: {
        ...overall,
        ratePct: overall.total > 0 ? Math.round(((overall.present + overall.late) / overall.total) * 100) : 0,
      },
      requiredPct: REQUIRED_PCT,
      lastMarkedDate: null,
    };
  }

  return {
    student: {
      id: student.id,
      name: student.userName,
      email: student.userEmail,
      rollNo: student.rollNo,
      programSlug: student.programSlug,
      programName: student.programName,
      semester: student.semester,
      section: student.section,
      status: student.status,
      phone: student.phone,
      cnic: student.cnic,
      guardianName: student.guardianName,
      admissionDate: iso(student.admissionDate) ?? new Date(0).toISOString(),
    },
    enrollments: enrollments.map((e) => ({
      id: e.id,
      progress: e.progress,
      status: e.status,
      course: {
        code: e.courseCode,
        title: e.courseTitle,
        semester: e.courseSemester,
        creditHours: e.courseCreditHours,
        instructorName: e.courseInstructorName,
      },
    })),
    fees: fees.map((f) => ({
      id: f.id,
      challanNo: f.challanNo,
      title: f.title,
      semester: f.semester,
      amountDue: f.amountDue,
      amountPaid: f.amountPaid,
      status: f.status,
      dueDate: iso(f.dueDate),
      paidAt: iso(f.paidAt),
    })),
    documents: documents.map((d) => ({
      id: d.id,
      title: d.title,
      category: d.category,
      note: d.note,
      isDownloadable: fromBool(d.isDownloadable),
      fileUrl: d.fileUrl,
      issuedAt: iso(d.issuedAt) ?? new Date(0).toISOString(),
    })),
    announcements: announcements.map((a) => ({
      id: a.id,
      title: a.title,
      body: a.body,
      category: a.category,
      isPinned: fromBool(a.isPinned),
      publishedAt: iso(a.publishedAt) ?? new Date(0).toISOString(),
    })),
    feeOutstanding,
    feeTotalDue,
    feeTotalPaid,
    attendance,
    results: resultRows.map((r) => ({
      id: r.id,
      title: r.title,
      subject: r.subject,
      totalMarks: Number(r.totalMarks),
      obtainedMarks: Number(r.obtainedMarks),
      grade: r.grade,
      semester: r.semester != null ? Number(r.semester) : null,
      examDate: iso(r.examDate),
      remarks: r.remarks,
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Fee vouchers (challans) - student-facing                           */
/* ------------------------------------------------------------------ */

/**
 * Returns every voucher issued against this student, newest first.
 * Used by the /portal/fees page to surface "View Voucher" links.
 */
export async function getStudentVouchers(studentId: string): Promise<PortalVoucher[]> {
  const vouchers = await d1Query<FeeVoucherRow>(
    `SELECT * FROM FeeVoucher
       WHERE studentId = ?
       ORDER BY issueDate DESC`,
    studentId,
  );
  return vouchers.map((v) => ({
    id: v.id,
    voucherNo: v.voucherNo,
    studentId: v.studentId,
    feeRecordId: v.feeRecordId,
    semester: v.semester,
    amount: v.amount,
    description: v.description,
    issueDate: iso(v.issueDate) ?? new Date(0).toISOString(),
    dueDate: iso(v.dueDate) ?? new Date(0).toISOString(),
    status: v.status,
    paidAt: iso(v.paidAt),
    paymentMethod: v.paymentMethod,
    transactionId: v.transactionId,
    generatedBy: v.generatedBy,
    createdAt: iso(v.createdAt) ?? new Date(0).toISOString(),
    updatedAt: iso(v.updatedAt) ?? new Date(0).toISOString(),
  }));
}

/**
 * Fetch a single voucher by its human-readable voucherNo, verifying
 * ownership. Returns `null` if the voucher does not exist OR is not
 * owned by `studentId` - callers cannot distinguish, by design, to
 * avoid leaking voucher numbers across students.
 *
 * Includes a snapshot of the student profile so the voucher detail
 * page can render without a second round-trip.
 */
export async function getStudentVoucherByNo(
  voucherNo: string,
  studentId: string,
): Promise<{ voucher: PortalVoucher; student: PortalVoucherStudent } | null> {
  const row = await d1QuerySingle<VoucherWithStudentRow>(
    `SELECT
        v.*,
        s.rollNo        AS studentRollNo,
        s.programName   AS studentProgramName,
        s.programSlug   AS studentProgramSlug,
        s.semester      AS studentSemester,
        s.section       AS studentSection,
        u.name          AS studentUserName
       FROM FeeVoucher v
       JOIN Student s ON s.id = v.studentId
       JOIN User u    ON u.id = s.userId
       WHERE v.voucherNo = ?`,
    voucherNo,
  );

  if (!row) return null;
  if (row.studentId !== studentId) return null;

  return {
    voucher: {
      id: row.id,
      voucherNo: row.voucherNo,
      studentId: row.studentId,
      feeRecordId: row.feeRecordId,
      semester: row.semester,
      amount: row.amount,
      description: row.description,
      issueDate: iso(row.issueDate) ?? new Date(0).toISOString(),
      dueDate: iso(row.dueDate) ?? new Date(0).toISOString(),
      status: row.status,
      paidAt: iso(row.paidAt),
      paymentMethod: row.paymentMethod,
      transactionId: row.transactionId,
      generatedBy: row.generatedBy,
      createdAt: iso(row.createdAt) ?? new Date(0).toISOString(),
      updatedAt: iso(row.updatedAt) ?? new Date(0).toISOString(),
    },
    student: {
      id: row.studentId,
      name: row.studentUserName,
      rollNo: row.studentRollNo,
      programName: row.studentProgramName,
      programSlug: row.studentProgramSlug,
      semester: row.studentSemester,
      section: row.studentSection,
    },
  };
}
