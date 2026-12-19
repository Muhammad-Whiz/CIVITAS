# Task 3-a — Teacher Portal (work record)

## Scope
Built the FACULTY-side teacher portal for Pine Hills INAHS at `/teacher` (+ APIs at `/api/teacher/*`). Did NOT touch: prisma/schema.prisma, src/middleware.ts, src/lib/auth.ts, src/app/cms/**, src/app/portal/**, or any exam-controller files.

## Files created
- src/lib/teacher-courses.ts — getTeacherCourses(userId, userName), isCourseInstructor (instructorId primary + normalized instructorName legacy fallback), assertTeacherCourseAccess (per-request 403 assertion).
- src/lib/grade.ts — computeGrade scale A+ ≥90 / A ≥80 / B ≥70 / C ≥60 / D ≥50 / F.
- src/lib/pkt-date.ts — todayPKT(), isValidPKTDate(), isReasonablePKTDate() (Asia/Karachi UTC+5 day strings).
- src/app/api/teacher/courses/route.ts — GET (courses + PKT today).
- src/app/api/teacher/attendance/route.ts — GET register, POST bulk upsert (audit-logged).
- src/app/api/teacher/marks/route.ts — GET students + own records, POST creates DRAFT ExamRecords (audit-logged).
- src/app/api/teacher/notifications/route.ts — GET merged feed (audience-filtered SystemNotifications + personal), PATCH mark-read (userId-scoped updateMany).
- src/app/teacher/layout.tsx — role guard (redirect non-FACULTY/SUPER_ADMIN to /cms), imports ../cms/cms.css + ./teacher.css.
- src/app/teacher/teacher.css — forces CMS dark tokens inside [data-teacher-root], hides public site chrome, dark scrollbars.
- src/app/teacher/page.tsx — dashboard (hero strip, KPI cards, course cards w/ today's register coverage, recent notifications).
- src/app/teacher/subjects/page.tsx — teaching load cards (matchedBy shown).
- src/app/teacher/attendance/page.tsx + src/components/teacher/attendance-client.tsx — course → date → radios (PRESENT/ABSENT/LATE/LEAVE/EXCUSED, default PRESENT, previously-marked restored) → bulk save, mark-all-present, notes, summary chips.
- src/app/teacher/marks/page.tsx + src/components/teacher/marks-client.tsx — assessment title + total marks + per-student obtained/remarks with live grade preview → DRAFT rows; read-only existing entries table w/ status badges.
- src/app/teacher/notifications/page.tsx + src/components/teacher/notifications-client.tsx — merged inbox, mark-on-view PATCH.
- src/components/teacher/teacher-shell.tsx — compact CMS-styled sidebar (Dashboard/My Subjects/Attendance/Marks/Notifications) + mobile Sheet nav + sign-out.

## File edited
- prisma/seed.ts — appended idempotent teacher-demo block INSIDE main() immediately before the final `console.log("━━━…")` line: 3 courses (NUR-204/212/216, bs-nursing sem 4) upserted with instructorId=instructorId + instructorName mirror; NUR-301 left unassigned (control for 403); 3 extra demo students (Sana Minhas PH-2023-021, Bilal Ahmed PH-2023-028, Hina Raza PH-2023-035); ACTIVE enrollments (4 students × 3 courses, upsert studentId_courseId); 2 DRAFT ExamRecords enteredBy faculty; 1 STAFF SystemNotification + 1 personal Notification. Ran `bun run db:seed` twice (idempotency verified — counts stable).

## Gotcha fixed
isCourseInstructor's `course.id` contract = instructor User.id; call sites initially passed the course row (course.id = course row id). Fixed call sites to pass {id: instructorId, instructorName} — ownership + matchedBy now resolve via instructorId correctly (curl shows matchedBy: "instructorId" for all 3).

## API contracts
- GET /api/teacher/courses → {courses:[{id,code,title,programSlug,semester,creditHours,isPublished,activeEnrollments,totalEnrollments,matchedBy}], today:"YYYY-MM-DD"}
- GET /api/teacher/attendance?courseId&date → {course, date, students:[{studentId,rollNo,name,section,semester,existing:{status,note,markedBy,updatedAt}|null}]}; 403 if course unassigned.
- POST /api/teacher/attendance {courseId,date,entries:[{studentId,status PRESENT|ABSENT|LATE|LEAVE|EXCUSED,note?}]} → {ok,saved,date,courseId,statusCounts}; 400 foreign-student/bad-date; 403 unassigned; audit UPDATE ClassAttendance.
- GET /api/teacher/marks?courseId → {course, students:[…], records:[… own enteredBy rows w/ grade+status]}; 403 unassigned.
- POST /api/teacher/marks {courseId,title,totalMarks,entries:[{studentId,obtainedMarks,remarks?}]} → {ok,created,records}; grades computed server-side; status DRAFT, enteredBy=user.sub; audit CREATE ExamRecord.
- GET /api/teacher/notifications → {items:[{id,kind system|personal,title,body,type,link,isRead,createdAt}], unreadPersonalIds, counts}.
- PATCH /api/teacher/notifications {ids:[…]} → {ok,updated} (scoped to own userId rows).
- All routes: requireRole(["FACULTY","SUPER_ADMIN"]).

## Verification results (all passed)
- bunx tsc --noEmit: 0 errors in teacher scope (pre-existing failures remain in other agents' files: api/exam-controller/* Role[] typing, exam-controller/marks/page.tsx missing ./marks-manager, cms-integrations-panel setBusy — NOT mine to fix).
- eslint (src/app/teacher src/app/api/teacher src/lib/teacher-courses.ts src/components/teacher): clean, exit 0.
- curl: faculty login 200; courses GET 200; attendance GET 200 → POST 200 (saved 4, statusCounts P2/L1/A1) → GET shows persisted; marks GET 200 (2 seeded DRAFT) → POST 200 (created 3; grades A+/B/F correct: 18/20→A+, 15.5/20→B, 9/20→F); notifications GET 200 → PATCH 200 updated 1; over-total marks 400; foreign studentId 400; bad date 400.
- Security: unassigned NUR-301 → 403 (att GET/POST, marks GET); student login → 403 on all /api/teacher/*; anonymous → 401; GET /teacher faculty 200, anonymous 307→/cms?next=/teacher, student 307→/cms.
- Audit rows verified in DB for both POSTs. Dev server renders all 5 pages 200; dev.log clean for teacher routes.
