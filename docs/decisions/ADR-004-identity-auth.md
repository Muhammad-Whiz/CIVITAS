# ADR-004 — Identity, authentication, authorization
**Status:** Accepted · **Date:** 2026-11-15
**Decision:** Staff: passkeys/WebAuthn-first with Argon2id password fallback, MFA-ready architecture, short-lived tokens + server-side revocation. Authorization: org-scoped RBAC + ABAC enforced server-side on every path; protection-case records in a stricter isolation domain with caseworker-only roles. Beneficiary "identity" is consent-governed records + portable credentials, NOT identity proofing; biometrics optional, legally justified, consent-first.
