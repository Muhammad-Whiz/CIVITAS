"use client";

/**
 * Pine Hills CMS — Integration Centre panel (spec §13).
 * One card per provider: honest status badge, env-var NAME checklist,
 * capabilities, non-secret JSON config editor, and per-provider actions
 * (test connection, enable/disable, one-click OAuth, webhook URL manager).
 *
 * Honest-state rules rendered here:
 *  - A provider is CONNECTED only when the server verified it for real.
 *  - Missing env vars are listed by NAME (values never leave the server).
 *  - Nothing in the UI pretends connectivity.
 */
import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import {
  Blocks,
  CalendarDays,
  Check,
  ExternalLink,
  Globe,
  Link2,
  Mail,
  MessageCircle,
  Newspaper,
  RefreshCw,
  Save,
  Smartphone,
  Trash2,
  Webhook,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { timeAgo } from "@/components/cms/cms-ui-bits";
import { cn } from "@/lib/utils";

export type IntegrationStatusBadge = "CONNECTED" | "NOT_CONFIGURED" | "CONFIGURATION_REQUIRED" | "DISABLED";

export interface EnvVarCheckView {
  name: string;
  present: boolean;
}

export interface ProviderCard {
  provider: string;
  displayName: string;
  description: string;
  docsUrl: string;
  capabilities: string[];
  requiredEnvVars: string[];
  envStatus: { required: EnvVarCheckView[]; optional: EnvVarCheckView[]; missing: string[]; ready: boolean };
  status: IntegrationStatusBadge;
  config: Record<string, unknown>;
  lastSyncAt: string | null;
  updatedBy: string | null;
  updatedAt: string | null;
  oauthUrl: string | null;
}

export interface ConnectorEventRow {
  id: string;
  provider: string;
  eventType: string;
  status: string;
  error: string | null;
  createdAt: string;
}

const PROVIDER_ICONS: Record<string, LucideIcon> = {
  GMAIL: Mail,
  WHATSAPP: MessageCircle,
  GOOGLE_CALENDAR: CalendarDays,
  SMS_GATEWAY: Smartphone,
  NEWS_FEED: Newspaper,
  OUTBOUND_WEBHOOK: Webhook,
};

const STATUS_META: Record<IntegrationStatusBadge, { label: string; className: string; dot: string }> = {
  CONNECTED: {
    label: "Connected",
    className: "border-[#2E7D6B]/50 bg-[#2E7D6B]/10 text-[#7BC4B0]",
    dot: "bg-[#4CAF98]",
  },
  CONFIGURATION_REQUIRED: {
    label: "Configuration required",
    className: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
  },
  DISABLED: {
    label: "Disabled",
    className: "border-[#3A3A3A] bg-[#161616] text-[#8A857C]",
    dot: "bg-[#5A5650]",
  },
  NOT_CONFIGURED: {
    label: "Not configured",
    className: "border-[#2A2A2A] bg-transparent text-[#9A958C]",
    dot: "bg-[#6E6A63]",
  },
};

interface Props {
  providers: ProviderCard[];
  events: ConnectorEventRow[];
}

export function CmsIntegrationsPanel({ providers, events }: Props) {
  const { toast } = useToast();
  const [cards, setCards] = useState<ProviderCard[]>(providers);
  const [busy, setBusy] = useState<string | null>(null);

  const patchCard = (provider: string, updater: (c: ProviderCard) => ProviderCard) =>
    setCards((prev) => prev.map((c) => (c.provider === provider ? updater(c) : c)));

  async function callJson(url: string, init: RequestInit): Promise<{ status: number; data: Record<string, unknown> }> {
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { status: res.status, data };
  }

  async function setStatus(card: ProviderCard, intent: "CONNECTED" | "NOT_CONFIGURED" | "DISABLED") {
    setBusy(`${card.provider}:status`);
    try {
      const { status, data } = await callJson("/api/admin/integrations", {
        method: "PATCH",
        body: JSON.stringify({ provider: card.provider, status: intent }),
      });
      if (status !== 200) {
        toast({ title: "Update refused", description: String(data.error ?? "Unknown error"), variant: "destructive" });
        return;
      }
      patchCard(card.provider, (c) => ({
        ...c,
        status: (data.status as IntegrationStatusBadge) ?? c.status,
        updatedBy: (data.updatedBy as string) ?? c.updatedBy,
        updatedAt: (data.updatedAt as string) ?? c.updatedAt,
      }));
      toast({
        title: intent === "DISABLED" ? "Integration disabled" : "Integration enabled",
        description: `${card.displayName} is now ${String(data.status)}.`,
      });
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : "Request failed", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  }

  async function saveConfig(card: ProviderCard, configJson: string) {
    setBusy(`${card.provider}:config`);
    try {
      const { status, data } = await callJson("/api/admin/integrations", {
        method: "PATCH",
        body: JSON.stringify({ provider: card.provider, configJson }),
      });
      if (status !== 200) {
        toast({ title: "Config rejected", description: String(data.error ?? "Invalid JSON"), variant: "destructive" });
        return false;
      }
      patchCard(card.provider, (c) => ({
        ...c,
        config: (data.config as Record<string, unknown>) ?? c.config,
        updatedAt: (data.updatedAt as string) ?? c.updatedAt,
      }));
      toast({ title: "Configuration saved", description: `${card.displayName} non-secret settings updated and audit-logged.` });
      return true;
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : "Request failed", variant: "destructive" });
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function testConnection(card: ProviderCard) {
    setBusy(`${card.provider}:test`);
    try {
      const { status, data } = await callJson("/api/admin/integrations/test", {
        method: "POST",
        body: JSON.stringify({ provider: card.provider }),
      });
      if (status !== 200) {
        toast({ title: "Test failed", description: String(data.error ?? "Unknown error"), variant: "destructive" });
        return;
      }
      patchCard(card.provider, (c) => ({
        ...c,
        status: (data.status as IntegrationStatusBadge) ?? c.status,
        lastSyncAt: (data.lastSyncAt as string) ?? c.lastSyncAt,
      }));
      toast({
        title: data.ok ? "Connection verified" : "Not connected — honest result",
        description: String(data.message ?? ""),
        variant: data.ok ? "default" : "destructive",
      });
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : "Request failed", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-2">
        {cards.map((card) => (
          <ProviderCardView
            key={card.provider}
            card={card}
            busy={busy}
            onSetStatus={setStatus}
            onSaveConfig={saveConfig}
            onTest={testConnection}
            setBusy={setBusy}
          />
        ))}
      </div>

      <ConnectorEventLog events={events} />
    </div>
  );
}

/* ============================================================
   Single provider card
   ============================================================ */

function ProviderCardView({
  card,
  busy,
  onSetStatus,
  onSaveConfig,
  onTest,
  setBusy,
}: {
  card: ProviderCard;
  busy: string | null;
  onSetStatus: (card: ProviderCard, intent: "CONNECTED" | "NOT_CONFIGURED" | "DISABLED") => Promise<void>;
  onSaveConfig: (card: ProviderCard, configJson: string) => Promise<boolean>;
  onTest: (card: ProviderCard) => Promise<void>;
  setBusy: Dispatch<SetStateAction<string | null>>;
}) {
  const Icon = PROVIDER_ICONS[card.provider] ?? Blocks;
  const meta = STATUS_META[card.status];
  const { toast } = useToast();
  const isOutbound = card.provider === "OUTBOUND_WEBHOOK";
  const initialJson = useMemo(() => JSON.stringify(card.config, null, 2), [card.config]);
  const [jsonDraft, setJsonDraft] = useState(initialJson);
  const [jsonDirty, setJsonDirty] = useState(false);
  const [newUrl, setNewUrl] = useState("");

  const urls = Array.isArray(card.config.urls) ? (card.config.urls as unknown[]).filter((u): u is string => typeof u === "string") : [];

  const jsonError = useMemo(() => {
    if (!jsonDirty) return null;
    try {
      const parsed = JSON.parse(jsonDraft);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "Must be a JSON object.";
      const badKeys = Object.keys(parsed).filter((k) => /(secret|token|password|apikey|api_key|api-key|credential|auth)/i.test(k));
      if (badKeys.length > 0) return `Key(s) ${badKeys.join(", ")} look like secrets — they belong in env vars, not the DB.`;
      return null;
    } catch {
      return "Invalid JSON.";
    }
  }, [jsonDraft, jsonDirty]);

  async function addUrl() {
    const candidate = newUrl.trim();
    if (!/^https:\/\/.+/i.test(candidate)) {
      toast({ title: "HTTPS required", description: "Outbound webhook endpoints must be https:// URLs.", variant: "destructive" });
      return;
    }
    if (urls.includes(candidate)) {
      toast({ title: "Already listed", description: "This endpoint is already in the list." });
      return;
    }
    const ok = await onSaveConfig(card, JSON.stringify({ ...card.config, urls: [...urls, candidate] }, null, 2));
    if (ok) setNewUrl("");
  }

  async function removeUrl(url: string) {
    await onSaveConfig(card, JSON.stringify({ ...card.config, urls: urls.filter((u) => u !== url) }, null, 2));
  }

  async function pingUrl(url: string) {
    setBusy(`${card.provider}:ping`);
    try {
      const res = await fetch("/api/admin/integrations/webhook-ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; httpStatus?: number; error?: string; snippet?: string };
      toast({
        title: data.ok ? `Ping delivered (HTTP ${data.httpStatus})` : `Ping failed${data.httpStatus ? ` (HTTP ${data.httpStatus})` : ""}`,
        description: data.ok ? data.snippet?.slice(0, 140) || "Endpoint accepted the POST." : data.error || "Delivery failed — outcome logged in WebhookEvent.",
        variant: data.ok ? "default" : "destructive",
      });
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : "Request failed", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="cms-frame flex flex-col p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#B8941F]/25 bg-gradient-to-b from-[#1A1606] to-[#0E0B03]">
            <Icon className="size-5 text-[#D4AF37]" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <h3 className="cms-display truncate text-sm font-semibold text-[#F8F6F0]">{card.displayName}</h3>
            <p className="cms-mono text-[9px] uppercase tracking-wider text-[#6E6A63]">{card.provider}</p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider",
            meta.className
          )}
        >
          <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
          {meta.label}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[#9A958C]">{card.description}</p>

      {/* Capabilities */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {card.capabilities.map((cap) => (
          <span key={cap} className="rounded-full border border-[#232323] bg-[#0F0F0F] px-2 py-0.5 text-[9px] text-[#9A958C]">
            {cap}
          </span>
        ))}
      </div>

      {/* Env checklist (NAMES + presence only) */}
      {card.envStatus.required.length > 0 || card.envStatus.optional.length > 0 ? (
        <div className="mt-4 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
          <p className="cms-mono mb-2 text-[9px] uppercase tracking-wider text-[#B8941F]">Environment variables (names only — values never displayed)</p>
          <ul className="space-y-1">
            {card.envStatus.required.map((v) => (
              <li key={v.name} className="flex items-center gap-2 text-[11px]">
                {v.present ? (
                  <Check className="size-3.5 shrink-0 text-[#4CAF98]" aria-label="present" />
                ) : (
                  <X className="size-3.5 shrink-0 text-[#E08080]" aria-label="missing" />
                )}
                <span className={cn("font-mono", v.present ? "text-[#C9C4BA]" : "text-[#9A958C]")}>{v.name}</span>
                {!v.present ? <span className="ml-auto text-[9px] text-[#E08080]">missing</span> : null}
              </li>
            ))}
            {card.envStatus.optional.map((v) => (
              <li key={v.name} className="flex items-center gap-2 text-[11px]">
                {v.present ? (
                  <Check className="size-3.5 shrink-0 text-[#4CAF98]" aria-label="present" />
                ) : (
                  <span className="flex size-3.5 shrink-0 items-center justify-center text-[10px] text-[#6E6A63]" aria-label="optional, absent">
                    −
                  </span>
                )}
                <span className="font-mono text-[#8A857C]">{v.name}</span>
                <span className="ml-auto text-[9px] text-[#6E6A63]">optional</span>
              </li>
            ))}
          </ul>
          {card.envStatus.missing.length > 0 ? (
            <p className="mt-2 text-[10px] leading-relaxed text-amber-300/80">
              Set in the deployment environment, restart, and this card will unlock. Missing: {card.envStatus.missing.join(", ")}.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Outbound webhook URL manager */}
      {isOutbound ? (
        <div className="mt-4 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="cms-mono text-[9px] uppercase tracking-wider text-[#B8941F]">Endpoint URLs (config.urls)</p>
            <p className="text-[9px] text-[#6E6A63]">{urls.length} listed</p>
          </div>
          <div className="max-h-48 overflow-y-auto cms-scroll">
            {urls.length === 0 ? (
              <p className="py-2 text-[11px] text-[#6E6A63]">No endpoints yet. Add an https:// URL, save, then send a test ping — every ping is logged.</p>
            ) : (
              <ul className="space-y-1.5">
                {urls.map((url) => (
                  <li key={url} className="flex items-center gap-2 rounded-lg border border-[#1F1F1F] bg-[#0F0F0F] px-2.5 py-1.5">
                    <Link2 className="size-3 shrink-0 text-[#B8941F]" />
                    <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-[#C9C4BA]" title={url}>
                      {url}
                    </span>
                    <button
                      onClick={() => pingUrl(url)}
                      disabled={busy === `${card.provider}:ping`}
                      className="shrink-0 rounded border border-[#2E7D6B]/40 bg-[#2E7D6B]/10 px-2 py-0.5 text-[9px] font-medium text-[#7BC4B0] hover:bg-[#2E7D6B]/20 disabled:opacity-50"
                    >
                      Ping
                    </button>
                    <button
                      onClick={() => removeUrl(url)}
                      aria-label={`Remove ${url}`}
                      className="shrink-0 text-[#8A857C] hover:text-[#E08080]"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://hooks.example.org/pinehills"
              className="h-8 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-[11px] text-[#F8F6F0] placeholder:text-[#6E6A63]"
              aria-label="New webhook endpoint URL"
            />
            <Button
              size="sm"
              onClick={addUrl}
              disabled={busy !== null || !newUrl.trim()}
              className="h-8 shrink-0 gap-1 rounded-lg bg-[#B8941F] px-3 text-[10px] font-semibold text-[#0A0A0A] hover:bg-[#D4AF37]"
            >
              Add
            </Button>
          </div>
        </div>
      ) : null}

      {/* Non-secret config editor */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <Label className="cms-mono text-[9px] uppercase tracking-wider text-[#B8941F]">Non-secret config (JSON)</Label>
          {jsonDirty && !jsonError ? <span className="text-[9px] text-amber-300">unsaved</span> : null}
        </div>
        <Textarea
          value={jsonDraft}
          onChange={(e) => {
            setJsonDraft(e.target.value);
            setJsonDirty(true);
          }}
          rows={4}
          spellCheck={false}
          aria-label={`Configuration JSON for ${card.displayName}`}
          className={cn(
            "rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-[11px] leading-relaxed text-[#C9C4BA] placeholder:text-[#6E6A63]",
            jsonError && "border-[#E08080]/60"
          )}
        />
        {jsonError ? (
          <p className="mt-1 text-[10px] text-[#E08080]" role="alert">
            {jsonError}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={async () => {
              const ok = await onSaveConfig(card, jsonDraft);
              if (ok) setJsonDirty(false);
            }}
            disabled={busy !== null || !jsonDirty || !!jsonError}
            className="h-8 gap-1.5 rounded-lg bg-[#B8941F] px-3 text-[10px] font-semibold text-[#0A0A0A] hover:bg-[#D4AF37]"
          >
            {busy === `${card.provider}:config` ? <RefreshCw className="size-3 animate-spin" /> : <Save className="size-3" />}
            Save config
          </Button>
          <Button
            size="sm"
            onClick={() => onTest(card)}
            disabled={busy !== null}
            variant="outline"
            className="h-8 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] px-3 text-[10px] text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
          >
            {busy === `${card.provider}:test` ? <RefreshCw className="size-3 animate-spin" /> : <Globe className="size-3" />}
            Test connection
          </Button>
          {card.status === "DISABLED" ? (
            <Button
              size="sm"
              onClick={() => onSetStatus(card, "NOT_CONFIGURED")}
              disabled={busy !== null}
              className="h-8 gap-1.5 rounded-lg border border-[#2E7D6B]/40 bg-[#2E7D6B]/10 px-3 text-[10px] font-medium text-[#7BC4B0] hover:bg-[#2E7D6B]/20"
              variant="ghost"
            >
              Enable
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => onSetStatus(card, "DISABLED")}
              disabled={busy !== null}
              variant="ghost"
              className="h-8 gap-1.5 rounded-lg px-3 text-[10px] text-[#8A857C] hover:bg-[#1A1A1A] hover:text-[#E08080]"
            >
              Disable
            </Button>
          )}
          {card.oauthUrl ? (
            <a
              href={card.oauthUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#B8941F]/40 bg-[#B8941F]/10 px-3 text-[10px] font-semibold text-[#E8D9A8] transition-colors hover:bg-[#B8941F]/20"
            >
              Connect with Google <ExternalLink className="size-3" />
            </a>
          ) : null}
          <a
            href={card.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-[10px] text-[#6E6A63] hover:text-[#B8941F]"
          >
            Docs <ExternalLink className="size-3" />
          </a>
        </div>
        {card.lastSyncAt ? (
          <p className="mt-2 text-[9px] text-[#6E6A63]">
            Last verified {timeAgo(card.lastSyncAt)}
            {card.updatedBy ? ` · by ${card.updatedBy}` : ""}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ============================================================
   Recent connector events (WebhookEvent)
   ============================================================ */

function ConnectorEventLog({ events }: { events: ConnectorEventRow[] }) {
  return (
    <div className="cms-frame p-5">
      <div className="flex items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2">
          <Webhook className="size-4 text-[#B8941F]" />
          <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">Recent connector events</h3>
        </div>
        <Badge variant="outline" className="border-[#232323] font-mono text-[9px] text-[#9A958C]">
          WebhookEvent · latest {events.length}
        </Badge>
      </div>
      <div className="max-h-96 overflow-y-auto cms-scroll">
        {events.length === 0 ? (
          <p className="py-3 text-xs text-[#6E6A63]">
            No events yet. Inbound connector posts (POST /api/integrations/webhook/&lt;provider&gt;), test connections and webhook pings all land here.
          </p>
        ) : (
          <ul className="space-y-2">
            {events.map((ev) => (
              <li key={ev.id} className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="border-[#B8941F]/30 bg-[#B8941F]/10 font-mono text-[9px] text-[#E8D9A8]">
                    {ev.provider}
                  </Badge>
                  <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-[#C9C4BA]">{ev.eventType}</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "font-mono text-[9px]",
                      ev.status === "PROCESSED" && "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]",
                      ev.status === "FAILED" && "border-[#B85C5C]/40 bg-[#B85C5C]/10 text-[#E08080]",
                      ev.status === "RECEIVED" && "border-[#232323] text-[#9A958C]"
                    )}
                  >
                    {ev.status}
                  </Badge>
                  <span className="shrink-0 text-[9px] text-[#6E6A63]">{timeAgo(ev.createdAt)}</span>
                </div>
                {ev.error ? <p className="mt-1 truncate text-[10px] text-[#E08080]/80" title={ev.error}>{ev.error}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

