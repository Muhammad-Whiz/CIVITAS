/**
 * Pine Hills INAHS — Integration Centre (spec §13)
 * -------------------------------------------------
 * Provider registry + honest status resolution + shared integration helpers.
 *
 * RULES (enforced everywhere in this module):
 *  1. NEVER log or persist secret VALUES. Only the NAMES of required env vars
 *     and their presence (boolean) are ever exposed to the UI.
 *  2. NEVER store credentials in the database. IntegrationConfig.configJson
 *     holds non-secret settings only (default recipient, sender label, webhook
 *     URL lists, ...). A defensive filter rejects secret-looking keys.
 *  3. Statuses are HONEST. A provider is only "CONNECTED" when a real
 *     verification (live API call / successful OAuth round-trip) succeeded.
 *     Missing env vars => CONFIGURATION_REQUIRED with the missing NAMES listed.
 */

/* ============================================================
   Provider registry
   ============================================================ */

export const INTEGRATION_PROVIDERS = [
  "GMAIL",
  "WHATSAPP",
  "GOOGLE_CALENDAR",
  "SMS_GATEWAY",
  "NEWS_FEED",
  "OUTBOUND_WEBHOOK",
] as const;

export type IntegrationProvider = (typeof INTEGRATION_PROVIDERS)[number];

export const INTEGRATION_STATUSES = [
  "CONNECTED",
  "NOT_CONFIGURED",
  "CONFIGURATION_REQUIRED",
  "DISABLED",
] as const;

export type IntegrationStatus = (typeof INTEGRATION_STATUSES)[number];

export interface ProviderDefinition {
  provider: IntegrationProvider;
  displayName: string;
  description: string;
  /** Env var NAMES required for this provider to be connectable. Values are never read. */
  requiredEnvVars: string[];
  /** Env var names that are optional (e.g. NEWS_FEED works keyless). */
  optionalEnvVars: string[];
  docsUrl: string;
  capabilities: string[];
  /** Providers that authenticate via Google OAuth show a one-click connect URL once creds exist. */
  oauth?: { scopes: string[] };
}

