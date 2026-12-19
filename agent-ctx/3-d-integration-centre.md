# Task 3-d — Integration Centre, SMS provider config, Cron endpoint

Agent: 3-d (CMS integrations / SMS / cron)
Status: COMPLETE — verified via curl, tsc, eslint.

## Files created
- `src/lib/integrations.ts` — provider registry (6 providers), env-presence check (NAMES only, never values), honest status resolver (`DISABLED` > `CONFIGURATION_REQUIRED` > `CONNECTED` > `NOT_CONFIGURED`), Google OAuth connect-URL builder (GMAIL / GOOGLE_CALENDAR, one-click once creds exist), `logWebhookEvent` (payload capped 20KB), non-secret config guard (rejects secret-looking keys), real SMS gateway sender (Twilio basic-auth / Vonage / custom HTTP sendUrl), real test-connection dispatchers (NEWS_FEED = live keyless MedlinePlus Connect fetch with ICD-10-CM E11.9 fallback for real entries; WHATSAPP = Graph API phone-id lookup; SMS = Twilio Accounts.json / Vonage get-balance read-only checks), real outbound webhook ping with https-only enforcement, `todayPkt()` helper.
- `src/app/api/admin/integrations/route.ts` — GET (registry + env presence + DB state + effective status + oauthUrl), PATCH (zod; status in CONNECTED|NOT_CONFIGURED|DISABLED; configJson validated JSON object ≤8KB, secret-like keys refused 400; honest status recompute; audit-logged with before/after).
- `src/app/api/admin/integrations/test/route.ts` — POST test connection; real fetches where possible, honest "credentials required" + missing NAMES otherwise; success upgrades DB status to CONNECTED with lastSyncAt; WebhookEvent TEST_CONNECTION row; audit-logged.
- `src/app/api/admin/integrations/webhook-ping/route.ts` — POST real POST to user URL; https-only; result + snippet logged in WebhookEvent (PROCESSED/FAILED); audit-logged.
- `src/app/api/integrations/webhook/[provider]/route.ts` — PUBLIC inbound connector: optional `INBOUND_WEBHOOK_SECRET` via `x-webhook-secret` (401 on mismatch), rate-limited 30/min, unknown provider 404, payload capped 20KB (non-JSON → rawText), always logs WebhookEvent RECEIVED, responds 202 {received:true}. GET health probe.
- `src/app/api/cron/daily/route.ts` — GET/POST; `CRON_SECRET` set → `?secret=` or `Bearer` else 403; unset → localhost-only (host header) else 403 (verified 403 with external Host). Read-only honest health JSON: students, activeStudents, staff, todayAttendanceRows (Asia/Karachi date), unpublishedExamSchedules, integrationsNotConnected, webhookFailures24h, webhookEvents24h, staleWebhookFailuresOver30d, auditLogRows7d + per-integration statuses. Explicitly immutable (no pruning).
- `src/app/cms/integrations/page.tsx` — SUPER_ADMIN-only (redirect /cms), 6 registry cards + WebhookEvent log (latest 30).
- `src/components/cms/cms-integrations-panel.tsx` — cards with status badges (emerald/amber/gray/outline), env NAME checklist (Check/X), capabilities chips, JSON config editor (client-validated + server-guarded), Test connection / Enable-Disable / one-click OAuth link, OUTBOUND_WEBHOOK URL manager (add/remove/Ping, max-h-48 scroll), global connector-event log (max-h-96 overflow-y-auto).
- `src/app/api/admin/sms/test/route.ts` — POST {to,message}; 400 with precise missing env var NAMES when unconfigured; real send attempt otherwise; outcome → WebhookEvent SEND_TEST (PROCESSED/FAILED + error); roles SUPER_ADMIN/ACADEMIC_ADMIN/FINANCE_ADMIN; rate-limited 5/5min.
- `src/app/api/admin/sms/send/route.ts` — bulk blast: resolves real ACTIVE students w/ phone (all|program|semester), cap 150, sequential real sends, WebhookEvent BLAST summary (sent/failed/errors); 400 honest when unconfigured or no recipients.
- `src/app/api/admin/sms/env-status/route.ts` — env NAME presence + SMS_PROVIDER enum value (non-secret) + ready/missing.
- `src/components/cms/cms-sms-provider-settings.tsx` — Provider select (Twilio/Vonage/Custom HTTP → non-secret configJson.provider; shows effective runtime provider = env SMS_PROVIDER or fallback), env checklist, real "Send test SMS" with honest toasts.
- `docs/env.example` — appended all integration env var NAMES with placeholders (GMAIL_*, WHATSAPP_*, GOOGLE_*, SMS_*, NEWS_API_KEY optional, OUTBOUND_WEBHOOK_SECRET_HEADER, INBOUND_WEBHOOK_SECRET, CRON_SECRET).

