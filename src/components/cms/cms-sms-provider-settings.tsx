"use client";

/**
 * Pine Hills CMS — SMS Provider Settings (Integration Centre section).
 * Honest gateway configuration: provider choice (stored as non-secret config),
 * env-var NAME checklist (presence only), and a REAL "Send test SMS" that
 * reports the gateway's raw outcome — never a fake success.
 */
import { useState } from "react";
import {
  Check,
  Loader2,
  RefreshCw,
  Send,
  Settings as SettingsIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export interface SmsEnvVarCheck {
  name: string;
  present: boolean;
}

interface Props {
  ready: boolean;
  missing: string[];
  required: SmsEnvVarCheck[];
  optional: SmsEnvVarCheck[];
  providerEnvValue: string | null;
  savedProvider: string | null;
  config: Record<string, unknown>;
}

const PROVIDER_LABELS: Record<string, string> = {
  twilio: "Twilio",
  vonage: "Vonage",
  http: "Custom HTTP",
};

export function CmsSmsProviderSettings({ ready, missing, required, optional, providerEnvValue, savedProvider, config }: Props) {
  const { toast } = useToast();
  const [providerChoice, setProviderChoice] = useState<string>(savedProvider ?? "twilio");
  const [savingChoice, setSavingChoice] = useState(false);
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("Pine Hills INAHS test message — gateway verification.");
  const [sending, setSending] = useState(false);

  const effectiveProvider = providerEnvValue ?? (savedProvider as keyof typeof PROVIDER_LABELS | null);

  async function saveProviderChoice(value: string) {
    setProviderChoice(value);
    setSavingChoice(true);
    try {
      const res = await fetch("/api/admin/integrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "SMS_GATEWAY", configJson: JSON.stringify({ ...config, provider: value }) }),
      });
      const data = (await res.json().catch(() => ({}))) as { status?: string; error?: string };
      if (res.status !== 200) {
        toast({ title: "Save refused", description: String(data.error ?? "Unknown error"), variant: "destructive" });
        return;
      }
      toast({
        title: "Provider preference saved",
        description: `Stored non-secret preference "${value}". Production sends use the SMS_PROVIDER env var${providerEnvValue ? ` (currently "${providerEnvValue}")` : ", which is NOT set"}.`,
      });
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : "Request failed", variant: "destructive" });
    } finally {
      setSavingChoice(false);
    }
  }

  async function sendTest() {
    if (!to.trim()) {
      toast({ title: "Recipient required", description: "Enter a phone number in international format, e.g. +923001234567.", variant: "destructive" });
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/admin/sms/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: to.trim(), message: message.trim() || "Pine Hills INAHS test message." }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; detail?: string; error?: string; providerUsed?: string; missing?: string[] };
      if (res.ok && data.ok) {
        toast({
          title: `Sent via ${data.providerUsed ?? effectiveProvider ?? "gateway"}`,
          description: data.detail ?? "The gateway accepted the message.",
        });
      } else if (res.status === 400) {
        toast({
          title: "Gateway not configured",
          description: String(data.error ?? "Missing credentials. Nothing was sent."),
          variant: "destructive",
        });
      } else {
        toast({ title: "Send failed — honest result", description: String(data.error ?? "Gateway rejected the message. Outcome logged in the SMS event log."), variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : "Request failed", variant: "destructive" });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="cms-frame p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2">
          <SettingsIcon className="size-4 text-[#B8941F]" />
          <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">Provider settings</h3>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "font-mono text-[9px] uppercase tracking-wider",
            ready
              ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
              : "border-amber-500/40 bg-amber-500/10 text-amber-300"
          )}
        >
          {ready ? "Env ready" : `Missing ${missing.length} env var${missing.length === 1 ? "" : "s"}`}
        </Badge>
      </div>

      {/* Provider select */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label className="cms-mono mb-1.5 text-[9px]">Gateway provider (non-secret preference)</Label>
          <div className="flex items-center gap-2">
            <Select value={providerChoice} onValueChange={saveProviderChoice} disabled={savingChoice}>
              <SelectTrigger className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[#232323] bg-[#181818]">
                {Object.entries(PROVIDER_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {savingChoice ? <Loader2 className="size-4 shrink-0 animate-spin text-[#B8941F]" /> : null}
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[#6E6A63]">
            Effective gateway at runtime: <span className="font-mono text-[#9A958C]">{effectiveProvider ? PROVIDER_LABELS[effectiveProvider] ?? effectiveProvider : "unset"}</span>
            {providerEnvValue ? (
              <span> — from the SMS_PROVIDER env var.</span>
            ) : (
              <span> — SMS_PROVIDER env var is not set, so the saved preference above is used as fallback.</span>
            )}
          </p>
        </div>

        {/* Env checklist */}
        <div className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
          <p className="cms-mono mb-2 text-[9px] uppercase tracking-wider text-[#B8941F]">Env vars (names only — values never shown)</p>
          <ul className="space-y-1">
            {required.map((v) => (
              <li key={v.name} className="flex items-center gap-2 text-[11px]">
                {v.present ? <Check className="size-3.5 shrink-0 text-[#4CAF98]" /> : <X className="size-3.5 shrink-0 text-[#E08080]" />}
                <span className={cn("font-mono", v.present ? "text-[#C9C4BA]" : "text-[#9A958C]")}>{v.name}</span>
              </li>
            ))}
            {optional.map((v) => (
              <li key={v.name} className="flex items-center gap-2 text-[11px]">
                <span className="flex size-3.5 shrink-0 items-center justify-center text-[10px] text-[#6E6A63]">−</span>
                <span className="font-mono text-[#8A857C]">{v.name}</span>
                <span className="ml-auto text-[9px] text-[#6E6A63]">optional</span>
              </li>
            ))}
          </ul>
          {missing.length > 0 ? (
            <p className="mt-2 text-[10px] leading-relaxed text-amber-300/80">
              Set {missing.join(", ")} in the deployment environment. Sends are refused (400) until then — nothing is faked.
            </p>
          ) : null}
        </div>
      </div>

      {/* Send test SMS */}
      <div className="mt-4 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
        <p className="cms-mono mb-2 text-[9px] uppercase tracking-wider text-[#B8941F]">Send test SMS (real gateway call)</p>
        <div className="grid gap-3 sm:grid-cols-[1fr_1.6fr]">
          <div>
            <Label className="cms-mono mb-1.5 text-[9px]">To</Label>
            <Input
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="+923001234567"
              inputMode="tel"
              className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-xs text-[#F8F6F0] placeholder:text-[#6E6A63]"
              aria-label="Test SMS recipient phone number"
            />
          </div>
          <div>
            <Label className="cms-mono mb-1.5 text-[9px]">Message</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
              className="rounded-lg border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0] placeholder:text-[#6E6A63]"
              aria-label="Test SMS message body"
            />
          </div>
        </div>
        <Button
          onClick={sendTest}
          disabled={sending || !to.trim()}
          className="mt-3 h-9 gap-1.5 rounded-lg bg-[#B8941F] px-4 text-xs font-semibold text-[#0A0A0A] hover:bg-[#D4AF37] disabled:opacity-50"
        >
          {sending ? <RefreshCw className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
          Send test SMS
        </Button>
        <p className="mt-2 text-[10px] leading-relaxed text-[#6E6A63]">
          The result is the gateway&apos;s raw outcome: a Twilio/Vonage message id on success, or the actual HTTP error on failure. Every attempt is logged
          below in the SMS event log.
        </p>
      </div>
    </div>
  );
}
