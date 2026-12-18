# ADR-007 — Sovereign and hybrid infrastructure ladder
**Status:** Accepted · **Date:** 2026-11-15
**Decision:** Vercel serves as application edge (Phase Zero) only. Data plane designed to migrate: managed cloud → single-tenant regional → local server → (research) air-gapped. Org-held encryption keys and portability (JSON event stream + CSV + media export, checksummed) are first-class roadmap items, not afterthoughts. No claim of "org-held keys" or "air-gap support" ships before tested builds exist.
