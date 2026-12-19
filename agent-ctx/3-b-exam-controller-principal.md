# Task 3-b — Exam Controller Portal + Principal Portal

Agent: portals builder (3-b)
Date: 2026 dev session

## Files created (only these)

### Shared
1. `src/lib/pkt.ts` — Asia/Karachi helpers (`pktToday()` → "YYYY-MM-DD" via `toLocaleDateString('en-CA', {timeZone:'Asia/Karachi'})`, `pktDaysAgo`, `nowISO`, `pktDayLabel`).
2. `src/components/portal-shell/portal-shell.tsx` — "use client" dark obsidian+gold shell shared by both portals: collapsible desktop sidebar (sessionStorage-persisted per-portal), mobile overlay drawer (auto-close via nav onClick), sticky topbar with page title / role chip / sign-out (DELETE /api/auth/session → redirect /cms). Nav items are plain serialisable data (`icon: string` registry key) because lucide components cannot cross the server→client boundary.
3. `src/app/exam-controller/ecp.css` + `src/app/principal/principal.css` — CMS-parity dark tokens scoped to `body:has([data-ecp-root])` / `[data-principal-root]`, hide public site header/footer/scroll-progress, dark inputs + scrollbars. `cms.css` imported by both layouts for `.cms-*` utility classes (visual parity with CMS).

### Exam Controller portal
4. `src/app/exam-controller/layout.tsx` — role guard (EXAM_CONTROLLER, SUPER_ADMIN passes) via getAuthUser + redirect("/cms"); PortalShell nav: Dashboard / Exam Schedule / Marks Verification.
5. `src/app/exam-controller/page.tsx` — dashboard: 6 KPI cards (draft marks pending verification, verified awaiting publish, published results, upcoming published exams, locked schedules, rejected entries), next-5 upcoming published exams, 6 recently published results (student join), honest empty states.
6. `src/app/exam-controller/loading.tsx` — skeleton.
7. `src/app/exam-controller/schedule/page.tsx` + `schedule-manager.tsx` (client) — filter by programme/semester + debounced subject/title search; table with publish/unpublish, lock/unlock, edit dialog, delete AlertDialog; zod-validated create/edit dialog (examDate must be future for NEW; HH:MM time; duration 15-480; marks 1-1000); locked rows disable edit/delete buttons; published rows disable delete.
8. `src/app/exam-controller/marks/page.tsx` + `marks-manager.tsx` (client) — status tabs (ALL/DRAFT/VERIFIED/PUBLISHED/REJECTED with live counts from API), client search, records grouped by courseId+subject (group cards, collapsible, `max-h-96 overflow-y-auto` rows); per-group bulk Verify drafts / Publish verified / Reject with remarks; per-row Verify/Reject/Publish; reject dialog requires ≥3-char remarks.
9. `src/app/api/exam-controller/schedule/route.ts` — GET (list + filter + distinct programmes from Student∪Course∪ExamSchedule + counts), POST (zod, future-date rule, audit CREATE).
10. `src/app/api/exam-controller/schedule/[id]/route.ts` — GET/PATCH/DELETE. Lock semantics: when locked, ONLY `{isLocked:false}` accepted (else 409); publish/lock toggles audit as STATUS_CHANGE; DELETE forbidden when published or locked (409).
11. `src/app/api/exam-controller/marks/route.ts` — GET `?status=&courseId=` with LEFT JOIN Student/User/Course + per-status counts.
12. `src/app/api/exam-controller/marks/action/route.ts` — POST `{action: VERIFY|REJECT|PUBLISH, ids[], remarks?}`; transitions VERIFY DRAFT→VERIFIED (verifiedBy=user.sub), REJECT DRAFT|VERIFIED→REJECTED (remarks required; Notification row type EXAM link /teacher to `enteredBy` user id), PUBLISH VERIFIED→PUBLISHED (publishedAt=now); invalid statuses skipped and reported; per-record audit STATUS_CHANGE; max 500 ids.

