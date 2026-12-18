# Pine Hills INAHS — Feature Backlog (Safe Additions)

**Rule**: Every item here either (a) adds a NET-NEW surface/section that doesn't exist yet, or (b) adds NON-UI functionality. NONE modify existing UI/UX/theme/colors. All verified against the design-spec boundary report (worklog Task 2-a §G — 20 intentional hybrid deviations that must NOT be "normalized back").

**Prioritization**: P0 = critical gap / high user value, P1 = high value, P2 = nice-to-have.

---

## TIER 1 — Functional Gaps (from project's own §69 roadmap, all NON-UI)

### P0-1: Applicant Portal Accounts
- **What**: Let applicants log in with their email + reference ID (PH-YYYY-XXXXX) to track their application status without calling the admissions office.
- **Why**: Currently applicants submit via /apply → get a reference ID → have NO way to check status. They must call. This is the #1 user pain point.
- **Spec ref**: Project worklog Task 5-7+9 §69 "applicant portal accounts"
- **Effort**: M — reuse the existing /portal auth flow + a new `Applicant` model (or reuse `Application` with a login-by-reference flow). 3 new pages: /track, /track/dashboard, /track/status. 1 new API: /api/track/me.
- **UI impact**: Net-new pages. Existing /portal login page gets a "Track your application" link. No existing UI changed.
- **Approach**:
  1. Add `/api/track/login` — accepts `{ email, referenceId }`, validates against `Application` table, issues a short-lived JWT (1h, role `APPLICANT`).
  2. Add `/track` page — login form (email + reference ID).
  3. Add `/track/dashboard` — shows application status, timeline (ApplicationEvent), next steps, missing docs note.
  4. Middleware: add `/track/*` guard for role `APPLICANT`.
  5. Update `/apply` success screen: "Save your reference ID: PH-2026-XXXXX — track your application at /track".

### P0-2: Payments Integration (Fee Collection)
- **What**: Let students pay fees online via the portal. Integrates with the existing `FeeRecord` model.
- **Why**: Currently students see fee challans in the portal but must pay at the bank. Online payment is the #1 institutional ask.
- **Spec ref**: §69 "payments integration"
- **Effort**: L — depends on the payment gateway. For Pakistan: JazzCash/EasyPaisa/SadPay. For international: Stripe.
- **UI impact**: Net-new /portal/fees/pay/[challanNo] page. Existing fees table gets a "Pay Online" button (gold pill, matches existing CTA pattern). No other UI change.
- **Approach**:
  1. Add `Payment` model: `id, feeRecordId, amount, gateway, gatewayRef, status (PENDING|SUCCESS|FAILED), paidAt`.
  2. Add `/api/portal/fees/[challanNo]/checkout` — creates Payment record, calls gateway API, returns checkout URL.
  3. Add `/api/portal/fees/[challanNo]/callback` — gateway webhook, updates Payment + FeeRecord.amountPaid.
  4. Add `/portal/fees/pay/[challanNo]` — redirect to gateway.
  5. Add audit on every payment event.

### P0-3: MFA for Admins
- **What**: TOTP-based 2FA for admin accounts (SUPER_ADMIN, ADMISSIONS_ADMIN).
- **Why**: Admin accounts manage student data + financial records. Single-factor password is insufficient for an educational institution.
- **Spec ref**: §69 "MFA for admins". The `User` model already has `mfaEnabled Boolean` + `mfaSecret` can be added.
- **Effort**: M — use `otplib` (TOTP) + `qrcode` (QR generation). 2 new pages: /admin/setup-mfa, /admin/verify-mfa. 2 new API routes.
- **UI impact**: Net-new MFA setup + verify pages. Login flow gets an extra step (enter 6-digit code). No existing UI changed, just an extra step in the auth flow.
- **Approach**:
  1. `bun add otplib qrcode`
  2. Add `mfaSecret String?` to User model.
  3. `/admin/setup-mfa` — generate secret, show QR code, verify first code, set `mfaEnabled = true`.
  4. `/api/auth/login` — if `user.mfaEnabled`, issue a pre-session token (5min) → redirect to `/admin/verify-mfa` → verify TOTP → issue full session.
  5. Backup codes: generate 10 one-time codes, hash-store them.

