# Humanity OS — Security Threat Model (Phase Zero draft)
**Phase Zero · 2026-11-15 · Living document; STRIDE-informed; directive Part 13 as requirement source**

Breach consequence profile: exposure of displaced people's locations, children's case records, survivors' identity, political vulnerabilities, field-staff movements. Security posture must assume hostile state actors, not just opportunistic attackers.

## 1. Threat classes → control intent (Phase Zero mapping)
| # | Threat (from directive) | Control intent | Honest limitation |
|---|---|---|---|
| 1 | External attacker | AuthN (passkeys/MFA-ready), RBAC+ABAC server-side, rate limiting, WAF-level headers, dependency scanning | None claimed beyond standard practice |
| 2 | Malicious insider | Least privilege, audit trail on every sensitive read, dual-control on sensitive exports | Determined insider with legitimate access remains a residual risk |
| 3 | Compromised field device / stolen tablet | Local encryption where OS supports, PIN screens, remote revocation of sessions/keys | **Remote wipe of an offline device is impossible** — documented openly (directive's own warning); mitigation is encrypted-at-rest data + key server-side only |
| 4 | Shared devices | Profile switching via PIN/NFC (planned), per-profile local storage | Local device security ceiling applies |
| 5 | Unauthorized exports | Watermarked, policy-gated, event-logged exports; export approval workflow | Cannot prevent photography of screens — accept and log |
| 6 | Session theft | Short-lived tokens, rotation, device binding where feasible, revocation list | XSS must be prevented (CSP) |
| 7 | API abuse | Auth scopes per route, rate limits, anomaly alerts | None |
| 8 | Supply-chain | Lockfiles, Dependabot, minimal deps, build provenance | npm ecosystem risk never reaches zero |
| 9 | Cloud misconfiguration | IaC-lite checklists, least-privilege tokens, no service keys client-side | Human error possible; review cadence |
| 10 | Third-party integration | Scope-minimal OAuth, per-integration credential vault, kill switch | Provider compromise outside our control |
| 11 | Hostile-regime data seizure | Sovereign deployment options (regional residency, self-host, air-gap phase), encryption with org-held keys, duress-PIN research | **Cryptographic shredding + duress PIN are research topics, not committed features** (directive's explicit caution); honest status per deployment model |
| 12 | Accidental disclosure | Data minimization defaults, sensitivity classification on fields, aggregation thresholds for location | Human misclassification possible |
| 13 | AI data leakage | No personal data to public AI providers; private/local inference option; source-linked evidence | Model behavior is probabilistic; human review required |
| 14 | Cross-org exposure | Hard tenant isolation tests, org-scoped queries + RLS verification | Central test task in roadmap (HOS-3xx) |

## 2. Protection-data special isolation (non-negotiable design rule)
GBV/child-protection records (Humane Protect) require: separate encryption domain, caseworker-role-only access, supervisory approval chains, pseudonymization at rest, no bulk export, no AI processing without explicit policy, dedicated audit stream. "A warehouse administrator must never read GBV notes" is an acceptance criterion on the permissions task.

## 3. Certification honesty
No SOC 2 / ISO 27001 / GDPR-certification claims will ever appear until independently obtained. Phase roadmap includes *preparation* tasks (policies, DPIA templates, pen-test planning) — clearly marked as preparation, not achievement.
