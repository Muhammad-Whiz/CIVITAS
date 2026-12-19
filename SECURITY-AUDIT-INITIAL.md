# MUHAMMADWHIZ · SECURITY AUDIT (INITIAL)

Stage 00 deliverable. Scope: static review of the current repository plus passive response-header inspection of our own localhost and production endpoints. No intrusive testing was performed against any system, ours or third-party.

## Honest scope statement

This is an initial static security review only. It is not a penetration test, and it does not verify every OWASP ASVS 5.0 control. A personal portfolio with no authentication, no forms and no API surface has a small attack surface today; that surface grows in Stage 02 (contact form) and Stage 05 (hardening), where the controls below become mandatory and re-verified.

No website can honestly be guaranteed unhackable. The target for this project is: properly hardened, headered, validated, dependency-audited, monitored and maintainable, with a documented process. That is what Stage 05 will evidence.

## Baseline posture (verified today)

| Control | Status | Evidence |
|---|---|---|
| HTTPS + HSTS | Good | strict-transport-security: max-age=63072000; includeSubDomains; preload on production |
| Clickjacking | Good | X-Frame-Options: DENY on production |
| MIME protection | Good | X-Content-Type-Options: nosniff on production |
| Referrer policy | Good | strict-origin-when-cross-origin |
| Permissions policy | Good | camera=(self), microphone=(), geolocation=() |
| Server fingerprint | Good in prod | x-powered-by absent from Vercel response; present in dev, fix planned (poweredByHeader:false) |
| Secrets handling | Good | .env git-ignored; no secret values read or printed in this audit; no secrets hardcoded in scanned whiz components |
| Injection | Good by construction | No raw SQL anywhere; no API routes exist; data is static TS records |
| XSS | Good today | React escaping everywhere; the two dangerouslySetInnerHTML uses render static developer-authored SVG path constants (mw-paths), never user input; JSON-LD block is a static string |
| External links | Good | Both target="_blank" anchors carry rel="noopener noreferrer" |
| Authentication/authorization | N/A | No privileged accounts, no admin panel, by design (brief forbids one) |
| CSRF | N/A today | No state-changing endpoints exist; will be required for the contact form |
| Rate limiting | N/A today | No endpoints to protect; required before contact form ships |
| File uploads | N/A | None exist; none planned |
| Redirects | N/A | No redirect parameters accepted anywhere |
| Cookies | N/A | Site sets no cookies; no consent banner required for current data practices |

## Findings (initial)

| # | Severity | Finding | Consequence | Remediation stage |
|---|---|---|---|---|
| S-01 | High | No Content-Security-Policy header | No depth defense against XSS; script injection would not be blocked by browser policy | Stage 05: design a restrictive CSP from actual asset usage (self scripts/styles, Vercel/Next inline runtime handled with nonces or hashes; no unsafe-eval; frame-ancestors none); deploy report-only first, then enforce |
| S-02 | High | No error boundaries (error.tsx, global-error.tsx) | A render failure could expose framework default diagnostics and break brand trust | Stage 02: branded recoverable and critical fallbacks; never surface stack traces |
| S-03 | Medium | No sitemap.xml and no per-route canonical URLs | SEO integrity; draft/private content exclusion cannot be proven | Stage 02: sitemap.ts generated from published data only; canonical factory in config/metadata.ts |
| S-04 | Medium | Unused heavy dependencies (prisma, next-auth, z-ai-web-dev-sdk, embedded-postgres, etc.) | Supply-chain surface and build weight without functional need | Stage 05: dependency diet plus audit triage; remove what the portfolio does not use |
| S-05 | Medium | External project URLs are data-supplied and rendered as links | A compromised record could point somewhere hostile | Stage 04: scheme allowlist (https only), URL validation at the data layer, external destination labelling |
| S-06 | Low | access-control-allow-origin: * observed on production HTML response | Informational for a public static document; becomes unacceptable the moment any credentialed endpoint exists | Stage 05: identify source, restrict if ours |
| S-07 | Low | Registry/media path contract mismatch (.jpg stored, .webp served via string replace) | Not directly a vuln; fragile pipeline could 404 media if renamed | Stage 04: normalize registry to real filenames |
| S-08 | Low | poweredByHeader not disabled | Fingerprinting noise in dev | Stage 05: poweredByHeader:false in next.config |

## OWASP Top 10:2025 relevance snapshot

- A01 Broken access control: not applicable today (no privileged functions). Re-evaluated whenever auth exists.
- A02 Security misconfiguration: headers strong except CSP (S-01); error pages (S-02).
- A03 Software supply chain failures: dependency diet and audit triage (S-04) in Stage 05; bun.lock pinned.
- A04 Cryptographic failures: no crypto in use; no cookies; HTTPS enforced.
- A05 Injection: static data + React escaping; JSON-LD static (verified).
- A06 Authentication failures: no auth present; if ever added, design separately per brief (no public admin panel).
- A07 Insecure design: multi-page plan introduces validated contact form with server-side schema validation, rate limiting, honeypot, size limits, minimal retention (Stage 02 build, Stage 05 verify).
- A08 Data integrity: no user content, no webhooks, no auto-update pipelines.
- A09 Logging and monitoring failures: Vercel platform logs exist; document minimal security-event approach in Stage 05.
- A10 SSRF: no server-side URL fetching exists; future fetches (if any) get allowlists.

## Commitments for later stages

1. Contact form (Stage 02): server-side zod validation, request size limits, rate limiting, honeypot, no provider credentials in repo, defined retention.
2. Headers (Stage 05): CSP report-only, then enforce; document any exception in writing.
3. Dependencies (Stage 05): run available audit tooling, triage every serious finding, never blanket-ignore.
4. Claims discipline: we will only ever state what was actually tested. No unhackability claims, no pentest claims.