### P1-4: Analytics Dashboard (Admin)
- **What**: Admin dashboard showing application funnel metrics, conversion rates, traffic sources, program popularity.
- **Why**: Currently the admin dashboard shows raw counts. The admissions team needs conversion funnel (new → under_review → eligible → interview → accepted → enrolled) to identify bottlenecks.
- **Spec ref**: §69 "analytics dashboard"
- **Effort**: M — reuse the existing `recharts` dependency (already in package.json). 1 new page: /admin/analytics. 1 new API: /api/admin/analytics.
- **UI impact**: Net-new /admin/analytics page with chart cards (using existing `.card-media` 22px radius + gold/pine chart colors already defined in globals.css `--chart-1..5`). No existing UI changed.
- **Approach**:
  1. `/api/admin/analytics` — aggregate queries: applications by status, by program, by month; conversion rate per stage; avg time in pipeline.
  2. `/admin/analytics` — server component, fetches data, renders 4-5 chart cards: funnel bar chart, program pie chart, monthly line chart, source breakdown.
  3. Add to admin sidebar nav.

### P1-5: Alumni Directory
- **What**: A public alumni section where graduates can register and be listed.
- **Why**: Builds institutional credibility. Currently the site has no alumni presence.
- **Spec ref**: §69 "alumni"
- **Effort**: M — new `Alumni` model, 2 new pages (/alumni, /alumni/register), 1 API.
- **UI impact**: Net-new /alumni page using existing card grid pattern (matches /news layout). Net-new /alumni/register form (matches /apply form pattern). Add "Alumni" to the public nav "Discover" dropdown. No existing UI changed.
- **Approach**:
  1. Add `Alumni` model: `id, name, program, graduationYear, currentRole, company, linkedinUrl, isPublic, createdAt`.
  2. `/alumni` — server component, grid of alumni cards (4:3 photo + name + program + year + role).
  3. `/alumni/register` — form (name, program, year, current role, LinkedIn).
  4. `/api/alumni` — POST (public submit, pending approval) + GET (published only).
  5. Admin: add /admin/alumni approval queue.

### P2-6: Job Board
- **What**: A public job board where employers post healthcare positions and graduates apply.
- **Why**: Connects graduates with employers. Monetization potential.
- **Spec ref**: §69 "job board"
- **Effort**: L — new `JobPosting` model, 3 new pages, 2 APIs, employer self-service portal.
- **UI impact**: Net-new /careers/jobs page (job cards), /careers/jobs/[id] detail page, employer posting form. Existing /careers page (which currently only has a "submit your CV" form) gets a "Browse Jobs" tab. No existing UI changed.
- **Approach**: Defer to after alumni directory — depends on having alumni to apply to jobs.

### P2-7: Short Courses / CPD
- **What**: A section for continuing professional development courses (weekend workshops, certification prep).
- **Why**: Revenue stream. Currently the site only lists degree programs.
- **Spec ref**: §69 "short courses/CPD"
- **Effort**: M — reuse `Course` model with a `type` field (DEGREE vs CPD). 1 new page /cpd, 1 new API.
- **UI impact**: Net-new /cpd page using existing program card grid pattern. Add "Short Courses" to nav. No existing UI changed.

---

## TIER 2 — Spec-Mandated Patterns Not Yet Built (from subagent §F, all NET-NEW surfaces)

### P1-8: FAQ Accordion on /admissions
- **What**: Hairline-divided full-width FAQ rows on the admissions page.
- **Spec ref**: Uber spec `faq-row` pattern
- **Effort**: S — use existing shadcn Accordion component (already installed via @radix-ui/react-accordion). 1 new component `<FaqSection>`.
- **UI impact**: Net-new section on /admissions (below the existing schedule). Uses existing `divide-y` hairline + `font-mono-label` eyebrow. No existing UI changed.
- **Content**: 8-10 FAQs (eligibility, documents, fee payment methods, hostel, transport, scholarship, transfer, refund policy).

### P1-9: Floating Sticky CTA Bar on Long Pages
- **What**: 64px bar pinned to viewport bottom on long pages (academics/nursing, admissions/fee-structure) showing a contextual CTA.
- **Spec ref**: Apple spec `floating-sticky-bar` pattern
- **Effort**: S — 1 new client component `<StickyCta>` that appears after scrolling past the hero. Uses existing gold pill CTA.
- **UI impact**: Net-new element. Appears only on 3-4 long pages. Auto-hides at the page's main CTA section (so there's no duplicate). Uses existing `bg-background/80 backdrop-blur-xl` pattern from the site header. No existing UI changed.

