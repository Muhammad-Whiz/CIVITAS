# Humanity OS — Security Architecture

**Updated 2026-11-16.** Two strictly separated sections. Section 1 lists protections that exist in the current build, each traceable to code. Section 2 lists planned controls from the directive's Part 13 security program (tracked as roadmap workstream 9, HOS-266–HOS-305) and the ADRs. **Nothing in Section 2 is implemented.**

The breach-consequence framing comes from `docs/research/SECURITY-THREAT-MODEL.md`: exposure of displaced people's locations, children's case records, survivors' identity, political vulnerabilities, field-staff movements — a posture that must assume hostile state actors.

**The one-line honest summary: the current build has input hygiene and data isolation, but no authentication, no authorization, and no security test program. HTTPS is transport confidentiality, not security.**

---

## Section 1 — Implemented protections today (verified in code, 2026-11-16)

| # | Protection | Where | Details |
|---|---|---|---|
| 1 | Schema validation on every write | `humaneos-site/src/app/api/contact/route.ts`, `access/route.ts`, `demo/route.ts` | zod schemas: field presence, trim, min/max lengths, email format, enum whitelists (`subject`, `role`), integer ranges (`step` 1–13), regex whitelists (`kind`, session ids) |
| 2 | Content-type gate | same three POST routes | Non-JSON `Content-Type` → `415` before body processing |
| 3 | Hard payload caps | contact/access: 20 KB; demo: 64 KB | Byte-accurate via `TextEncoder`; over-cap → `413` |
| 4 | JSON parse guard | same routes | Malformed JSON → `400`; no exception leakage |
| 5 | Honeypot spam trap | contact + access | `organization_website` non-empty ⇒ silent `200 {ok:true, stored:true}` **before validation or storage** — nothing is written by bots |
| 6 | No-leak failure contract | contact + access | Storage failure returns `200 {ok:true, stored:false}`; internals never surface in responses |
| 7 | No secrets in client | both projects | DB credentials only via server-side env vars (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`); no key/credential is shipped to the browser; feed access is keyless by design |
| 8 | Minimal PII footprint | shared DB | The only personal data stored is contact/signup rows (name, email, org, role, interest, message). No profiles, no tracking identities, no analytics PII |
| 9 | Demo isolation | `demo_events` table + `/api/demo` | Every row `simulated = 1`, sessions `sim_…` regex-enforced; no production surface reads the table; fictional content watermarked SIM (ADR-006) |
| 10 | Append-only integrity chain | `appendDemoEvent()` / `verifyDemoChain()` | SHA-256 hash-chained events; server re-walks and verifies on demand (`GET ?verify=1`) |
| 11 | No fabricated auth signals | site-wide | No fake login buttons, no simulated accounts, no pretend dashboards — honesty as a security-adjacent control (ADR-006) |
| 12 | Upstream fetch hygiene | `feeds.ts` | 12 s `AbortSignal.timeout`, `cache: "no-store"`, non-2xx rejected; provider records rendered unmodified with source links |
| 13 | `poweredByHeader: false` | `humaneos-site/next.config.ts` | Removes the `X-Powered-By` header |

**Explicitly NOT implemented (verified absence, 2026-11-16):**

- No authentication or session system of any kind (no login, no tokens, no cookies-as-identity).
- No authorization layer (no RBAC/ABAC; every endpoint is public by design).
- No CSP, HSTS, or frame/referrer security headers (no middleware; `next.config.ts` sets only `reactStrictMode`, `devIndicators`, `poweredByHeader`).
- No rate limiting on any endpoint (a `src/lib/security/rate-limit.ts` exists in the portfolio project but is not wired into the humaneos-site API routes).
- No dependency scanning, no security CI, no pen test, no fuzzing.
- No encryption beyond provider transport + provider-at-rest defaults (no org-held keys, by design).
- No CSRF tokens (mitigated in practice by JSON-only content-type enforcement and the absence of cookie-auth, but not a designed CSRF defense).
- No audit trail on the production intake endpoints (only the sandbox ledger is hash-chained).

**Why this is acceptable today, and only today:** the system stores nothing beyond voluntary contact rows and clearly-simulated sandbox events; there are no accounts to breach and no operational data to expose. This posture is **not** acceptable for the platform phases, which is why the controls below exist as gating roadmap tasks.

---

## Section 2 — Planned controls (designed, not built)

Requirement sources: directive Part 13; `docs/research/SECURITY-THREAT-MODEL.md` (14 threat classes → control intents with honest limitations); ADR-004 (identity); ADR-006 (no-fabrication); roadmap workstream 9 (HOS-266–HOS-305, 40 security tasks, all Not started).

### 2.1 Identity and authentication (ADR-004; HOS-081–HOS-115 cluster)

- Passkeys/WebAuthn-first for staff, **Argon2id** password fallback; **MFA-ready** architecture with an enforcement policy for admin roles (HOS-277).
- Short-lived tokens, rotation, device binding where feasible, **server-side session revocation** with a revocation list (HOS-278).
- Shared-device profile switching via PIN/NFC — planned, with an honest ceiling on local device security.
- **Duress PIN: research topic only** (HOS-279). The directive itself cautions here; no fake panic-wipe will be claimed, and cryptographic shredding is likewise research (HOS-276) — neither is a committed feature.
- Beneficiary "identity" is consent-governed records + portable credentials, **not** identity proofing; biometrics optional, legally justified, consent-first.

### 2.2 Authorization and tenancy

- Org-scoped **RBAC + ABAC** enforced server-side on every path (HOS-036 design task, Not started; HOS-270/271 hardening + negative-permission battery).
- Protection-case records (GBV/child protection) in a stricter **isolation domain**: separate encryption domain, caseworker-only roles, supervisory approval chains, pseudonymization at rest, no bulk export, dedicated audit stream (HOS-272). Acceptance criterion, verbatim from the threat model: *"a warehouse administrator must never read GBV notes"* — enforced by construction and proven by negative tests.
- Tenant-isolation test suite is a central, mandatory workstream 9/11 task (cross-org exposure = threat class 14).

### 2.3 The Part 13 control program (workstream 9, selected anchors)

The 24-control security program of the directive is decomposed across HOS-266–HOS-305. Representative anchors (each Not started):

| Area | Task(s) |
|---|---|
| Security headers/CSP baseline | HOS-266 |
| Dependency scanning in CI | HOS-267 |
| Secrets management audit (env-only, history scan) | HOS-268 |
| Living STRIDE threat model | HOS-269 |
| Tenant-isolation hardening + red-team checklist | HOS-270 |
| RBAC/ABAC penetration checklist | HOS-271 |
| XSS/CSRF/SQLi prevention verification | HOS-284 |
| Rate limiting + anti-abuse hardening | HOS-283 |
| File-upload security (sniffing, EXIF strip, scan) | HOS-285 |
| Export watermarking + approval gates | HOS-281 |
| Bulk-read anomaly alerts | HOS-282 |
| Encryption at rest attestation; org-held-key research | HOS-275/276 |
| DPIA process; breach-notification workflow; IR plan | HOS-288/289/290 |
| Backup security; retention; erasure; portability; offboarding | HOS-291–295 |
| Vulnerability disclosure policy (security.txt) | HOS-300 |
| AI data-leakage prevention | HOS-301 |
| Certification prep without claims (SOC 2 / ISO 27001) | HOS-304 |

### 2.4 Honest limitations carried forward (from the threat model — these do not disappear with implementation)

- A determined insider with legitimate access remains a residual risk; mitigation is least privilege + audited sensitive reads + dual control on exports.
- **Remote wipe of a truly offline device is impossible** — documented openly; mitigation is encrypted-at-rest data with keys held server-side.
- Photography of screens cannot be prevented — accepted and logged.
- npm ecosystem supply-chain risk never reaches zero.
- Provider compromise of third-party integrations is outside our control; kill-switch design planned.
- Model behavior is probabilistic: AI assistance, if shipped, is human-gated with no personal data to public providers (HOS-301).

### 2.5 Certification honesty

No SOC 2, ISO 27001 or GDPR-certification claim appears anywhere today, and none will appear before independent achievement (ADR-006; HOS-304 covers *preparation* tasks only, explicitly labelled as preparation).
