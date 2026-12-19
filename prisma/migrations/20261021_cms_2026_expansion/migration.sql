-- CMS 2026 Expansion (Task CMS-ELITE-REBUILD-1)
-- Adds tables for the 8 modules from the One Click CMS 2026 proposal.
-- All CREATE TABLE IF NOT EXISTS so it is idempotent and safe to re-run.

-- Module 1: AI & Examination
CREATE TABLE IF NOT EXISTS "AiTest" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "title" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "topic" TEXT NOT NULL,
  "difficulty" TEXT NOT NULL DEFAULT 'medium',
  "questionCount" INTEGER NOT NULL DEFAULT 10,
  "questionsJson" TEXT NOT NULL,
  "createdBy" TEXT,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS "ExamRecord" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "studentId" TEXT,
  "title" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "totalMarks" REAL NOT NULL,
  "obtainedMarks" REAL NOT NULL,
  "grade" TEXT NOT NULL,
  "semester" INTEGER,
  "examDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "DetailedMarksCertificate" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "studentId" TEXT,
  "studentName" TEXT NOT NULL,
  "programName" TEXT NOT NULL,
  "semester" INTEGER NOT NULL,
  "subjectsJson" TEXT NOT NULL,
  "gpa" REAL,
  "cgpa" REAL,
  "issuedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "issuedBy" TEXT
);

CREATE TABLE IF NOT EXISTS "Certificate" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "recipientName" TEXT NOT NULL,
  "recipientType" TEXT NOT NULL DEFAULT 'student',
  "certificateType" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "issueDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "issuedBy" TEXT,
  "referenceNo" TEXT NOT NULL UNIQUE,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Module 2: Staff salary slips + appraisal
CREATE TABLE IF NOT EXISTS "SalarySlip" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "staffId" TEXT,
  "staffName" TEXT NOT NULL,
  "designation" TEXT NOT NULL,
  "department" TEXT NOT NULL,
  "month" TEXT NOT NULL,
  "basicSalary" REAL NOT NULL,
  "allowances" REAL NOT NULL DEFAULT 0,
  "deductions" REAL NOT NULL DEFAULT 0,
  "netPay" REAL NOT NULL,
  "paySlipNo" TEXT NOT NULL UNIQUE,
  "generatedBy" TEXT,
  "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "PerformanceAppraisal" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "staffId" TEXT,
  "staffName" TEXT NOT NULL,
  "period" TEXT NOT NULL,
  "rating" TEXT NOT NULL,
  "score" REAL,
  "notes" TEXT,
  "reviewer" TEXT,
  "reviewedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Module 3: LMS extras
CREATE TABLE IF NOT EXISTS "Syllabus" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "courseCode" TEXT NOT NULL,
  "courseTitle" TEXT NOT NULL,
  "programSlug" TEXT,
  "semester" INTEGER,
  "weekCount" INTEGER NOT NULL DEFAULT 16,
  "outlineJson" TEXT NOT NULL,
  "instructor" TEXT,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS "OnlineClass" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "title" TEXT NOT NULL,
  "courseCode" TEXT,
  "instructor" TEXT NOT NULL,
  "platform" TEXT NOT NULL DEFAULT 'zoom',
  "meetingUrl" TEXT,
  "startUrl" TEXT,
  "scheduledAt" DATETIME NOT NULL,
  "durationMin" INTEGER NOT NULL DEFAULT 60,
  "status" TEXT NOT NULL DEFAULT 'scheduled',
  "recordingUrl" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "AcademicWorkflow" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'academic',
  "status" TEXT NOT NULL DEFAULT 'open',
  "assignee" TEXT,
  "dueDate" DATETIME,
  "priority" TEXT NOT NULL DEFAULT 'normal',
  "notes" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

-- Module 4: Attendance + leaves + scholarships
CREATE TABLE IF NOT EXISTS "LeaveApplication" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "applicantName" TEXT NOT NULL,
  "applicantType" TEXT NOT NULL DEFAULT 'staff',
  "applicantId" TEXT,
  "leaveType" TEXT NOT NULL,
  "startDate" DATETIME NOT NULL,
  "endDate" DATETIME NOT NULL,
  "reason" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "reviewedBy" TEXT,
  "reviewedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "Scholarship" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "type" TEXT NOT NULL DEFAULT 'merit',
  "amount" REAL NOT NULL,
  "percentage" REAL,
  "eligibility" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "StudentScholarship" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "studentId" TEXT,
  "scholarshipId" TEXT NOT NULL,
  "amountAwarded" REAL NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'active',
  "awardedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("scholarshipId") REFERENCES "Scholarship" ("id") ON DELETE CASCADE
);