export const PROVIDER_REGISTRY: Record<IntegrationProvider, ProviderDefinition> = {
  GMAIL: {
    provider: "GMAIL",
    displayName: "Gmail (transactional email)",
    description:
      "Sends admission confirmations, fee receipts and password-reset emails through the institution's Gmail / Google Workspace account via OAuth 2.0.",
    requiredEnvVars: ["GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "GMAIL_REDIRECT_URI"],
    optionalEnvVars: ["GMAIL_SENDER_ADDRESS"],
    docsUrl: "https://developers.google.com/gmail/api/quickstart/js",
    capabilities: ["Transactional email", "Password-reset mail", "Admission / fee notifications", "OAuth 2.0 (offline refresh token)"],
    oauth: {
      scopes: ["https://www.googleapis.com/auth/gmail.send", "https://www.googleapis.com/auth/userinfo.email"],
    },
  },
  WHATSAPP: {
    provider: "WHATSAPP",
    displayName: "WhatsApp Business Cloud API",
    description:
      "Meta WhatsApp Cloud messaging for attendance alerts, fee reminders and announcement broadcasts to parents and students.",
    requiredEnvVars: ["WHATSAPP_TOKEN", "WHATSAPP_PHONE_NUMBER_ID"],
    optionalEnvVars: ["WHATSAPP_VERIFY_TOKEN"],
    docsUrl: "https://developers.facebook.com/docs/whatsapp/cloud-api",
    capabilities: ["Template messages", "Attendance / fee alerts", "Broadcast lists", "Inbound webhook receiver"],
  },
  GOOGLE_CALENDAR: {
    provider: "GOOGLE_CALENDAR",
    displayName: "Google Calendar",
    description:
      "Syncs the academic calendar, exam schedules and campus events to a dedicated institution Google Calendar.",
    requiredEnvVars: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI"],
    optionalEnvVars: ["GOOGLE_CALENDAR_ID"],
    docsUrl: "https://developers.google.com/calendar/api/guides/overview",
    capabilities: ["Academic calendar sync", "Exam schedule events", "Campus event publishing", "OAuth 2.0 (offline refresh token)"],
    oauth: {
      scopes: ["https://www.googleapis.com/auth/calendar.events", "https://www.googleapis.com/auth/calendar.readonly"],
    },
  },
  SMS_GATEWAY: {
    provider: "SMS_GATEWAY",
    displayName: "SMS gateway",
    description:
      "SMS blasts to students and guardians. Supports Twilio, Vonage, or a custom HTTP gateway. Credentials are env-only; the CMS stores just the provider choice and sender label.",
    requiredEnvVars: ["SMS_PROVIDER", "SMS_API_KEY", "SMS_API_SECRET", "SMS_FROM_NUMBER"],
    optionalEnvVars: ["SMS_STATUS_CALLBACK_URL"],
    docsUrl: "https://www.twilio.com/docs/sms",
    capabilities: ["Fee reminders", "Attendance alerts", "Result notifications", "Emergency broadcasts", "Twilio / Vonage / custom HTTP"],
  },
  NEWS_FEED: {
    provider: "NEWS_FEED",
    displayName: "Health news feed (MedlinePlus / PubMed)",
    description:
      "Powers the public website news and nursing-education sections with live MedlinePlus Connect data. Works keyless — NEWS_API_KEY is optional for higher rate limits.",
    requiredEnvVars: [],
    optionalEnvVars: ["NEWS_API_KEY"],
    docsUrl: "https://connect.medlineplus.gov/service",
    capabilities: ["MedlinePlus Connect (keyless)", "PubMed E-utilities", "Auto health tips for nurses", "No credentials required"],
  },
  OUTBOUND_WEBHOOK: {
    provider: "OUTBOUND_WEBHOOK",
    displayName: "Outbound webhooks",
    description:
      "Pushes CMS events (new admission, fee payment, exam published) to user-supplied HTTPS URLs. URLs live in the provider's non-secret config; every delivery attempt is logged in WebhookEvent.",
    requiredEnvVars: [],
    optionalEnvVars: ["OUTBOUND_WEBHOOK_SECRET_HEADER"],
    docsUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods/POST",
    capabilities: ["User-managed endpoint list", "Test ping with logged result", "Event fan-out (future)", "Full delivery audit trail"],
  },
};

export function isIntegrationProvider(value: unknown): value is IntegrationProvider {
  return typeof value === "string" && (INTEGRATION_PROVIDERS as readonly string[]).includes(value);
}

/* ============================================================
   Env presence check (server-side only, NAMES + booleans only)
   ============================================================ */

export interface EnvVarCheck {
  name: string;
  present: boolean;
}

export interface ProviderEnvStatus {
  provider: IntegrationProvider;
  required: EnvVarCheck[];
  optional: EnvVarCheck[];
  /** Env var NAMES that are missing. */
  missing: string[];
  /** True when every required var is present. */
  ready: boolean;
}

/**
 * Reads process.env to determine which required env var NAMES exist.
 * Only presence booleans are returned — VALUES are never exposed.
 * Must only be called from server code (route handlers / server components).
 */
export function resolveEnvStatus(provider: IntegrationProvider): ProviderEnvStatus {
  const def = PROVIDER_REGISTRY[provider];
  const check = (name: string): EnvVarCheck => {
    const v = process.env[name];
    return { name, present: typeof v === "string" && v.trim().length > 0 };
  };
  const required = def.requiredEnvVars.map(check);
  const optional = def.optionalEnvVars.map(check);
  const missing = required.filter((r) => !r.present).map((r) => r.name);
  return { provider, required, optional, missing, ready: missing.length === 0 };
}

/** The SMS_PROVIDER env value is a non-secret enum ("twilio"|"vonage"|"http") — safe to display. */
export function getSmsProviderEnvValue(): string | null {
  const v = process.env.SMS_PROVIDER;
  if (v === "twilio" || v === "vonage" || v === "http") return v;
  return null;
}

/* ============================================================
   Honest effective status
   ============================================================ */

/**
 * Combines the admin-controlled DB status with the env reality:
 *  - DISABLED always wins (admin intentionally turned it off).
 *  - Env incomplete => CONFIGURATION_REQUIRED (missing NAMES surface in the UI).
 *  - Env ready + admin marked connected => CONNECTED.
 *  - Env ready but never verified => NOT_CONFIGURED (do not fake "connected").
 */
export function resolveProviderStatus(dbStatus: string, envReady: boolean): IntegrationStatus {
  if (dbStatus === "DISABLED") return "DISABLED";
  if (!envReady) return "CONFIGURATION_REQUIRED";
  if (dbStatus === "CONNECTED") return "CONNECTED";
  return "NOT_CONFIGURED";
}

/* ============================================================
   OAuth one-click connect URLs (GMAIL / GOOGLE_CALENDAR)
   ============================================================ */

/**
 * Builds the Google OAuth consent URL from env-provided client id + redirect uri.
 * Returns null when the creds are absent (never fabricates a URL).
 * No secret values are embedded — client_id is public by design.
 */
export function getOAuthConnectUrl(provider: IntegrationProvider): string | null {
  const def = PROVIDER_REGISTRY[provider];
  if (!def.oauth) return null;
  const clientId = process.env[provider === "GMAIL" ? "GMAIL_CLIENT_ID" : "GOOGLE_CLIENT_ID"];
  const redirectUri = process.env[provider === "GMAIL" ? "GMAIL_REDIRECT_URI" : "GOOGLE_REDIRECT_URI"];
  if (!clientId || !redirectUri) return null;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: def.oauth.scopes.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

/* ============================================================
   WebhookEvent logging (shared by inbound connector, SMS, pings)
   ============================================================ */

export interface WebhookEventInput {
  provider: string;
  eventType: string;
  payload: unknown;
  status: "RECEIVED" | "PROCESSED" | "FAILED";
  error?: string | null;
}

/** Cap stored payload JSON at ~20KB so oversized connector posts can't bloat D1. */
export function capJson(payload: unknown, maxChars = 20_000): string {
  let json: string;
  try {
    json = JSON.stringify(payload ?? {});
  } catch {
    json = '"[unserializable payload]"';
  }
  if (json.length <= maxChars) return json;
  return JSON.stringify({
    truncated: true,
    originalLength: json.length,
    preview: json.slice(0, maxChars - 160),
  });
}

/**
 * Persist a WebhookEvent row. Never throws — observability must not break
 * the request path. Uses the D1-compatible adapter so it works on Cloudflare
 * and in local dev identically.
 */
export async function logWebhookEvent(input: WebhookEventInput): Promise<string | null> {
  try {
    const { d1Exec, genId } = await import("@/lib/d1");
    const id = genId("wevt-");
    await d1Exec(
      `INSERT INTO WebhookEvent (id, provider, eventType, payloadJson, status, error, createdAt)
       VALUES (?,?,?,?,?,?,?)`,
      id,
      input.provider,
      input.eventType,
      capJson(input.payload),
      input.status,
      input.error ? String(input.error).slice(0, 1000) : null,
      new Date().toISOString()
    );
    return id;
  } catch (e) {
    console.error("[integrations] failed to log WebhookEvent:", e instanceof Error ? e.message : String(e));
    return null;
  }
}

/* ============================================================
   Non-secret config guard
   ============================================================ */

const SECRET_KEY_PATTERN = /(secret|token|password|passwd|apikey|api_key|api-key|credential|auth)/i;

/**
 * Rejects config objects that look like they are smuggling credentials.
 * Keys matching secret-ish patterns are refused with an explanation so the
 * UI can tell the admin to put the value in an environment variable instead.
 */
export function findSecretLikeKeys(config: Record<string, unknown>): string[] {
  return Object.keys(config).filter((k) => SECRET_KEY_PATTERN.test(k));
}

/* ============================================================
   SMS gateway — real send helpers (Twilio / Vonage / custom HTTP)
   ============================================================ */

export type SmsGatewayKind = "twilio" | "vonage" | "http";

export interface SmsSendResult {
  ok: boolean;
  providerUsed: SmsGatewayKind | null;
  /** Non-secret evidence: provider message id, HTTP status, or error text. */
  detail?: string;
  error?: string;
  /** Missing env var NAMES when the send could not even be attempted. */
  missing?: string[];
}

function smsMissingVars(): string[] {
  const names = ["SMS_PROVIDER", "SMS_API_KEY", "SMS_API_SECRET", "SMS_FROM_NUMBER"];
  return names.filter((n) => {
    const v = process.env[n];
    return !v || v.trim().length === 0;
  });
}

/**
 * Attempts a REAL SMS send through the configured gateway.
 * - twilio : POST /2010-04-01/Accounts/{SMS_API_KEY}/Messages.json (basic auth SMS_API_KEY:SMS_API_SECRET)
 * - vonage : POST https://rest.nexmo.com/sms/json (api_key / api_secret form fields)
 * - http   : POST configJson.sendUrl with JSON {to, from, message} (custom gateway contract)
 * Never fabricates success — the caller receives the raw honest outcome.
 */
export async function sendSmsViaGateway(opts: {
  to: string;
  message: string;
  /** Non-secret config from IntegrationConfig.configJson (sender label, custom sendUrl). */
  config?: Record<string, unknown>;
}): Promise<SmsSendResult> {
  const missing = smsMissingVars();
  if (missing.length > 0) {
    return { ok: false, providerUsed: null, missing, error: `Missing required environment variables: ${missing.join(", ")}` };
  }

  const envKind = process.env.SMS_PROVIDER as SmsGatewayKind | undefined;
  const configKind = typeof opts.config?.provider === "string" ? (opts.config.provider as SmsGatewayKind) : undefined;
  const kind: SmsGatewayKind | undefined =
    envKind === "twilio" || envKind === "vonage" || envKind === "http"
      ? envKind
      : configKind === "twilio" || configKind === "vonage" || configKind === "http"
        ? configKind
        : undefined;
  if (!kind) {
    return {
      ok: false,
      providerUsed: null,
      error: 'SMS_PROVIDER is not set to a valid gateway ("twilio" | "vonage" | "http"). Pick a provider in Provider Settings or set the env var.',
    };
  }

  const apiKey = process.env.SMS_API_KEY as string;
  const apiSecret = process.env.SMS_API_SECRET as string;
  const fromNumber = process.env.SMS_FROM_NUMBER as string;
  const timeoutMs = 15_000;

  try {
    if (kind === "twilio") {
      const accountSid = apiKey; // Twilio authenticates with the Account SID as username
      const body = new URLSearchParams({ From: fromNumber, To: opts.to, Body: opts.message });
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
      const json = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
      if (!res.ok) {
        return { ok: false, providerUsed: "twilio", error: `Twilio API ${res.status}: ${json.message ?? "request rejected"}` };
      }
      return { ok: true, providerUsed: "twilio", detail: `Twilio accepted message${json.sid ? ` (sid ${json.sid})` : ""}` };
    }

    if (kind === "vonage") {
      const body = new URLSearchParams({
        api_key: apiKey,
        api_secret: apiSecret,
        from: fromNumber,
        to: opts.to.replace(/^\+/, ""),
        text: opts.message,
      });
      const res = await fetch("https://rest.nexmo.com/sms/json", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        signal: AbortSignal.timeout(timeoutMs),
      });
      const json = (await res.json().catch(() => ({}))) as {
        messages?: Array<{ status?: string; "message-id"?: string; "error-text"?: string }>;
      };
      const first = json.messages?.[0];
      if (!res.ok || !first || first.status !== "0") {
        return {
          ok: false,
          providerUsed: "vonage",
          error: `Vonage ${res.status}: ${first?.["error-text"] ?? "request rejected"}`,
        };
      }
      return { ok: true, providerUsed: "vonage", detail: `Vonage accepted message${first["message-id"] ? ` (id ${first["message-id"]})` : ""}` };
    }

    // Custom HTTP gateway — requires a user-supplied https sendUrl in configJson.
    const sendUrl = typeof opts.config?.sendUrl === "string" ? opts.config.sendUrl : "";
    if (!sendUrl || !/^https:\/\//i.test(sendUrl)) {
      return {
        ok: false,
        providerUsed: "http",
        error: 'Custom HTTP gateway needs a non-secret "sendUrl" (https://…) saved in this provider\'s config, posting {to, from, message}.',
      };
    }
    const res = await fetch(sendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(typeof opts.config?.sendHeaderName === "string" && typeof opts.config?.sendHeaderValue === "string"
          ? { [opts.config.sendHeaderName]: opts.config.sendHeaderValue }
          : {}),
      },
      body: JSON.stringify({ to: opts.to, from: fromNumber, message: opts.message }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      return { ok: false, providerUsed: "http", error: `Gateway responded HTTP ${res.status}` };
    }
    return { ok: true, providerUsed: "http", detail: `Gateway responded HTTP ${res.status}` };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, providerUsed: kind, error: `Gateway request failed: ${msg}` };
  }
}

