# ADR-001 — Primary technology stack
**Status:** Accepted · **Date:** 2026-11-15
**Context:** Solo-founder delivery, humanitarian field constraints, existing production experience with Next.js/TypeScript/Tailwind.
**Decision:** Next.js 16 (App Router, static-first for public pages), TypeScript strict, Tailwind CSS 4 token system, Postgres system of record, S3-compatible object storage, server-route APIs (no microservice split at MVP scale).
**Consequences:** Fastest honest iteration; single language; trade-off: application-layer discipline required for tenant isolation since we are not adopting heavyweight service boundaries yet.