-- Module 5: Inventory + vendors
CREATE TABLE IF NOT EXISTS "Vendor" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'general',
  "contactPerson" TEXT,
  "phone" TEXT,
  "email" TEXT,
  "address" TEXT,
  "gstNumber" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "StockItem" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "sku" TEXT NOT NULL UNIQUE,
  "category" TEXT NOT NULL DEFAULT 'general',
  "unit" TEXT NOT NULL DEFAULT 'piece',
  "quantity" INTEGER NOT NULL DEFAULT 0,
  "reorderLevel" INTEGER NOT NULL DEFAULT 10,
  "unitPrice" REAL NOT NULL DEFAULT 0,
  "vendorId" TEXT,
  "location" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS "StockMovement" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "itemId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "reason" TEXT,
  "actorEmail" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Module 6: Assignments
CREATE TABLE IF NOT EXISTS "Assignment" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "title" TEXT NOT NULL,
  "courseCode" TEXT,
  "description" TEXT,
  "dueDate" DATETIME NOT NULL,
  "totalMarks" REAL NOT NULL DEFAULT 100,
  "status" TEXT NOT NULL DEFAULT 'open',
  "createdBy" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "AssignmentSubmission" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "assignmentId" TEXT NOT NULL,
  "studentId" TEXT,
  "studentName" TEXT NOT NULL,
  "fileUrl" TEXT,
  "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "marks" REAL,
  "feedback" TEXT,
  "status" TEXT NOT NULL DEFAULT 'submitted'
);

-- Module 7: Campus operations
CREATE TABLE IF NOT EXISTS "Hostel" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "type" TEXT NOT NULL DEFAULT 'male',
  "wardenName" TEXT,
  "wardenPhone" TEXT,
  "capacity" INTEGER NOT NULL DEFAULT 0,
  "address" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "HostelRoom" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "hostelId" TEXT NOT NULL,
  "roomNo" TEXT NOT NULL,
  "floor" INTEGER NOT NULL DEFAULT 1,
  "capacity" INTEGER NOT NULL DEFAULT 2,
  "occupied" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'available',
  "monthlyRent" REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "HostelAllocation" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "studentId" TEXT,
  "studentName" TEXT NOT NULL,
  "hostelId" TEXT NOT NULL,
  "roomId" TEXT NOT NULL,
  "allocatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "vacatedAt" DATETIME,
  "status" TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS "TransportRoute" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "routeName" TEXT NOT NULL,
  "routeCode" TEXT NOT NULL UNIQUE,
  "startPoint" TEXT NOT NULL,
  "endPoint" TEXT NOT NULL,
  "stopsJson" TEXT,
  "distanceKm" REAL NOT NULL DEFAULT 0,
  "monthlyFare" REAL NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS "Vehicle" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "registrationNo" TEXT NOT NULL UNIQUE,
  "type" TEXT NOT NULL DEFAULT 'bus',
  "capacity" INTEGER NOT NULL DEFAULT 30,
  "driverName" TEXT,
  "driverPhone" TEXT,
  "routeId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'active',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "TransportAllocation" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "studentId" TEXT,
  "studentName" TEXT NOT NULL,
  "routeId" TEXT NOT NULL,
  "vehicleId" TEXT,
  "monthlyFare" REAL NOT NULL,
  "allocatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "status" TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS "VisitorLog" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "visitorName" TEXT NOT NULL,
  "cnic" TEXT,
  "phone" TEXT,
  "purpose" TEXT NOT NULL,
  "personToMeet" TEXT NOT NULL,
  "checkInAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "checkOutAt" DATETIME,
  "status" TEXT NOT NULL DEFAULT 'checked_in',
  "notes" TEXT
);

CREATE TABLE IF NOT EXISTS "Parent" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL UNIQUE,
  "phone" TEXT,
  "cnic" TEXT,
  "occupation" TEXT,
  "address" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "ParentStudentLink" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "parentId" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "relation" TEXT NOT NULL DEFAULT 'father',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("parentId", "studentId")
);
