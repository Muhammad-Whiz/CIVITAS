# S02-C — Routes & System Pages (Work Record)

Agent: S02-C · Stage 02 · MuhammadWhiz portfolio rebuild
Scope: routes and system pages listed below. No files outside these outputs were modified.

## Files created / modified

1. `src/app/ventures/page.tsx` — ventures index. Server component. pageMeta, SiteHeader/SiteFooter, min-h-screen flex flex-col. PageIntro "V·01"; honest four-state legend (StatusToken for live/development/experimental, mono label for planned); `ventureStates()` groups in order active → experimental → in-development → planned with empty groups skipped; active cards are the largest composition (index, display-slide name, state token, tagline lede, description, started year mono, case-study link via `routes.caseStudy(projectSlug)`, ExternalLink gated by `safeExternalUrl`); planned group rendered quieter (bordered, muted, no links); closing principle with link to /contact. Editorial numbering V·02… continues across sections and cards.
2. `src/app/ventures/[slug]/page.tsx` — venture detail. `generateStaticParams` over all ventures, `dynamicParams = false`, `notFound()` when missing. generateMetadata via pageMeta (name / tagline / canonical path). Hero: breadcrumbs, display-section name, honest state token, started year, tagline; description; "Read the full case study" → `/work/[projectSlug]` when present; live site ExternalLink when safe; explicit honest copy when neither exists.
3. `src/app/thinking/page.tsx` — thinking index. publishedArticles() only. Honest designed empty state (DRAFTING label, "The first pieces are being drafted.", no fake entries, no promised dates). List branch fully implemented (title, summary, date, readingTime, link to /thinking/[slug]) and activates automatically when entries publish.
4. `src/app/thinking/[slug]/page.tsx` — article reader. `generateStaticParams` over publishedArticles() ONLY, `dynamicParams = false`, findArticle() publication guard + notFound(). Drafts are structurally impossible (verified: all three drafts 404). max-w-prose reader, display-section title, mono date + reading time, body-copy paragraphs, colophon, breadcrumbs.
5. `src/app/contact/page.tsx` — contact page (server). PageIntro "C·01" kicker "Correspondence"; two-column: left = PROJECT / COLLABORATION / EMPLOYMENT / OTHER one-liners (mono labels), direct mailto, Karachi location, honest response expectation; right = ContactForm island.
6. `src/app/contact/contact-form.tsx` — "use client" island. name/email/subject/message mirroring contactSchema minimums (server remains authority); honeypot `company_website` as a real input inside an `aria-hidden tabIndex={-1}` sr-only wrapper (sr-only on its label); pending "Sending..." + disabled + aria-busy; success confirmation ("Received. It lands in a real inbox.") with reset option; failure state with server message or the generic line; aria-live="polite" status region; 400 responses focus the reported invalid field via refs; no sensitive data displayed or logged.
7. `src/app/api/contact/route.ts` — POST only (other methods 405), `runtime = "nodejs"`. Guards in order: content-type (415) → 20,000-char size guard (413) → per-IP rate limit 5/10min via `rateLimit(`contact:${ip}`)` with `pruneBuckets()` (429 + Retry-After) → JSON parse (400) → honeypot (silent 200, see deviations) → `contactSchema.safeParse` (400 `{error:"Validation failed", field}`) → accept 200 `{ok:true}`. Console: one line, "contact: submission accepted", nothing else. Delivery deliberately deferred: documented in-file as a Stage 05 decision (no provider credentials exist).
8. `src/app/sitemap.ts` — MetadataRoute.Sitemap from site.url: staticRoutes + 30 publishedProjects case studies + 7 ventures + publishedArticles. lastModified: now for static, project/venture year, article record date. Drafts cannot leak (published-only helpers).
9. `src/app/robots.ts` — allow all + sitemap: site.url/sitemap.xml.
10. `src/app/error.tsx` — "use client" recoverable boundary. Branded, Monogram, "ERROR — RECOVERABLE", "This chapter stumbled.", TRY AGAIN (reset) + RETURN TO THE RIVER. Error object never rendered; no auto-reload.
11. `src/app/global-error.tsx` — "use client" critical fallback. Own `<html lang="en">`, minimal inline styles (#171614 / #F3EFE6 / system-ui), text-only "M W", "CRITICAL FAILURE", RELOAD via location.reload(). Zero component imports (works when everything else fails).
12. `src/app/not-found.tsx` — UPGRADED existing 404 (re-tokened, soul kept): Monogram above, label "ERROR CCCIV — FILE NOT FOUND", display-section "This page was never set." with serif-italic accent, body-copy line, primary btn-pill RETURN TO THE RIVER + quieter btn-pill OR BROWSE THE ARCHIVE → /work. Server component, standalone, no footer.

## Verification (all against localhost:3000 dev server)

| Request | Expected | Result |
|---|---|---|
| GET /ventures | 200 | 200 ✅ (1 h1, legend, 6 active cards, planned quieter, case-study + live links, 6 nofollow externals) |
| GET /ventures/white-bull-markets | 200 | 200 ✅ |
| GET /ventures/nope | 404 | 404 ✅ |
| GET /thinking | 200 | 200 ✅ (DRAFTING empty state, "0 published", no draft slugs anywhere) |
| GET /thinking/why-status-honesty-wins | 404 (draft) | 404 ✅ |
| GET /thinking/the-river-is-a-database | 404 (draft) | 404 ✅ |
| GET /contact | 200 | 200 ✅ (honeypot input in HTML, aria-live, 4 subjects, mailto, location) |
| POST /api/contact valid ×5 (IP A) | {"ok":true} | 5×200 ✅ |
| POST ×6,7 same IP | 429 at some point | 429 + `retry-after: 588` ✅ |
| POST company_website:"http://spam" | silent ok | 200 {"ok":true} ✅ |
| POST email:"not-an-email" | 400 | 400 {"error":"Validation failed","field":"email"} ✅ |
| POST short name/message | 400 + field | 400 {"field":"message"} ✅ |
| POST Content-Type: text/plain | 415 | 415 ✅ |
| POST 21 KB payload | 413 | 413 ✅ |
| GET /api/contact | 405 | 405 ✅ |
| GET /sitemap.xml | 200 | 200 ✅ — 46 URLs: 9 static + 30 /work + 7 /ventures + 0 thinking; zero draft slugs |
| GET /robots.txt | 200 | 200 ✅ — allow all + Sitemap line |

Lint: `bun run lint` → 1 error, in `src/app/work/work-archive.tsx:52` (react-hooks/set-state-in-effect) — NOT from S02-C files; that path belongs to another agent. Zero errors from all 12 of my files.

## Deviations (deliberate, documented)

1. **Removed `public/robots.txt`** (static scaffold file). Next.js hard-fails `/robots.txt` with 500 "conflicting public file and page file" while `app/robots.ts` exists. The static file's rules (allow all) are preserved and superseded by robots.ts which adds the Sitemap directive. Staged as a git deletion; revertible if the orchestrator prefers the static file over the generated route.
2. **Honeypot check runs BEFORE `safeParse`** (spec listed validation as step e, honeypot as f). Rationale: `contactSchema` rejects non-empty `company_website` (max(0)), so validating first would return 400 and reveal the trap; the mandated curl expectation (honeypot POST → `{"ok":true}` silent) is only satisfiable with the honeypot check first. Order: parse → honeypot → schema.
3. **SiteHeader**: file did not exist when I started (owned by the layout agent); it appeared mid-task and my pages consume it as-is (`@/components/layout/site-header`). Header is `fixed` h-16; my pages clear it via `pt-[var(--spacing-section)]` (min 5rem).
4. Case-study/live links on the ventures index render only when the record has them; `safeExternalUrl` gates every external href (https-only).

## Notes for other agents

- Rate limiter is in-memory per process (`contact:${ip}`), so 429 behaviour in prod is per-instance; SECURITY-AUDIT-FINAL.md already documents this.
- `/thinking` shows the designed empty state until an article flips to `visibility: "published"`; no page changes needed, sitemap picks it up automatically.
- The contact endpoint accepts but does not deliver; Stage 05 owns storage/delivery. Keep console output at one line.
- If you touch `src/lib/validation/contact.ts`, note the client mirrors min lengths only (2/20); server stays the authority.