### Principal portal
13. `src/app/principal/layout.tsx` — role guard (PRINCIPAL, SUPER_ADMIN passes); nav: Dashboard / Approvals / Reports.
14. `src/app/principal/page.tsx` — KPI dashboard: active students, staff, faculty(active), courses, today attendance % (ClassAttendance where date=pktToday(); PRESENT+LATE over total, per-status strip), fees collected (Σ amountPaid) vs pending (Σ amountDue−amountPaid where status≠PAID), marks awaiting verification (+verified count), latest 10 AuditLog rows in `max-h-96 overflow-y-auto` list with action colour dots; pending-leaves quick action chip.
15. `src/app/principal/loading.tsx` — skeleton.
16. `src/app/principal/approvals/page.tsx` + `leave-approvals.tsx` (client) — LeaveApplication has status fields (pending|approved|rejected) + reviewedBy/reviewedAt → full approve/reject UI: status tabs w/ counts, table (applicant, type badge, duration+days, reason, status, decision buttons), toasts.
17. `src/app/principal/reports/page.tsx` — server-computed: programme-wise students (total/active/share), semester-wise enrolments (courses offered + enrolment counts), fee status breakdown (records/billed/paid/outstanding + totals row), exam publish stats (schedule total/published/locked cards + ExamRecord status distribution with bars). No chart lib — tables + styled divs.
18. `src/app/api/principal/leaves/route.ts` — GET `?status=` list + per-status counts (guard PRINCIPAL|SUPER_ADMIN).
19. `src/app/api/principal/leaves/[id]/route.ts` — PATCH `{status: approved|rejected, note?}` → status + reviewedBy = "Name <email>" + reviewedAt=now; `note` is not a schema column so it is recorded in the audit trail only; audit STATUS_CHANGE with before/after.

## Files edited outside my folders
- NONE. `src/lib/portal-data.ts` was NOT touched: grep confirms the student portal (`src/app/portal/**`, `src/lib/portal-data.ts`, `src/lib/portal-page.ts`, `src/app/api/portal/**`) never queries ExamRecord — no results surface exists yet, so per instructions I left it alone (published ExamRecords will be visible the moment a results surface filters on status=PUBLISHED).

## Deviations (deliberate, documented)
1. **Data access via `@/lib/d1` helpers (`d1Query/d1QuerySingle/d1Exec/genId`), not direct `db` (Prisma)** — matches the codebase-wide convention (auth.ts, audit.ts, every cms/admin/portal API route) and is required for Cloudflare Workers production where Prisma's Node engine cannot run. `requireRole` from `@/lib/auth` used exactly as specified.
2. **DateTime columns written as epoch-ms INTEGERs** — the Prisma driver-adapter stores DateTime as INTEGER ms on SQLite/D1, so `datetime(col)` on those columns returns NULL. All my date writes use `Date.now()` ms and all my date filters/orderings use raw column comparison (verified end-to-end). Mixed-format row created before the fix was normalized. AuditLog.createdAt stays TEXT (`datetime('now')`) per the shared `audit()` lib — its ordering still uses `datetime(createdAt)`.
3. **Locked exams cannot be edited OR deleted** (must unlock first); published exams cannot be edited while locked. Publish/unpublish on an unlocked row is allowed. Documented in API comments + UI tooltips.
4. **REJECT allowed from DRAFT or VERIFIED** (both are pre-publish states); PUBLISH only from VERIFIED; VERIFY only from DRAFT. Invalid transitions are skipped (not fatal) and reported in the response.
5. Root-layout `<title>` shows the site template (nested `metadata.template` quirk in this Next 16 setup) — page-level titles are correct; cosmetic only.