/* ============================================================
   Real verification ("Test connection") implementations
   ============================================================ */

export interface TestConnectionResult {
  ok: boolean;
  /** Human-readable honest outcome shown in the UI. */
  message: string;
  /** Env var NAMES still missing (empty when ready). */
  missing: string[];
  /** Non-secret evidence (HTTP status, entry counts, message ids). */
  evidence?: Record<string, unknown>;
  /** Google OAuth URL when the provider supports it and creds exist. */
  oauthUrl?: string;
}

/** MedlinePlus Connect — real keyless fetch used as the NEWS_FEED verification. */
const MEDLINEPLUS_PRIMARY =
  "https://connect.medlineplus.gov/service?mainSearchCriteria.v.cs=2.16.840.1.113883.6.1&knowledgeResponseType=application/json&code=rxnorm";
const MEDLINEPLUS_FALLBACK =
  "https://connect.medlineplus.gov/service?mainSearchCriteria.v.cs=2.16.840.1.113883.6.90&mainSearchCriteria.v.c=E11.9&knowledgeResponseType=application/json";

async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = 10_000): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

async function testNewsFeed(): Promise<TestConnectionResult> {
  try {
    let res = await fetchWithTimeout(MEDLINEPLUS_PRIMARY);
    let urlUsed = MEDLINEPLUS_PRIMARY;
    let json = (await res.clone().json().catch(() => null)) as { feed?: { entry?: unknown[] } } | null;
    let entryCount = Array.isArray(json?.feed?.entry) ? json.feed!.entry!.length : 0;
    // The bare "code=rxnorm" demo param returns 200 with an empty feed; the
    // documented ICD-10-CM example (E11.9 — Diabetes Type 2) gives real entries.
    if (!res.ok || entryCount === 0) {
      const fallback = await fetchWithTimeout(MEDLINEPLUS_FALLBACK);
      const fallbackJson = (await fallback.json().catch(() => null)) as { feed?: { entry?: unknown[] } } | null;
      const fallbackCount = Array.isArray(fallbackJson?.feed?.entry) ? fallbackJson!.feed!.entry!.length : 0;
      if (fallback.ok && fallbackCount > 0) {
        res = fallback;
        json = fallbackJson;
        entryCount = fallbackCount;
        urlUsed = MEDLINEPLUS_FALLBACK;
      }
    }
    if (!res.ok) {
      return {
        ok: false,
        message: `MedlinePlus Connect responded HTTP ${res.status}. The service may be down or rate-limiting this deployment.`,
        missing: [],
        evidence: { urlUsed, httpStatus: res.status },
      };
    }
    if (!json || !("feed" in json)) {
      return {
        ok: false,
        message: "MedlinePlus responded but the payload was not the expected Connect feed JSON.",
        missing: [],
        evidence: { urlUsed },
      };
    }
    return {
      ok: true,
      message: `Live MedlinePlus Connect feed reachable (HTTP ${res.status}, ${entryCount} entr${entryCount === 1 ? "y" : "ies"} returned). Works keyless — no credentials needed.`,
      missing: [],
      evidence: { urlUsed, httpStatus: res.status, entryCount },
    };
  } catch (e) {
    return {
      ok: false,
      message: `MedlinePlus Connect unreachable: ${e instanceof Error ? e.message : String(e)}`,
      missing: [],
    };
  }
}