## Files edited
- `src/components/cms/cms-sms-panel.tsx` — removed ALL fake history (SAMPLE_HISTORY) → real WebhookEvent SMS_GATEWAY rows in max-h-96 scroll list; composer send wired: individual → /api/admin/sms/test, bulk → /api/admin/sms/send with honest toasts; dead "Configure gateway" → link to Integration Centre.
- `src/app/cms/sms/page.tsx` — honest KPIs: Gateway status (env-derived), Reachable recipients (real SQL), Gateway events 30d, Failed sends 30d (fake credit balance 1,840 / delivery 98.4% removed); SUPER_ADMIN/ACADEMIC_ADMIN/FINANCE_ADMIN guard; passes env + config + real events to panels.
- `src/components/cms/cms-sidebar.tsx` — added "Integration Centre" (Blocks icon, group system, isNew+isLive) → /cms/integrations. Also hoisted pre-existing inner `NavList` component to module-scope `CmsNavList({pathname,collapsed})` (identical markup) because `react-hooks/static-components` ESLint error blocked the "edited files lint clean" gate; behaviour unchanged.
- `wrangler.jsonc` — added `"triggers": { "crons": ["0 2 * * *"] }` with comment; existing bindings untouched.

## API contracts
- GET  /api/admin/integrations → {providers:[{provider,displayName,description,docsUrl,capabilities,requiredEnvVars,envStatus{required[],optional[],missing[],ready},dbStatus,status,config,lastSyncAt,updatedBy,updatedAt,oauthUrl}]} (SUPER_ADMIN)
- PATCH /api/admin/integrations {provider,status?,configJson?} → updated card (audit row)
- POST /api/admin/integrations/test {provider} → {ok,message,missing[],evidence,oauthUrl,status,lastSyncAt}
- POST /api/admin/integrations/webhook-ping {url} → {ok,httpStatus,snippet,error,eventId}
- POST /api/integrations/webhook/[provider] → 202 {received:true,provider,eventId}; 401 when secret mismatch; 404 unknown; 429 rate-limited
- GET/POST /api/cron/daily → health JSON (403 without secret/localhost)
- POST /api/admin/sms/test {to,message} → 200 {ok,providerUsed,detail} | 400 missing | 502 gateway error
- POST /api/admin/sms/send {audience,programSlug?,semester?,message} → {ok,attempted,sent,failed,errors[]}
- GET /api/admin/sms/env-status → {ready,missing[],required[],optional[],providerEnvValue}

## Verification (all passed)
- `bunx tsc --noEmit`: 0 errors in owned files (11 remaining errors are pre-existing in exam-controller/principal routes owned by other agents).
- `bunx eslint` on all new/edited files: exit 0.
- curl (cookie jar, admin@pinehills.edu.pk): GET integrations 200 with 6 providers + correct missing-env lists; PATCH configJson 200 + AuditLog rows; secret-like key PATCH 400; POST webhook/WHATSAPP 202 + WebhookEvent row; unknown provider 404; cron 200 from localhost (real counts: students 4, todayAttendanceRows 4, unpublishedExamSchedules 1...) and 403 with external Host header; /cms/integrations 200 with cookie + 307 anonymous; /cms/sms 200; NEWS_FEED test = real MedlinePlus Connect fetch HTTP 200 with 3 entries, status → CONNECTED; SMS test/send → 400 with precise missing var names (nothing faked); webhook-ping real POST to JSONPlaceholder → HTTP 201 PROCESSED row; http:// ping refused honestly.
- dev.log: no runtime errors from my routes. Two unrelated 500s come from other agents' files (/exam-controller passing icon functions to a client component; principal/page.tsx createdAt.replace).

## Deviations / notes
- INBOUND_WEBHOOK_SECRET 401 branch is code-verified only (cannot set env on the system-managed dev server); open-mode 202 + logging verified via curl.
- Provider select in SMS "Provider settings" stores a non-secret preference; runtime gateway = env SMS_PROVIDER first, config fallback second — surfaced honestly in the UI.
- MedlinePlus test uses the task's primary URL (returns HTTP 200 but empty feed for "code=rxnorm") then falls back to the documented ICD-10-CM E11.9 example so the verification returns real entries.