## API contracts (all guarded, all mutations audited)
- `GET /api/exam-controller/schedule?program&semester&q` → `{exams[], programs[{slug,name|null}], counts}`
- `POST /api/exam-controller/schedule` body `{title,programSlug,semester,subject,examDate,startTime"HH:MM",durationMin,venue?,totalMarks,isPublished?}` → 201 `{exam}` | 400 (validation / past date)
- `PATCH /api/exam-controller/schedule/[id]` partial body (same fields + `isPublished`,`isLocked`) → 200 | 409 locked | 400
- `DELETE /api/exam-controller/schedule/[id]` → 200 | 409 published/locked
- `GET /api/exam-controller/marks?status&courseId` → `{records[], counts{DRAFT,VERIFIED,PUBLISHED,REJECTED}}`
- `POST /api/exam-controller/marks/action` `{action,ids[],remarks?}` → `{ok,action,updated,skipped[{id,from,reason}],missing?,notified?}`
- `GET /api/principal/leaves?status` → `{leaves[], counts{pending,approved,rejected,total}}`
- `PATCH /api/principal/leaves/[id]` `{status: approved|rejected, note?}` → `{leave}` | 400

## Verification (all curl-executed)
- Login examcontroller@pinehills.edu.pk / Pine!Staff#2026 → 200, cookie jar.
- `/exam-controller`, `/exam-controller/schedule`, `/exam-controller/marks` with EC cookie → **200** (rendered HTML verified: KPI counts, upcoming exams, recent published results).
- Anonymous `/exam-controller` → **307** (middleware → /cms). Anonymous API → **401**. Student cookie on exam-controller API → **403**. EC cookie on /principal + principal API → **307/403**.
- Schedule lifecycle: POST create → 201; PATCH isPublished:true → 200; PATCH isLocked:true → 200; PATCH edit while locked → **409** "This exam is locked…"; DELETE while published → **409**; unlock → unpublish → DELETE → **200**; POST with past examDate → **400** "Exam date must be in the future." Dashboard upcoming list correctly shows published future exams after the integer-date fix.
- Marks pipeline (seeded DRAFT rows, enteredBy=faculty user): VERIFY 1 → VERIFIED (verifiedBy=EC user id); PUBLISH it → PUBLISHED (publishedAt set; visible in EC dashboard "Recently published results" as "Ayan Khan PH-2023-014 … 78/100 B+"); re-VERIFY published row → `updated:0, skipped:[{from:PUBLISHED,…}]`; bulk VERIFY 2 Anatomy drafts → updated:2; REJECT 1 with remarks → REJECTED, remarks persisted, `notified:1`, **Notification row created for teacher** (type EXAM, link /teacher, title "Marks rejected — Fundamentals of Nursing", body carries remarks); REJECT without remarks → **400**.
- Login principal@pinehills.edu.pk / Pine!Staff#2026 → `/principal` **200** with real KPIs rendered: Active students 4, Staff 3, Faculty 0, Courses 4, Attendance today **79%** (11/14, per-status strip PRESENT 9/LATE 2/ABSENT 2…), Fees collected **PKR 483,500**, Fees pending **PKR 191,500**, Marks awaiting verification 7 (3 verified), latest-10 audit list incl. own STATUS_CHANGE rows.
- Approvals: GET leaves → counts {pending:3…}; PATCH approve → status approved + reviewedBy "Principal <principal@pinehills.edu.pk>" + reviewedAt set; PATCH reject with note → rejected (note stored in AuditLog.after); invalid decision → **400**. Audit STATUS_CHANGE rows confirmed in DB.
- Reports page renders live aggregates: BS Nursing bs-nursing 4/4, Semester 4 = 4 courses / 12 enrolments, fee breakdown (3 paid / 1 partial PKR 57,000 outstanding), exam stats (2 schedules, 1 published, 0 locked; records 7 draft/3 verified/1 published/1 rejected with % bars).
- **`bunx tsc --noEmit` → 0 errors. `bunx eslint` on all new dirs → clean.** dev.log shows no errors for my routes (earlier 500s were fixed: CSS import path, server→client icon props, `createdAt.replace` on Date objects).

## Notes for next agents
- Teacher-portal rejects write Notification rows `{type:"EXAM", link:"/teacher"}` keyed to `ExamRecord.enteredBy` — surface them in the teacher portal bell for the full loop.
- When a student-facing results surface is built, filter `ExamRecord.status = 'PUBLISHED'` ONLY (and `studentId` = session student).
- DateTime columns across this DB are epoch-ms INTEGERs (Prisma driver adapter); never use SQLite `datetime()` on them — compare raw or use `src/lib/pkt.ts` helpers.