async function testSmsGateway(): Promise<TestConnectionResult> {
  const status = resolveEnvStatus("SMS_GATEWAY");
  if (!status.ready) {
    return {
      ok: false,
      message: "Credentials required. Set the listed environment variables, then test again. Nothing was sent.",
      missing: status.missing,
    };
  }
  const kind = getSmsProviderEnvValue();
  if (!kind) {
    return {
      ok: false,
      message: 'SMS_PROVIDER is set but not one of "twilio" | "vonage" | "http". Fix the env value or pick a provider in SMS Provider Settings.',
      missing: [],
    };
  }
  // Read-only account checks — no message is billed or sent by a "test connection".
  try {
    if (kind === "twilio") {
      const res = await fetchWithTimeout("https://api.twilio.com/2010-04-01/Accounts.json", {
        headers: {
          Authorization: `Basic ${Buffer.from(`${process.env.SMS_API_KEY}:${process.env.SMS_API_SECRET}`).toString("base64")}`,
        },
      });
      if (!res.ok) {
        return { ok: false, message: `Twilio rejected the credentials (HTTP ${res.status}). Check SMS_API_KEY / SMS_API_SECRET.`, missing: [] };
      }
      return { ok: true, message: "Twilio account credentials verified (read-only Accounts lookup).", missing: [], evidence: { provider: "twilio", httpStatus: res.status } };
    }
    if (kind === "vonage") {
      const q = new URLSearchParams({ api_key: process.env.SMS_API_KEY as string, api_secret: process.env.SMS_API_SECRET as string });
      const res = await fetchWithTimeout(`https://rest.nexmo.com/account/get-balance?${q.toString()}`);
      const json = (await res.json().catch(() => ({}))) as { value?: number; "error-code"?: string; "error-code-label"?: string };
      if (!res.ok || json["error-code"] !== undefined) {
        return { ok: false, message: `Vonage rejected the credentials: ${json["error-code-label"] ?? `HTTP ${res.status}`}.`, missing: [] };
      }
      return { ok: true, message: `Vonage credentials verified (account balance available).`, missing: [], evidence: { provider: "vonage", httpStatus: res.status } };
    }
    return {
      ok: false,
      message: 'Custom HTTP gateways have no generic health check. Save a "sendUrl" in the config below and use "Send test SMS" to verify end-to-end.',
      missing: [],
    };
  } catch (e) {
    return { ok: false, message: `Gateway unreachable: ${e instanceof Error ? e.message : String(e)}`, missing: [] };
  }
}

