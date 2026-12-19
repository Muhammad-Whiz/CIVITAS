# Humanity OS — Testing Strategy

**Updated 2026-11-16.**

**Honest headline: Humanity OS has no automated test suite.** Everything verified to date was verified manually or by compiler/build gates. This document separates (1) what is actually tested today, with the method and limits, from (2) the planned Phase 7 program, which is entirely not-yet-automated.

## 1. What is ACTUALLY tested today

### 1.1 Method inventory

| Method | Where used | Automation level |
|---|---|---|
| Manual browser E2E walkthroughs (agent-browser driven) | All 22 public routes; nav behaviors; forms; sandbox | None — manual sessions, results recorded in prose |
| Manual API contract checks incl. negative cases | `/api/contact`, `/api/access`, `/api/feeds`, `/api/demo` | None — curl/browser-invoked checks |
| TypeScript compiler gate | `bunx tsc --noEmit` on both projects | Repeatable command, not wired into CI |
| Build proof | `next build` via temporary Vercel deploy (both projects `✓ Ready`) | One-off proof, not a pipeline |
| Lint | Portfolio `bun run lint` passes; **humaneos-site has no ESLint config — `tsc` is the only gate there** | Repeatable command (portfolio only) |
| Dev-log latency observation | `/api/demo` timings read from local dev log | None |

### 1.2 What the manual sessions actually covered (2026-11-16)

**Route coverage:** all 22 routes returned HTTP 200 with zero console errors: `/`, `/platform`, `/manifesto`, `/security`, `/pricing`, `/field`, `/id`, `/supply`, `/grants`, `/ledger`, `/pulse`, `/for/un-agencies`, `/for/international-ngos`, `/for/grassroots`, `/for/donors`, `/app`, `/demo`, `/protocol`, `/developers`, `/roadmap`, `/access`, `/contact` (+ `sitemap.xml`, `robots.txt`).

**Nav coverage:** Platform, Solutions (dropdown), Field App, Security, Protocol; actions Interactive Demo + Launch OS; grouped responsive mobile menu.

**API contract, positive + negative:**
- `GET /api/health` → `{"ok":true}`.
- `GET /api/status` → `source` field correct for shared/local/baseline paths; 8 seeded milestones when DB empty.
- `POST /api/contact` and `/api/access`: happy path (`stored:true`); 415 on non-JSON content type; 413 over 20 KB; 400 invalid JSON / zod failures; honeypot-filled request silently accepted with nothing stored; storage failure path returns `stored:false` without internals.
- `GET /api/feeds`: two feeds with per-feed health (`live`/`cached`/`unavailable` semantics), `fetchedAt` freshness, 6-row registry incl. ReliefWeb `configuration-required`, GDACS/FIRMS/Copernicus `planned`.
- `/api/demo`: bootstrap → append (13 events) → read in sequence → `verify=1` chain intact → delete session. Negative: invalid session id (400), oversized payload (413), non-JSON (415), oversized/invalid `payload` or `kind` (400).

**Persistence E2E:** portfolio contact → row `source=muhammadwhiz`; humaneos access + contact → rows `source=humanity-os`; all in the shared store; sandbox rows all `simulated=1`.

**Sandbox chain integrity:** verified end-to-end (13 events, chain intact after `verify=1`).

**Known limits of this evidence:** manual sessions are not reproducible by command; they do not run on every change; they did not test cross-browser behavior, real mobile devices, real production DNS/CDN behavior (production still serves the previous build), or load. They are evidence, not a regression net.

## 2. Planned program (Phase 7 / workstream 11 + 9 anchors) — ALL not yet automated

| Program area | Intent | Roadmap anchors (all Not started) |
|---|---|---|
| Authorization testing | RBAC/ABAC negative-permission battery; unauthorized matrix access must fail | HOS-271 |
| Tenant isolation | Cross-org exposure suite + hardening with red-team checklist; RLS verification | HOS-270; WS9/WS11 isolation suite |
| Offline recovery | Airplane-mode → restart → sync → reconcile scenario, automated end-to-end | MVP acceptance bar; WS5/WS6 sync suites |
| Sync correctness | Partition/chaos tests, idempotency, resumability, compensating-event verification | HOS-351 chaos partition tests |
| Performance | Query budgets, per-PR performance-regression CI, Core Web Vitals in production | HOS-353, HOS-371 |
| Contract tests for integrations | Mocked adapter contract suites; live creds later | HOS-350 |
| Security regression | XSS/CSRF/SQLi exploit suite + header scans gating CI | HOS-284, HOS-352 |
| Dependency scanning | Audit + Dependabot + lockfile policy in CI | HOS-267 |
| Fuzzing | Form/API input fuzz suite; no crashes/hangs | HOS-348 |
| Backup/restore | Backup security + restore authorization drills; migration rehearsal harness | HOS-291, HOS-349 |
| Validation framework | The framework XSS/CSRF/SQLi and contract suites depend on | WS11 anchor task |
| E2E suite + UAT | Automated scenario suite, then pilot-org UAT program | WS11 cluster, HOS-355 |

## 3. Testing principles going forward

1. **No green-checkmark theater.** A test exists only if it runs automatically and can fail a change; otherwise it is a manual session and must be labelled as such.
2. **Authorization and tenant-isolation tests are gating**, not advisory (roadmap acceptance criteria already say so).
3. **The honesty suite:** automated checks that no fabricated statistics, fake feed health, or un-watermarked simulated data render anywhere (enforcement mechanism for ADR-006; design task, not yet specified).
4. **Every new endpoint ships with contract tests** before it gains a roadmap status change.
5. **Measure before claiming:** performance numbers appear only from actual runs (current measured facts are listed in the comprehensive audit, Section 8).
