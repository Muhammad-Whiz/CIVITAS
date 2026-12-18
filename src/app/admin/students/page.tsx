import type { Metadata } from "next";
import { d1Query, fromBool } from "@/lib/d1";
import { StudentsTable, type AdminStudent } from "@/app/admin/students/students-table";

export const metadata: Metadata = { title: "Students" };
export const dynamic = "force-dynamic";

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
  admissionDate: string;
  userName: string;
  userEmail: string;
  userIsActive: number;
};

type FeeRow = {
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

type DocRow = {
  id: string;
  studentId: string;
  title: string;
  category: string;
  isDownloadable: number;
  note: string | null;
  issuedAt: string;
};

export default async function StudentsPage() {
  // Eager JOIN to user (mirrors Prisma `include: { user: { select }}`).
  const students = await d1Query<StudentRow>(
    `SELECT
        s.id, s.userId, s.rollNo, s.programSlug, s.programName,
        s.semester, s.section, s.status, s.cnic, s.phone,
        s.guardianName, s.admissionDate,
        u.name      AS userName,
        u.email     AS userEmail,
        u.isActive  AS userIsActive
       FROM Student s
       JOIN User u ON u.id = s.userId
       ORDER BY s.status ASC, s.rollNo ASC
       LIMIT 200`,
  );

  const studentIds = students.map((s) => s.id);

  // No students → nothing to fetch. Otherwise pull every fee record + every
  // document for those students in two queries (much faster than N+1) and
  // group them in JS.
  let feeByStudent = new Map<string, FeeRow[]>();
  let docByStudent = new Map<string, DocRow[]>();
  if (studentIds.length > 0) {
    // D1's prepared statement bind has a 1000-argument ceiling on Workers,
    // so for >200 students we'd chunk. With LIMIT 200 we are well under.
    const placeholders = studentIds.map(() => "?").join(", ");
    const [feeRows, docRows] = await Promise.all([
      d1Query<FeeRow>(
        `SELECT id, studentId, challanNo, title, semester,
                amountDue, amountPaid, dueDate, status, paidAt, createdAt
           FROM FeeRecord
           WHERE studentId IN (${placeholders})
           ORDER BY studentId ASC, createdAt ASC`,
        ...studentIds,
      ),
      d1Query<DocRow>(
        `SELECT id, studentId, title, category, isDownloadable, note, issuedAt
           FROM StudentDocument
           WHERE studentId IN (${placeholders})
           ORDER BY studentId ASC, issuedAt DESC`,
        ...studentIds,
      ),
    ]);
    for (const f of feeRows) {
      const list = feeByStudent.get(f.studentId) ?? [];
      list.push(f);
      feeByStudent.set(f.studentId, list);
    }
    for (const d of docRows) {
      const list = docByStudent.get(d.studentId) ?? [];
      list.push(d);
      docByStudent.set(d.studentId, list);
    }
  }

  const serializable: AdminStudent[] = students.map((s) => ({
    id: s.id,
    rollNo: s.rollNo,
    programSlug: s.programSlug,
    programName: s.programName,
    semester: s.semester,
    section: s.section,
    status: s.status,
    cnic: s.cnic,
    phone: s.phone,
    guardianName: s.guardianName,
    admissionDate: s.admissionDate,
    user: {
      name: s.userName,
      email: s.userEmail,
      isActive: fromBool(s.userIsActive),
    },
    feeRecords: (feeByStudent.get(s.id) ?? []).map((f) => ({
      id: f.id,
      challanNo: f.challanNo,
      title: f.title,
      semester: f.semester,
      amountDue: f.amountDue,
      amountPaid: f.amountPaid,
      dueDate: f.dueDate,
      status: f.status,
      paidAt: f.paidAt,
    })),
    documents: (docByStudent.get(s.id) ?? []).map((d) => ({
      id: d.id,
      title: d.title,
      category: d.category,
      isDownloadable: fromBool(d.isDownloadable),
      note: d.note,
      issuedAt: d.issuedAt,
    })),
  }));

  return <StudentsTable students={serializable} />;
}