async function testWhatsApp(): Promise<TestConnectionResult> {
  const status = resolveEnvStatus("WHATSAPP");
  if (!status.ready) {
    return { ok: false, message: "Credentials required. Set WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID, then test again.", missing: status.missing };
  }
  // Real read-only Graph API lookup of the configured phone number id.
  try {
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID as string;
    const res = await fetchWithTimeout(
      `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneId)}?access_token=${encodeURIComponent(process.env.WHATSAPP_TOKEN as string)}`
    );
    const json = (await res.json().catch(() => ({}))) as { id?: string; display_phone_number?: string; error?: { message?: string } };
    if (!res.ok || json.error) {
      return {
        ok: false,
        message: `WhatsApp Cloud API rejected the token (HTTP ${res.status}${json.error?.message ? `: ${json.error.message}` : ""}).`,
        missing: [],
      };
    }
    return {
      ok: true,
      message: `WhatsApp Cloud API verified — phone number id is live${json.display_phone_number ? ` (${json.display_phone_number})` : ""}.`,
      missing: [],
      evidence: { httpStatus: res.status, phoneNumberIdPresent: !!json.id },
    };
  } catch (e) {
    return { ok: false, message: `Graph API unreachable: ${e instanceof Error ? e.message : String(e)}`, missing: [] };
  }
}

