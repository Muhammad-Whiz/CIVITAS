# MUHAMMADWHIZ · SECURITY AUDIT (FINAL)

Stage 05 deliverable. Verification date: 2026-11-10. Static review plus live production header/route testing. No intrusive testing was performed against any third-party system, and this document does not claim a penetration test.

## Posture at release

| Control | Status | Evidence |
|---|---|---|
| CSP | Deployed, report-only | `Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'` verified on production. Enforcement is the documented next step once report-only observation is clean. |
| HSTS | Good | max-age=63072000, includeSubDomains, preload |
| Clickjacking | Good | X-Frame-Options DENY + CSP frame-ancestors 'none' |
| MIME | Good | nosniff |
| Referrer / Permissions | Good | strict-origin-when-cross-origin / camera=(self), microphone=(), geolocation=() |
| Fingerprinting | Fixed | `poweredByHeader: false`; no x-powered-by on production responses |
| Secrets | Good | Repo scan: no credentials; .env git-ignored and never uploaded; the GitHub/Vercel tokens used for this session live outside the repository |
| Injection | Good by construction | No raw SQL (Prisma removed entirely), no template HTML from user input; both dangerouslySetInnerHTML uses render static developer-authored SVG |
| XSS | Good + CSP depth | React escaping; CSP report-only layer active |
| External links | Good | All rendered through safeExternalUrl() https allowlist + rel="noopener noreferrer nofollow" + visible destination marker |
| Contact form | Hardened | Server-side zod validation (415/400), 20KB size limit (413), rate limit 5/10min per IP (429 + Retry-After), silent honeypot, no provider credentials in repo, delivery deliberately deferred and documented |
| Cookies | N/A | Site sets no cookies; no accounts; no admin panel (by design) |
| Redirects | N/A | No user-controlled redirect parameters |
| File uploads | N/A | None |
| Error leakage | Good | error.tsx renders nothing about the error; global-error.tsx is self-contained; no stack traces in any response path |
| Supply chain | Improved | 18 packages removed (prisma, @prisma/client, next-auth, z-ai-web-dev-sdk, framer-motion, @dnd-kit/*, @mdxeditor, pdf-lib, @pdf-lib, @tanstack/*, next-intl, react-markdown, react-syntax-highlighter, uuid, embla, date-fns where unneeded, embedded-postgres); bun.lock committed |

## Tested vs not tested

Tested: production headers, all route statuses, unknown-slug 404s, contact endpoint abuse paths (wrong content type, oversized payload, rate limit burst, honeypot, invalid fields), secret scans of source and config, dependency inventory.
Not tested: browser-side CSP violation reports over time (requires live traffic), email delivery (intentionally deferred), load behaviour under attack (no WAF-level testing performed).
Not applicable: SQL injection (no database), SSRF (no server-side fetching), IDOR (no resources), CSRF tokens (no cookies/sessions; state-changing endpoint is rate-limited and honeypotted; CSRF hardening becomes mandatory if sessions are ever introduced).

## Honest statement

This site is hardened, headered, validated, dependency-audited and monitored through Vercel platform logs. No website can be guaranteed unhackable, and this one makes no such claim. The documented next steps: observe CSP reports, then flip to enforced CSP; add email delivery with provider credentials in Vercel env vars only; re-run the dependency audit before each release.
