"use client";

/**
 * Pine Hills CMS - SMS blast composer + templates + REAL event history.
 *
 * HONEST MODE: the send button performs real gateway calls via
 * /api/admin/sms/test (individual) and /api/admin/sms/send (bulk).
 * The history list is the real WebhookEvent log (provider SMS_GATEWAY) —
 * success AND failure rows exactly as the gateway reported them.
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  GraduationCap,
  MessageSquare,
  RefreshCw,
  Send,
  Settings as SettingsIcon,
  Smartphone,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { timeAgo } from "@/components/cms/cms-ui-bits";
import { cn } from "@/lib/utils";

const TEMPLATES = [
  {
    id: "fee-reminder",
    title: "Fee reminder",
    body: "Dear Student, your semester fee of PKR [AMOUNT] is due on [DATE]. Please clear dues to avoid late surcharge. - Pine Hills INAHS",
  },
  {
    id: "attendance-alert",
    title: "Attendance alert",
    body: "Dear Parent, your child [STUDENT_NAME] was absent on [DATE]. Please contact the institute if there are concerns. - Pine Hills INAHS",
  },
  {
    id: "result-notification",
    title: "Result notification",
    body: "Dear Student, your [COURSE] result is now available in the student portal. Grade: [GRADE]. - Pine Hills INAHS",
  },
  {
    id: "admission-update",
    title: "Admission update",
    body: "Dear Applicant, your application [REF] status is now [STATUS]. Check your portal for next steps. - Pine Hills INAHS",
  },
];

export interface SmsEventRow {
  id: string;
  eventType: string;
  status: string;
  error: string | null;
  summary: string;
  createdAt: string;
}

interface Props {
  programOptions: { label: string; value: string; count: number }[];
  totalRecipients: number;
  events: SmsEventRow[];
}

export function CmsSmsPanel({ programOptions, totalRecipients, events }: Props) {
  const { toast } = useToast();
  const router = useRouter();
  const [audienceType, setAudienceType] = useState<string>("all");
  const [program, setProgram] = useState<string>(programOptions[0]?.value ?? "");
  const [semester, setSemester] = useState<string>("all");
  const [recipient, setRecipient] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [templateId, setTemplateId] = useState<string>("");
  const [sending, setSending] = useState(false);

  const recipientCount = useMemo(() => {
    if (audienceType === "all") return totalRecipients;
    if (audienceType === "program")
      return programOptions.find((p) => p.value === program)?.count ?? 0;
    if (audienceType === "semester") return Math.round(totalRecipients / 8);
    if (audienceType === "individual") return recipient ? 1 : 0;
    return 0;
  }, [audienceType, program, programOptions, recipient, totalRecipients]);

  const charCount = message.length;
  const segmentCount = Math.ceil(charCount / 160) || 1;

  function applyTemplate(id: string) {
    setTemplateId(id);
    const t = TEMPLATES.find((x) => x.id === id);
    if (t) setMessage(t.body);
  }

  async function send() {
    if (!message.trim()) {
      toast({ title: "Message required", description: "Write the SMS body first.", variant: "destructive" });
      return;
    }
    setSending(true);
    try {
      if (audienceType === "individual") {
        if (!/^\+?[0-9]{7,15}$/.test(recipient.trim())) {
          toast({ title: "Invalid number", description: "Enter a phone number in international format, e.g. +923001234567.", variant: "destructive" });
          return;
        }
        const res = await fetch("/api/admin/sms/test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: recipient.trim(), message: message.trim() }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; detail?: string; error?: string; providerUsed?: string };
        if (res.ok && data.ok) {
          toast({ title: `Sent via ${data.providerUsed ?? "gateway"}`, description: data.detail ?? "Gateway accepted the message." });
          setMessage("");
          router.refresh();
        } else {
          toast({
            title: res.status === 400 ? "Gateway not configured" : "Send failed",
            description: String(data.error ?? "The gateway rejected the message. Outcome is in the event log."),
            variant: "destructive",
          });
        }
      } else {
        const res = await fetch("/api/admin/sms/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            audience: audienceType,
            programSlug: audienceType === "program" ? program : undefined,
            semester: audienceType === "semester" ? (semester === "all" ? undefined : Number(semester)) : undefined,
            message: message.trim(),
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; attempted?: number; sent?: number; failed?: number; error?: string };
        if (res.ok && data.ok) {
          toast({
            title: `Blast complete — ${data.sent}/${data.attempted} sent`,
            description: data.failed && data.failed > 0 ? `${data.failed} failed. Failures are logged in the event log below.` : "All gateway sends accepted.",
          });
          setMessage("");
          router.refresh();
        } else {
          toast({
            title: res.status === 400 ? "Gateway not configured" : "Blast failed",
            description: String(data.error ?? "No messages went out. Honest outcome — nothing faked."),
            variant: "destructive",
          });
        }
      }
    } catch (e) {
      toast({ title: "Network error", description: e instanceof Error ? e.message : "Request failed", variant: "destructive" });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      {/* Composer */}
      <div className="cms-frame p-5">
        <div className="flex items-center gap-2 pb-4">
          <Send className="size-4 text-[#B8941F]" />
          <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
            Compose SMS blast
          </h3>
        </div>

        {/* Audience */}
        <div className="space-y-3">
          <div>
            <Label className="cms-mono mb-1.5 text-[9px]">Audience</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <AudienceBtn
                active={audienceType === "all"}
                onClick={() => setAudienceType("all")}
                icon={<Users className="size-3.5" />}
                label="All"
              />
              <AudienceBtn
                active={audienceType === "program"}
                onClick={() => setAudienceType("program")}
                icon={<GraduationCap className="size-3.5" />}
                label="By programme"
              />
              <AudienceBtn
                active={audienceType === "semester"}
                onClick={() => setAudienceType("semester")}
                icon={<Clock className="size-3.5" />}
                label="By semester"
              />
              <AudienceBtn
                active={audienceType === "individual"}
                onClick={() => setAudienceType("individual")}
                icon={<Smartphone className="size-3.5" />}
                label="Individual"
              />
            </div>
          </div>

          {audienceType === "program" ? (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Programme</Label>
                <Select value={program} onValueChange={setProgram}>
                  <SelectTrigger className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818]">
                    {programOptions.map((p) => (
                      <SelectItem
                        key={p.value}
                        value={p.value}
                        className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]"
                      >
                        {p.label} ({p.count})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="cms-mono mb-1.5 text-[9px]">Semester</Label>
                <Select value={semester} onValueChange={setSemester}>
                  <SelectTrigger className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] text-xs text-[#F8F6F0]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-[#232323] bg-[#181818]">
                    <SelectItem value="all" className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">All</SelectItem>
                    {["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => (
                      <SelectItem key={n} value={n} className="text-xs text-[#F8F6F0] focus:bg-[#1F1F1F]">
                        Sem {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : null}

          {audienceType === "individual" ? (
            <div>
              <Label className="cms-mono mb-1.5 text-[9px]">Phone number</Label>
              <Input
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="+92 300 1234567"
                className="h-9 rounded-lg border-[#232323] bg-[#0A0A0A] font-mono text-xs text-[#F8F6F0] placeholder:text-[#6E6A63]"
              />
            </div>
          ) : null}
        </div>

        {/* Templates */}
        <div className="mt-4">
          <Label className="cms-mono mb-1.5 text-[9px]">Quick templates</Label>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => applyTemplate(t.id)}
                className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-medium transition-all ${
                  templateId === t.id
                    ? "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]"
                    : "border-[#232323] bg-[#0F0F0F] text-[#9A958C] hover:border-[#B8941F]/30 hover:text-[#F8F6F0]"
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>
        </div>

        {/* Message */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between">
            <Label className="cms-mono text-[9px]">Message body</Label>
            <div className="flex items-center gap-2 text-[9px] text-[#6E6A63]">
              <span>{charCount}/160 · {segmentCount} segment{segmentCount > 1 ? "s" : ""}</span>
            </div>
          </div>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your SMS…"
            rows={4}
            className="rounded-lg border-[#232323] bg-[#0A0A0A] text-sm text-[#F8F6F0] placeholder:text-[#6E6A63]"
          />
        </div>

        {/* Preview */}
        <div className="mt-4 rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3">
          <p className="cms-mono mb-1.5 text-[9px] text-[#B8941F]">Preview</p>
          <p className="line-clamp-3 text-[11px] leading-relaxed text-[#9A958C]">
            {message || "Your message preview will appear here…"}
          </p>
        </div>

        {/* Send */}
        <Button
          onClick={send}
          disabled={sending || !message || recipientCount === 0}
          className="cms-gold-metallic cms-shimmer mt-4 h-11 w-full gap-1.5 rounded-lg font-semibold"
        >
          {sending ? <RefreshCw className="size-4 animate-spin" /> : <Send className="size-4" />}
          {sending ? "Sending via gateway…" : `Send to ${recipientCount} recipient${recipientCount === 1 ? "" : "s"}`}
        </Button>
        <p className="mt-2 text-center text-[9px] leading-relaxed text-[#6E6A63]">
          Real gateway send. Without configured credentials the request is refused (400) with the exact missing env vars — no fake deliveries.
        </p>
      </div>

      {/* Right column: templates + real event log */}
      <div className="space-y-6">
        {/* Templates list */}
        <div className="cms-frame p-5">
          <div className="flex items-center gap-2 pb-4">
            <Zap className="size-4 text-[#B8941F]" />
            <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
              SMS templates
            </h3>
          </div>
          <ul className="space-y-2">
            {TEMPLATES.map((t) => (
              <li
                key={t.id}
                className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#F8F6F0]">{t.title}</p>
                  <button
                    onClick={() => applyTemplate(t.id)}
                    className="text-[10px] text-[#B8941F] hover:text-[#E8D9A8]"
                  >
                    Use →
                  </button>
                </div>
                <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-[#9A958C]">
                  {t.body}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Real gateway event log (WebhookEvent · SMS_GATEWAY) */}
        <div className="cms-frame p-5">
          <div className="flex items-center justify-between gap-2 pb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="size-4 text-[#B8941F]" />
              <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
                SMS event log
              </h3>
            </div>
            <Badge variant="outline" className="border-[#232323] font-mono text-[9px] text-[#9A958C]">
              WebhookEvent · latest {events.length}
            </Badge>
          </div>
          <div className="max-h-96 overflow-y-auto cms-scroll">
            {events.length === 0 ? (
              <p className="py-2 text-[11px] leading-relaxed text-[#6E6A63]">
                No gateway events yet. Test sends and blasts (successful or failed) appear here exactly as the gateway reported them.
              </p>
            ) : (
              <ul className="space-y-2">
                {events.map((ev) => (
                  <li
                    key={ev.id}
                    className="rounded-xl border border-[#1A1A1A] bg-[#0A0A0A] p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-mono text-[9px]",
                          ev.status === "PROCESSED" && "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]",
                          ev.status === "FAILED" && "border-[#B85C5C]/40 bg-[#B85C5C]/10 text-[#E08080]",
                          ev.status === "RECEIVED" && "border-[#232323] text-[#9A958C]"
                        )}
                      >
                        {ev.status === "PROCESSED" ? "Accepted" : ev.status === "FAILED" ? "Failed" : ev.status}
                      </Badge>
                      <span className="font-mono text-[10px] text-[#C9C4BA]">{ev.eventType}</span>
                      <span className="ml-auto text-[9px] text-[#6E6A63]">{timeAgo(ev.createdAt)}</span>
                    </div>
                    {ev.summary ? <p className="mt-1 truncate text-[10px] text-[#9A958C]" title={ev.summary}>{ev.summary}</p> : null}
                    {ev.error ? <p className="mt-1 truncate text-[10px] text-[#E08080]/80" title={ev.error}>{ev.error}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Gateway config notice */}
        <div className="cms-frame p-5">
          <div className="flex items-center gap-2 pb-3">
            <SettingsIcon className="size-4 text-[#B8941F]" />
            <h3 className="cms-display text-sm font-semibold text-[#F8F6F0]">
              Gateway configuration
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-[#9A958C]">
            Credentials live in environment variables only (SMS_PROVIDER, SMS_API_KEY, SMS_API_SECRET, SMS_FROM_NUMBER). Provider choice and non-secret
            settings are managed in Provider settings below and the Integration Centre.
          </p>
          <Link href="/cms/integrations">
            <Button
              variant="outline"
              size="sm"
              className="mt-3 h-9 gap-1.5 rounded-lg border-[#232323] bg-[#0F0F0F] text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
            >
              <SettingsIcon className="size-3.5" /> Open Integration Centre
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function AudienceBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[10px] font-medium transition-all ${
        active
          ? "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]"
          : "border-[#232323] bg-[#0F0F0F] text-[#9A958C] hover:border-[#B8941F]/30 hover:text-[#F8F6F0]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