function testOAuthProvider(provider: "GMAIL" | "GOOGLE_CALENDAR"): TestConnectionResult {
  const status = resolveEnvStatus(provider);
  if (!status.ready) {
    return {
      ok: false,
      message: "Credentials required. Set the listed environment variables in the deployment environment, then test again.",
      missing: status.missing,
    };
  }
  const oauthUrl = getOAuthConnectUrl(provider);
  if (!oauthUrl) {
    return { ok: false, message: "Client id / redirect uri could not be read. Check the env values.", missing: status.missing };
  }
  return {
    ok: false,
    message:
      "Client id and redirect uri detected, but Google access still needs the one-click OAuth consent grant (an access token cannot be verified without it). Click Connect to authorise.",
    missing: [],
    oauthUrl,
    evidence: { oauthReady: true },
  };
}

function testOutboundWebhook(): TestConnectionResult {
  return {
    ok: false,
    message:
      "Nothing to probe by default: add one or more HTTPS endpoint URLs below and use “Send test ping”. Every ping is a real POST and its outcome is logged in WebhookEvent.",
    missing: [],
  };
}

/**
 * Safe dry check dispatcher. NEWS_FEED performs a real keyless fetch;
 * every other provider reports honest credential / OAuth state without
 * pretending a connection exists.
 */