### P1-10: News Category Filter Chips
- **What**: Filterable /news page with category chips (All, Academic, Admissions, Events, Clinical).
- **Spec ref**: Cohere spec `blog-filter-chip` pattern (adapted from coral to gold)
- **Effort**: S — 1 new client component `<NewsFilters>`. Uses existing `rounded-full` pill chips.
- **UI impact**: Net-new element above the news grid. Chips use existing gold active state (`bg-gold text-gold-foreground`) + outline inactive state. No existing card UI changed.

### P2-11: Sub-Nav Frosted Strip on /academics
- **What**: 52px scroll-aware strip below the main nav on /academics/* pages with section links (Overview, Nursing, Allied Health, Faculty).
- **Spec ref**: Apple spec `sub-nav-frosted` pattern
- **Effort**: M — 1 new client component `<AcademicsSubNav>`. Appears only on /academics/* routes.
- **UI impact**: Net-new element. Uses `bg-background/80 backdrop-blur-xl` (matches existing header). Links use existing `link-sweep` hover. No existing UI changed.

### P2-12: Nursing vs Allied-Health Tab Toggle on /academics
- **What**: Translucent pill tab toggle (Nursing | Allied Health) on the /academics page that switches the department cards shown.
- **Spec ref**: Uber spec `button-tab-translucent` pattern
- **Effort**: S — 1 new client component `<DepartmentToggle>`. Uses existing `rounded-full` pills.
- **UI impact**: Net-new element. The toggle itself uses two pills (active = `bg-foreground text-background`, inactive = `border border-border`). No existing card UI changed — just filters which are shown.

### P2-13: Showcase Portrait Card on /about
- **What**: Giant 2:3 portrait card with a display-xxl headline overlaying the bottom — for the capping ceremony photo.
- **Spec ref**: Uber spec `showcase-image-card` pattern
- **Effort**: S — 1 new component `<ShowcaseCard>`. Uses existing `card-media` 22px radius.
- **UI impact**: Net-new section on /about (between leadership and governance). One large portrait image with a gold-gradient headline overlay. No existing UI changed.

### P2-14: Research/Publications Table
- **What**: Publication-style list: title left, topic pills center, date right; tall white rows.
- **Spec ref**: Cohere spec `research-table` pattern
- **Effort**: M — new `Publication` model, 1 new page /research, 1 API.
- **UI impact**: Net-new /research page. Uses existing `divide-y divide-border` table pattern (matches /admissions/fee-structure table). Topic pills use existing `font-mono-label` style. No existing UI changed.

---

## TIER 3 — Infrastructure Improvements (NON-UI, from the audit)

### P0-15: Rate Limiting on All Public POST Routes
- Already documented in PHASE_EXECUTION_NOTES.md Phase 4.3. 4 routes unprotected.

### P0-16: Cloudflare D1 Migration
- Already documented in PHASE_EXECUTION_NOTES.md Phase 1 Option A.

### P1-17: KV-Backed Rate Limiter
- Already documented in PHASE_EXECUTION_NOTES.md Phase 3.4.

### P1-18: Homepage Server-Shell Split
- Already documented in PHASE_EXECUTION_NOTES.md Phase 3.3.

### P1-19: Admin ISR Caching
- Already documented in PHASE_EXECUTION_NOTES.md Phase 3.2.

### P2-20: Video Migration to R2
- Already documented in PHASE_EXECUTION_NOTES.md Phase 3.6.

---

## RECOMMENDED EXECUTION ORDER (once user unblocks)

```
Round 1 (security + infra): Phase 0 → Phase 1 → Phase 2  [from PHASE_EXECUTION_NOTES.md]
Round 2 (perf + CF-native): Phase 3 → Phase 4 → Phase 5  [from PHASE_EXECUTION_NOTES.md]
Round 3 (high-value features): P0-1 Applicant Portal → P1-8 FAQ → P1-10 News Filters
Round 4 (security feature): P0-3 MFA for Admins
Round 5 (high-value features): P0-2 Payments → P1-4 Analytics Dashboard
Round 6 (content features): P1-5 Alumni → P2-7 CPD → P2-13 Showcase Card
Round 7 (polish): P1-9 Sticky CTA → P2-11 Sub-Nav → P2-12 Dept Toggle → P2-14 Research
Round 8 (future): P2-6 Job Board (depends on alumni)
```

Each round = 1 development session. All preserve UI/UX/theme/colors.
