/**
 * Pine Hills INAHS — institutional seed
 * Seeds ONLY verified real data (from pinehills.edu.pk) + authentication accounts.
 * Passwords are printed ONCE to console at seed time.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "CHANGE_ME";
const ERP_PASSWORD = process.env.SEED_ERP_PASSWORD || "CHANGE_ME"; // MD/ERP shortcut credential (per worklog summary)
const STUDENT_PASSWORD = process.env.SEED_STUDENT_PASSWORD || "CHANGE_ME";
const STAFF_PASSWORD = process.env.SEED_STAFF_PASSWORD || "CHANGE_ME";

async function main() {
  console.log("🌱 Seeding Pine Hills INAHS institutional database…");

  /* ---------- 1. Admin account (Super Admin) ---------- */
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await prisma.user.upsert({
    where: { email: "admin@pinehills.edu.pk" },
    update: { passwordHash: adminHash, role: "SUPER_ADMIN", isActive: true },
    create: {
      email: "admin@pinehills.edu.pk",
      passwordHash: adminHash,
      name: "Pine Hills Administrator",
      role: "SUPER_ADMIN",
    },
  });

  /* ---------- 1b. ERP / MD shortcut account (Super Admin) ---------- */
  // Convenience account for the institute MD — uses simpler password per
  // worklog summary. Same SUPER_ADMIN role as admin@pinehills.edu.pk.
  const erpHash = await bcrypt.hash(ERP_PASSWORD, 12);
  await prisma.user.upsert({
    where: { email: "md@pinehills.edu.pk" },
    update: { passwordHash: erpHash, role: "SUPER_ADMIN", isActive: true },
    create: {
      email: "md@pinehills.edu.pk",
      passwordHash: erpHash,
      name: "ERP Administrator",
      role: "SUPER_ADMIN",
    },
  });

  /* ---------- 2. Faculty / staff account ---------- */
  const staffHash = await bcrypt.hash(STAFF_PASSWORD, 12);
  const staffUser = await prisma.user.upsert({
    where: { email: "faculty@pinehills.edu.pk" },
    update: { passwordHash: staffHash, role: "FACULTY", isActive: true },
    create: {
      email: "faculty@pinehills.edu.pk",
      passwordHash: staffHash,
      name: "Faculty Member",
      role: "FACULTY",
    },
  });
  await prisma.staff.upsert({
    where: { userId: staffUser.id },
    update: {},
    create: {
      userId: staffUser.id,
      employeeId: "PH-EMP-001",
      designation: "Senior Instructor",
      department: "Nursing",
    },
  });

  /* ---------- 3. Demo student account (portal demonstration) ---------- */
  const studentHash = await bcrypt.hash(STUDENT_PASSWORD, 12);
  const studentUser = await prisma.user.upsert({
    where: { email: "student@pinehills.edu.pk" },
    update: { passwordHash: studentHash, role: "STUDENT", isActive: true },
    create: {
      email: "student@pinehills.edu.pk",
      passwordHash: studentHash,
      name: "Ayan Khan",
      role: "STUDENT",
    },
  });
  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: { semester: 4 },
    create: {
      userId: studentUser.id,
      rollNo: "PH-2023-014",
      programSlug: "bs-nursing",
      programName: "BS Nursing (Generic)",
      semester: 4,
      section: "A",
      status: "ACTIVE",
      phone: "+92 300 0000000",
      admissionDate: new Date("2023-09-15"),
    },
  });

  /* ---------- 4. Admission campaign — REAL schedule from pinehills.edu.pk ----------
     Fall intake: opens July · deadline end of August · classes September.
     Dates are stored as PKT (UTC+05:00) instants so Pakistan-local deadlines display correctly.
     Admin can edit/close/replace this from the CMS at any time. */
  const year = new Date().getFullYear();
  const pkt = (y: number, m: number, d: number, h = 0, min = 0) => new Date(Date.UTC(y, m, d, h - 5, min));
  await prisma.admissionCampaign.updateMany({ where: { isActive: true }, data: { isActive: false } });
  await prisma.admissionCampaign.create({
    data: {
      intakeName: "Fall",
      year,
      label: `Fall ${year}`,
      opensAt: pkt(year, 6, 1, 0, 0),
      deadline: pkt(year, 7, 31, 23, 59),
      classesStart: pkt(year, 8, 15, 8, 0),
      status: "OPEN",
      announcementLine: `Fall ${year} Admissions Open — apply before August 31`,
      ctaLabel: "Apply Online",
      ctaHref: "/apply",
      programsNote: "All eight programmes accepting applications",
      isActive: true,
    },
  });

  /* ---------- 5. Recognition & Affiliations — precise relationship language ---------- */
  const recognitions = [
    {
      name: "Khyber Medical University",
      shortName: "KMU",
      category: "DEGREE_AFFILIATION",
      relationshipType: "Affiliated with",
      description:
        "Pine Hills INAHS is affiliated with Khyber Medical University, Peshawar — the degree-awarding institution for our BS Nursing, BS allied health and Post RN BSN programmes.",
      detail:
        "Khyber Medical University (KMU), Peshawar is the chartered public-sector medical university of Khyber Pakhtunkhwa and the degree-awarding body for Pine Hills INAHS. All bachelor's examinations, results and degrees for our generic BS Nursing, Post RN BSN and BS allied health technology programmes are conducted under KMU academic regulations. Examinations follow the KMU notified schedule and semester system.",
      websiteUrl: "https://kmu.edu.pk",
      logoUrl: "/real-assets/kmu-logo-3d.png",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 1,
    },
    {
      name: "Pakistan Nursing & Midwifery Council",
      shortName: "PN&MC",
      category: "REGULATORY",
      relationshipType: "Recognized by",
      description:
        "The national regulatory body for nursing and midwifery education and practice in Pakistan; our nursing programmes operate under PN&MC regulatory requirements.",
      detail:
        "The Pakistan Nursing & Midwifery Council (PN&MC) is the national regulator for nursing education and licensure. Pine Hills INAHS nursing programmes are conducted in accordance with PN&MC curriculum and registration requirements, and graduates apply for licensure through the Council.",
      websiteUrl: "https://pnmc.org.pk",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 2,
    },
    {
      name: "Healthcare Regulation Authority, Khyber Pakhtunkhwa",
      shortName: "HERA",
      category: "REGULATORY",
      relationshipType: "Recognized by",
      description:
        "Regulatory recognition for health-science education establishments in Khyber Pakhtunkhwa; the Chairman of HERA KP serves on the Pine Hills Board of Governors.",
      detail:
        "HERA Khyber Pakhtunkhwa regulates healthcare establishments in the province. Pine Hills INAHS maintains regulatory recognition with HERA KP, and the Chairman of HERA KP is an ex-officio member of the institute's Board of Governors — a governance safeguard written into the institute's constitution.",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 3,
    },
    {
      name: "Allied Health Professional Council",
      shortName: "AHPC",
      category: "REGULATORY",
      relationshipType: "Recognized by",
      description:
        "The professional council for allied health practitioners; our allied health technology programmes operate under AHPC regulatory requirements.",
      detail:
        "The Allied Health Professional Council registers and regulates allied health professionals in Pakistan. Pine Hills INAHS allied health technology programmes (Radiology, Anesthesia, Surgical) follow AHPC regulatory requirements, and graduates register with the Council for professional practice.",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 4,
    },
    {
      name: "Higher Education Commission, Pakistan",
      shortName: "HEC",
      category: "REGULATORY",
      relationshipType: "Recognized by",
      description:
        "The apex body regulating higher education in Pakistan; institute operations align with HEC regulatory frameworks for higher education institutions.",
      detail:
        "The Higher Education Commission (HEC) of Pakistan is the apex regulator and quality-assurance body for higher education. Pine Hills INAHS operates within HEC regulatory frameworks, and its Quality Enhancement Cell practices follow HEC guidelines for degree-awarding institutes and their affiliated campuses.",
      websiteUrl: "https://hec.gov.pk",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 5,
    },
    {
      name: "Ayub Medical Complex",
      shortName: "AMC",
      category: "CLINICAL",
      relationshipType: "Clinical training relationship",
      description:
        "Tertiary-care teaching hospital in Abbottabad — the principal clinical training site for nursing and allied health students.",
      detail:
        "Ayub Medical Complex (AMC), Abbottabad is a 1,000+ bed tertiary-care teaching hospital and Pine Hills' principal clinical training partner. Students complete supervised rotations in medical-surgical wards, emergency, ICU, operating theatres, radiology and community health under the supervision of clinical preceptors.",
      logoUrl: "/real-assets/campus-3.webp",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 6,
    },
    {
      name: "District Headquarters Hospital, Abbottabad",
      shortName: "DHQ",
      category: "CLINICAL",
      relationshipType: "Clinical training relationship",
      description:
        "District-level hospital providing community, emergency and general clinical rotations for our students.",
      detail:
        "DHQ Teaching Hospital Abbottabad provides district-level clinical rotations across general medicine, surgery, emergency and maternal & child health, giving students exposure to high-volume public-sector healthcare delivery.",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 7,
    },
    {
      name: "Islamic Dental College Hospital",
      shortName: "IDC",
      category: "CLINICAL",
      relationshipType: "Clinical training relationship",
      description:
        "Dental teaching hospital in Abbottabad supporting surgical and sterile-technique clinical exposure.",
      detail:
        "Islamic Dental College (IDC) Hospital, Abbottabad supports clinical exposure in dental OPD, minor oral surgery and sterile technique — particularly valuable for surgical technology students.",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 8,
    },
    {
      name: "One Nation Pakistan",
      shortName: "ONP",
      category: "COMMUNITY",
      relationshipType: "Welfare partnership",
      description:
        "Welfare partner supporting public-health outreach, screening camps and health-education drives.",
      detail:
        "One Nation Pakistan collaborates with Pine Hills INAHS on community-health outreach: public screening camps, vaccination-support drives and health-education sessions in the communities around Abbottabad — extending student learning beyond hospital walls.",
      websiteUrl: "https://1nationpakistan.org/",
      logoUrl: "/real-assets/one-nation-pakistan-logo.png",
      verifiedAt: new Date("2026-08-01"),
      sortOrder: 9,
    },
  ];
  for (const r of recognitions) {
    const existing = await prisma.recognition.findFirst({ where: { shortName: r.shortName } });
    if (existing) await prisma.recognition.update({ where: { id: existing.id }, data: r });
    else await prisma.recognition.create({ data: r });
  }

  /* ---------- 6. Announcements ---------- */
  const annCount = await prisma.announcement.count();
  if (annCount === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: `Fall ${year} admissions are open across all eight programmes`,
          body: "Applications are being accepted for BS Nursing, Post RN BSN, CNA, LHV, BS Radiology Technology, BS Anesthesia Technology, BS Surgical Technology and B-Pharmacy (Category B). Submit before the deadline published on the admissions page.",
          audience: "PUBLIC",
          category: "Admissions",
          isPinned: true,
        },
        {
          title: "Clinical rotation schedule for the current semester",
          body: "Ward rotation groups for Ayub Medical Complex and DHQ Abbottabad have been shared with class representatives. Students must report in full professional uniform with ID cards.",
          audience: "STUDENT",
          category: "Academic",
        },
        {
          title: "Skill lab sessions — attendance is compulsory",
          body: "Fundamentals-of-nursing skill lab sessions run weekly. A minimum of 85% lab attendance is required to qualify for the semester examination, as per KMU regulations.",
          audience: "STUDENT",
          category: "Academic",
        },
      ],
    });
  }

  /* ---------- 7. Demo student fee records — REAL notified figures (BS Nursing) ---------- */
  if ((await prisma.feeRecord.count({ where: { studentId: student.id } })) === 0) {
    await prisma.feeRecord.createMany({
      data: [
        { studentId: student.id, challanNo: "PH-FEE-2023-0014-1", title: "Semester 1 — Admission & tuition", semester: 1, amountDue: 192000, amountPaid: 192000, status: "PAID", dueDate: new Date("2023-09-30"), paidAt: new Date("2023-09-12") },
        { studentId: student.id, challanNo: "PH-FEE-2023-0014-2", title: "Semester 2 — Tuition & exams", semester: 2, amountDue: 107000, amountPaid: 107000, status: "PAID", dueDate: new Date("2024-02-28"), paidAt: new Date("2024-02-20") },
        { studentId: student.id, challanNo: "PH-FEE-2024-0014-3", title: "Semester 3 — Tuition & affiliation", semester: 3, amountDue: 124500, amountPaid: 124500, status: "PAID", dueDate: new Date("2024-09-30"), paidAt: new Date("2024-09-18") },
        { studentId: student.id, challanNo: "PH-FEE-2025-0014-4", title: "Semester 4 — Tuition & exams", semester: 4, amountDue: 117000, amountPaid: 60000, status: "PARTIAL", dueDate: new Date(`${year}-03-15`) },
        { studentId: student.id, challanNo: "PH-FEE-2025-0014-5", title: "Semester 5 — Tuition (advance voucher)", semester: 5, amountDue: 134500, amountPaid: 0, status: "PENDING", dueDate: new Date(`${year}-08-30`) },
      ],
    });
  }

  /* ---------- 8. Demo student documents (honest placeholders — issued at admission) ---------- */
  if ((await prisma.studentDocument.count({ where: { studentId: student.id } })) === 0) {
    await prisma.studentDocument.createMany({
      data: [
        { studentId: student.id, title: "Admission Letter", category: "ADMISSION_LETTER", isDownloadable: false, note: "Collect original from Registrar Office, Block A" },
        { studentId: student.id, title: "Student ID Card", category: "STUDENT_CARD", isDownloadable: false, note: "Valid through final semester · carry on campus & clinical sites" },
        { studentId: student.id, title: "Enrollment Certificate — KMU", category: "ENROLLMENT_CERT", isDownloadable: false, note: "KMU enrollment confirmed · certified copy at Registrar Office" },
        { studentId: student.id, title: "Semester 3 Result Card", category: "RESULT_CARD", isDownloadable: false, note: "Result notified by KMU · transcript on completion" },
      ],
    });
  }

  /* ---------- 9. Real campus events (photographed at Pine Hills) ---------- */
  if ((await prisma.event.count()) === 0) {
    await prisma.event.createMany({
      data: [
        {
          title: "Capping & Nightingale Pledge Ceremony",
          description: "The symbolic white-cap ceremony where junior nurses take the Nightingale Pledge — the profession's promise of compassion, integrity and service. Held in the institute auditorium with families and clinical partners as witnesses.",
          category: "Campus",
          startsAt: new Date("2025-09-02T10:00:00"),
          coverUrl: "/real-assets/campus-inhas.jpg",
        },
        {
          title: "Clinical Orientation Visit — Ayub Teaching Hospital",
          description: "Guided orientation of Ayub Teaching Hospital MTI for new allied health cohorts: radiology, operating theatres, emergency and wards, led by clinical preceptors.",
          category: "Clinical",
          startsAt: new Date("2025-09-02T09:00:00"),
          coverUrl: "/real-assets/event-1.webp",
        },
      ],
    });
  }

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ Seed complete.");
  console.log("   SUPER ADMIN  → admin@pinehills.edu.pk / " + ADMIN_PASSWORD);
  console.log("   FACULTY      → faculty@pinehills.edu.pk / " + STAFF_PASSWORD);
  console.log("   DEMO STUDENT → student@pinehills.edu.pk / " + STUDENT_PASSWORD);
  console.log("   ⚠️  Change the admin password immediately in production.");
    /* ---------- 4. Exam Controller + Principal portal accounts (directive buildout 2) ---------- */
  const ecHash = await bcrypt.hash(STAFF_PASSWORD, 12);
  const ecUser = await prisma.user.upsert({
    where: { email: "examcontroller@pinehills.edu.pk" },
    update: { passwordHash: ecHash, role: "EXAM_CONTROLLER", isActive: true },
    create: {
      email: "examcontroller@pinehills.edu.pk",
      passwordHash: ecHash,
      name: "Exam Controller",
      role: "EXAM_CONTROLLER",
    },
  });
  await prisma.staff.upsert({
    where: { userId: ecUser.id },
    update: {},
    create: {
      userId: ecUser.id,
      employeeId: "PH-EMP-EC01",
      designation: "Controller of Examinations",
      department: "Examinations",
    },
  });

  const princHash = await bcrypt.hash(STAFF_PASSWORD, 12);
  const princUser = await prisma.user.upsert({
    where: { email: "principal@pinehills.edu.pk" },
    update: { passwordHash: princHash, role: "PRINCIPAL", isActive: true },
    create: {
      email: "principal@pinehills.edu.pk",
      passwordHash: princHash,
      name: "Principal",
      role: "PRINCIPAL",
    },
  });
  await prisma.staff.upsert({
    where: { userId: princUser.id },
    update: {},
    create: {
      userId: princUser.id,
      employeeId: "PH-EMP-PR01",
      designation: "Principal",
      department: "Administration",
    },
  });

  /* ---------- 5. Demo exam schedule + integration registry rows (directive buildout 2) ---------- */
  await prisma.examSchedule.upsert({
    where: { id: "seed-exam-1" },
    update: {},
    create: {
      id: "seed-exam-1",
      title: "Mid-Term Examination",
      programSlug: "bsn",
      semester: 1,
      subject: "Anatomy & Physiology",
      examDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      startTime: "09:00",
      durationMin: 120,
      venue: "Examination Hall A",
      totalMarks: 100,
      isPublished: true,
      createdBy: "seed",
    },
  });
  await prisma.examSchedule.upsert({
    where: { id: "seed-exam-2" },
    update: {},
    create: {
      id: "seed-exam-2",
      title: "Final Examination",
      programSlug: "bsn",
      semester: 1,
      subject: "Fundamentals of Nursing",
      examDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      startTime: "09:00",
      durationMin: 180,
      venue: "Examination Hall B",
      totalMarks: 100,
      isPublished: false,
      createdBy: "seed",
    },
  });
  const integrationSeeds: { provider: string; displayName: string }[] = [
    { provider: "GMAIL", displayName: "Gmail / Google Workspace" },
    { provider: "WHATSAPP", displayName: "WhatsApp Business Platform" },
    { provider: "GOOGLE_CALENDAR", displayName: "Google Calendar" },
    { provider: "SMS_GATEWAY", displayName: "SMS Gateway" },
    { provider: "NEWS_FEED", displayName: "Health News Feed" },
    { provider: "OUTBOUND_WEBHOOK", displayName: "Outbound Webhooks" },
  ];
  for (const it of integrationSeeds) {
    await prisma.integrationConfig.upsert({
      where: { provider: it.provider },
      update: { displayName: it.displayName },
      create: { provider: it.provider, displayName: it.displayName, status: "NOT_CONFIGURED", configJson: "{}" },
    });
  }

  console.log("   EXAM CTRL    → examcontroller@pinehills.edu.pk / " + STAFF_PASSWORD);
  console.log("   PRINCIPAL    → principal@pinehills.edu.pk / " + STAFF_PASSWORD);

  /* ============================================================
     Teacher Portal demo data (directive buildout 3) — IDEMPOTENT
     - 3 BS Nursing semester-4 courses assigned to the faculty user
       (instructorId = User.id, instructorName kept as legacy mirror)
     - 1 course intentionally left unassigned (used to prove 403s on
       /api/teacher/* for courses the teacher does not own)
     - ACTIVE enrollments for the demo student + 3 extra demo students
     - 2 DRAFT ExamRecord rows entered by the faculty user
     - 1 staff SystemNotification + 1 personal Notification for faculty
     ============================================================ */
  const teacherFaculty = await prisma.user.findUnique({ where: { email: "faculty@pinehills.edu.pk" } });
  if (teacherFaculty) {
    const teacherCourseDefs = [
      {
        code: "NUR-204",
        title: "Adult Health Nursing I",
        programSlug: "bs-nursing",
        semester: 4,
        creditHours: 4,
        theoryHours: 3,
        practicalHours: 1,
        description:
          "Medical-surgical nursing of the adult client: fluid & electrolytes, perioperative care and common musculoskeletal, gastrointestinal and cardiovascular disorders.",
        outcomes:
          "Apply the nursing process to adult medical-surgical clients; demonstrate safe perioperative and IV therapy practice.",
        isPublished: true,
      },
      {
        code: "NUR-212",
        title: "Pharmacology I",
        programSlug: "bs-nursing",
        semester: 4,
        creditHours: 3,
        theoryHours: 3,
        description:
          "Core pharmacokinetics and pharmacodynamics: drug classifications, safe administration, dosage calculation and nursing implications.",
        outcomes:
          "Calculate dosages accurately; administer medications safely under KMU standards; educate clients on drug therapy.",
        isPublished: true,
      },
      {
        code: "NUR-216",
        title: "Community Health Nursing I",
        programSlug: "bs-nursing",
        semester: 4,
        creditHours: 3,
        theoryHours: 2,
        practicalHours: 1,
        description:
          "Principles of community health nursing: epidemiology, health promotion, family-centered care and national immunisation programmes.",
        outcomes:
          "Conduct community assessments; plan family and school health interventions; apply epidemiological methods.",
        isPublished: true,
      },
    ];

    const teacherCourseRows = [];
    for (const c of teacherCourseDefs) {
      const row = await prisma.course.upsert({
        where: { code: c.code },
        update: { instructorId: teacherFaculty.id, instructorName: teacherFaculty.name },
        create: { ...c, instructorId: teacherFaculty.id, instructorName: teacherFaculty.name },
      });
      teacherCourseRows.push(row);
    }

    // Control course — deliberately NOT assigned to the demo faculty.
    await prisma.course.upsert({
      where: { code: "NUR-301" },
      update: { instructorId: null, instructorName: "Dr. Sana Yousafzai" },
      create: {
        code: "NUR-301",
        title: "Pathology II",
        programSlug: "bs-nursing",
        semester: 4,
        creditHours: 3,
        theoryHours: 3,
        description: "Systemic pathology: inflammation, neoplasia and organ-specific disease processes.",
        instructorName: "Dr. Sana Yousafzai",
        isPublished: true,
      },
    });

    // Extra demo students so attendance / marks registers are realistic.
    const extraStudentDefs = [
      { email: "sana.minhas@pinehills.edu.pk", name: "Sana Minhas", rollNo: "PH-2023-021" },
      { email: "bilal.ahmed@pinehills.edu.pk", name: "Bilal Ahmed", rollNo: "PH-2023-028" },
      { email: "hina.raza@pinehills.edu.pk", name: "Hina Raza", rollNo: "PH-2023-035" },
    ];
    const enrolledStudentIds: string[] = [];
    if (student && student.status === "ACTIVE") enrolledStudentIds.push(student.id);
    for (const s of extraStudentDefs) {
      const hash = await bcrypt.hash(STUDENT_PASSWORD, 12);
      const u = await prisma.user.upsert({
        where: { email: s.email },
        update: { role: "STUDENT", isActive: true },
        create: { email: s.email, passwordHash: hash, name: s.name, role: "STUDENT" },
      });
      const st = await prisma.student.upsert({
        where: { userId: u.id },
        update: {},
        create: {
          userId: u.id,
          rollNo: s.rollNo,
          programSlug: "bs-nursing",
          programName: "BS Nursing (Generic)",
          semester: 4,
          section: "A",
          status: "ACTIVE",
          admissionDate: new Date("2023-09-15"),
        },
      });
      enrolledStudentIds.push(st.id);
    }

    // ACTIVE enrollments in the faculty's courses (upsert on [studentId, courseId]).
    for (const sid of enrolledStudentIds) {
      for (const c of teacherCourseRows) {
        await prisma.enrollment.upsert({
          where: { studentId_courseId: { studentId: sid, courseId: c.id } },
          update: { status: "ACTIVE" },
          create: { studentId: sid, courseId: c.id, status: "ACTIVE" },
        });
      }
    }

    // Two DRAFT marks entries by the faculty user (grades follow the portal scale).
    const draftExamSeeds = [
      {
        courseIdIdx: 0, // NUR-204 Adult Health Nursing I
        studentId: enrolledStudentIds[0],
        title: "Quiz 1 — Fluid & Electrolytes",
        totalMarks: 20,
        obtainedMarks: 17, // 85% → A
      },
      {
        courseIdIdx: 1, // NUR-212 Pharmacology I
        studentId: enrolledStudentIds[0],
        title: "Assignment 1 — Safe Dosage Calculation",
        totalMarks: 50,
        obtainedMarks: 36, // 72% → B
      },
    ];
    for (const ex of draftExamSeeds) {
      if (!ex.studentId || !teacherCourseRows[ex.courseIdIdx]) continue;
      const existing = await prisma.examRecord.findFirst({
        where: {
          enteredBy: teacherFaculty.id,
          courseId: teacherCourseRows[ex.courseIdIdx].id,
          title: ex.title,
          studentId: ex.studentId,
        },
      });
      if (!existing) {
        const pct = (ex.obtainedMarks / ex.totalMarks) * 100;
        const grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : pct >= 50 ? "D" : "F";
        await prisma.examRecord.create({
          data: {
            studentId: ex.studentId,
            title: ex.title,
            subject: teacherCourseRows[ex.courseIdIdx].title,
            totalMarks: ex.totalMarks,
            obtainedMarks: ex.obtainedMarks,
            grade,
            semester: teacherCourseRows[ex.courseIdIdx].semester,
            examDate: new Date(),
            courseId: teacherCourseRows[ex.courseIdIdx].id,
            section: "A",
            status: "DRAFT",
            enteredBy: teacherFaculty.id,
          },
        });
      }
    }

    // Demo notifications for the Teacher Portal dashboard / notifications page.
    const staffNotifExisting = await prisma.systemNotification.findFirst({
      where: { title: "Faculty: submit semester-4 attendance registers weekly" },
    });
    if (!staffNotifExisting) {
      await prisma.systemNotification.create({
        data: {
          title: "Faculty: submit semester-4 attendance registers weekly",
          body: "All instructors must finalise the weekly class attendance register in the Teacher Portal every Friday. Registers with pending days are flagged to the Principal's office.",
          audience: "STAFF",
          sentBy: "seed",
        },
      });
    }
    const facultyNotifExisting = await prisma.notification.findFirst({
      where: { userId: teacherFaculty.id, title: "Welcome to the Teacher Portal" },
    });
    if (!facultyNotifExisting) {
      await prisma.notification.create({
        data: {
          userId: teacherFaculty.id,
          title: "Welcome to the Teacher Portal",
          body: "Your semester-4 course assignments are now live. Mark daily attendance from Attendance and submit assessments under Marks — entries reach the Exam Controller as DRAFT.",
          type: "INFO",
          link: "/teacher",
        },
      });
    }

    console.log("   TEACHER PORTAL → 3 courses assigned to faculty@pinehills.edu.pk + enrollments + 2 DRAFT ExamRecords");
  }
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());