export async function testConnection(provider: IntegrationProvider): Promise<TestConnectionResult> {
  switch (provider) {
    case "NEWS_FEED":
      return testNewsFeed();
    case "SMS_GATEWAY":
      return testSmsGateway();
    case "WHATSAPP":
      return testWhatsApp();
    case "GMAIL":
      return testOAuthProvider("GMAIL");
    case "GOOGLE_CALENDAR":
      return testOAuthProvider("GOOGLE_CALENDAR");
    case "OUTBOUND_WEBHOOK":
      return testOutboundWebhook();
  }
}

/**
 * Real outbound webhook ping — POSTs a JSON test event to the given URL and
 * logs the outcome in WebhookEvent. Returns the honest result.
 */
export async function pingOutboundWebhook(url: string): Promise<{
  ok: boolean;
  httpStatus?: number;
  snippet?: string;
  error?: string;
  eventId: string | null;
}> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, error: "Invalid URL.", eventId: null };
  }
  if (parsed.protocol !== "https:") {
    // Webhooks must be HTTPS to protect payloads in transit.
    const eventId = await logWebhookEvent({
      provider: "OUTBOUND_WEBHOOK",
      eventType: "TEST_PING",
      payload: { url, status: "REJECTED_NOT_HTTPS" },
      status: "FAILED",
      error: "Only https:// endpoints are accepted.",
    });
    return { ok: false, error: "Only https:// endpoints are accepted.", eventId };
  }
  const body = {
    event: "test-ping",
    source: "pinehills-cms",
    sentAt: new Date().toISOString(),
  };
  try {
    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-PineHills-Event": "test-ping",
        ...(process.env.OUTBOUND_WEBHOOK_SECRET_HEADER
          ? { "X-Webhook-Secret": process.env.OUTBOUND_WEBHOOK_SECRET_HEADER }
          : {}),
      },
      body: JSON.stringify(body),
    });
    const text = await res.text().catch(() => "");
    const ok = res.ok;
    const eventId = await logWebhookEvent({
      provider: "OUTBOUND_WEBHOOK",
      eventType: "TEST_PING",
      payload: { url, httpStatus: res.status, ok, snippet: text.slice(0, 500) },
      status: ok ? "PROCESSED" : "FAILED",
      error: ok ? null : `Endpoint responded HTTP ${res.status}`,
    });
    return { ok, httpStatus: res.status, snippet: text.slice(0, 300), eventId };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    const eventId = await logWebhookEvent({
      provider: "OUTBOUND_WEBHOOK",
      eventType: "TEST_PING",
      payload: { url },
      status: "FAILED",
      error,
    });
    return { ok: false, error, eventId };
  }
}

/** Today's date as "YYYY-MM-DD" in Asia/Karachi (used by the cron health check). */
export function todayPkt(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
