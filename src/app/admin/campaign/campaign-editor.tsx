"use client";

/**
 * Admissions Campaign editor (spec §03) - the public site reads this live.
 * Includes a live preview of the announcement bar and derived auto-status.
 */
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CalendarDays, ExternalLink, Info, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CampaignStatusChip, EmptyState, deriveCampaignStatus } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type Campaign = {
  id: string;
  intakeName: string;
  year: number;
  label: string;
  opensAt: Date | string | null;
  deadline: Date | string | null;
  classesStart: Date | string | null;
  status: string;
  announcementLine: string;
  ctaLabel: string;
  ctaHref: string;
  programsNote: string | null;
  isActive: boolean;
};

function toInput(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function CampaignEditor({ campaign, canManage }: { campaign: Campaign | null; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState(() => ({
    intakeName: campaign?.intakeName ?? "Fall",
    year: campaign?.year ?? new Date().getFullYear(),
    opensAt: toInput(campaign?.opensAt ?? null),
    deadline: toInput(campaign?.deadline ?? null),
    classesStart: toInput(campaign?.classesStart ?? null),
    status: campaign?.status ?? "UPCOMING",
    announcementLine: campaign?.announcementLine ?? "",
    ctaLabel: campaign?.ctaLabel ?? "Apply Online",
    ctaHref: campaign?.ctaHref ?? "/apply",
    programsNote: campaign?.programsNote ?? "",
    isActive: campaign?.isActive ?? false,
  }));
  const [saving, setSaving] = useState(false);

  const initial = useMemo(
    () => ({
      intakeName: campaign?.intakeName ?? "Fall",
      year: campaign?.year ?? new Date().getFullYear(),
      opensAt: toInput(campaign?.opensAt ?? null),
      deadline: toInput(campaign?.deadline ?? null),
      classesStart: toInput(campaign?.classesStart ?? null),
      status: campaign?.status ?? "UPCOMING",
      announcementLine: campaign?.announcementLine ?? "",
      ctaLabel: campaign?.ctaLabel ?? "Apply Online",
      ctaHref: campaign?.ctaHref ?? "/apply",
      programsNote: campaign?.programsNote ?? "",
      isActive: campaign?.isActive ?? false,
    }),
    [campaign]
  );

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);
  const derived = deriveCampaignStatus(form.opensAt || null, form.deadline || null);
  const label = `${form.intakeName} ${form.year}`;

  if (!campaign) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="No admissions campaign configured"
        description="There is no campaign in the database yet. Seed the database or create a campaign record first. The public site reads the active campaign live."
      />
    );
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/campaign", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: campaign!.id,
          intakeName: form.intakeName,
          year: Number(form.year),
          opensAt: form.opensAt ? `${form.opensAt}T00:00:00` : null,
          deadline: form.deadline ? `${form.deadline}T23:59:59` : null,
          classesStart: form.classesStart ? `${form.classesStart}T00:00:00` : null,
          status: form.status,
          announcementLine: form.announcementLine.trim(),
          ctaLabel: form.ctaLabel.trim(),
          ctaHref: form.ctaHref.trim(),
          programsNote: form.programsNote.trim() || null,
          isActive: form.isActive,
        }),
      });
      const data = (await res.json().catch(() => null)) as { campaign?: Campaign; error?: string } | null;
      if (!res.ok || !data?.campaign) {
        toast({ title: "Save failed", description: data?.error ?? "Invalid campaign data.", variant: "destructive" });
        return;
      }
      toast({
        title: "Campaign saved",
        description: `${data.campaign.label} is now live${data.campaign.isActive ? "" : " (inactive; the public banner will hide)"}.`,
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Spec §03 · CMS-driven intake</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Admissions Campaign</h2>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Info className="size-3.5 shrink-0" />
              The public site reads this campaign live. No code changes needed.
            </p>
          </div>
          {!canManage ? (
            <p className="flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold-soft px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="size-3.5" /> Read-only. Restricted to Super Admin &amp; Admissions
            </p>
          ) : null}
        </div>
      </FadeIn>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        {/* Form */}
        <FadeIn delay={0.05}>
          <div className="space-y-5 rounded-2xl border bg-card p-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Intake</Label>
                <Select value={form.intakeName} onValueChange={(v) => set("intakeName", v)} disabled={!canManage}>
                  <SelectTrigger aria-label="Intake name">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Spring">Spring</SelectItem>
                    <SelectItem value="Fall">Fall</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="campaign-year">Year</Label>
                <Input
                  id="campaign-year"
                  type="number"
                  min={2024}
                  max={2040}
                  value={form.year}
                  onChange={(e) => set("year", Number(e.target.value))}
                  disabled={!canManage}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Campaign name</Label>
                <div className="flex h-9 items-center rounded-lg border bg-muted/40 px-3 font-display text-sm font-semibold">
                  {label}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="campaign-opens">Opens on</Label>
                <Input
                  id="campaign-opens"
                  type="date"
                  value={form.opensAt}
                  onChange={(e) => set("opensAt", e.target.value)}
                  disabled={!canManage}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="campaign-deadline">Application deadline</Label>
                <Input
                  id="campaign-deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => set("deadline", e.target.value)}
                  disabled={!canManage}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="campaign-classes">Classes begin</Label>
                <Input
                  id="campaign-classes"
                  type="date"
                  value={form.classesStart}
                  onChange={(e) => set("classesStart", e.target.value)}
                  disabled={!canManage}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Manual status</Label>
                <Select value={form.status} onValueChange={(v) => set("status", v)} disabled={!canManage}>
                  <SelectTrigger aria-label="Campaign status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UPCOMING">UPCOMING</SelectItem>
                    <SelectItem value="OPEN">OPEN</SelectItem>
                    <SelectItem value="CLOSED">CLOSED</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  With both dates set, the public bar auto-derives {derived}. The manual status is a fallback.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="campaign-note">Programmes note</Label>
                <Input
                  id="campaign-note"
                  value={form.programsNote}
                  onChange={(e) => set("programsNote", e.target.value)}
                  maxLength={200}
                  placeholder="e.g. All eight programmes accepting applications"
                  disabled={!canManage}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="campaign-line">Announcement line (exact text shown on the public site)</Label>
              <Textarea
                id="campaign-line"
                value={form.announcementLine}
                onChange={(e) => set("announcementLine", e.target.value)}
                maxLength={240}
                rows={2}
                disabled={!canManage}
                className="resize-none"
              />
              <p className="text-right font-mono text-[10px] text-muted-foreground">{form.announcementLine.length}/240</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="campaign-cta-label">CTA label</Label>
                <Input
                  id="campaign-cta-label"
                  value={form.ctaLabel}
                  onChange={(e) => set("ctaLabel", e.target.value)}
                  maxLength={40}
                  disabled={!canManage}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="campaign-cta-href">CTA link</Label>
                <Input
                  id="campaign-cta-href"
                  value={form.ctaHref}
                  onChange={(e) => set("ctaHref", e.target.value)}
                  maxLength={200}
                  disabled={!canManage}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/30 p-4">
              <div>
                <Label htmlFor="campaign-active" className="cursor-pointer">
                  Active campaign
                </Label>
                <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-muted-foreground">
                  Turning this on deactivates every other campaign. The public announcement bar and Apply CTA follow this record.
                </p>
              </div>
              <Switch
                id="campaign-active"
                checked={form.isActive}
                onCheckedChange={(v) => set("isActive", v)}
                disabled={!canManage}
              />
            </div>

            {canManage ? (
              <div className="flex justify-end">
                <Button
                  onClick={save}
                  disabled={!dirty || saving}
                  className="rounded-full bg-gold px-5 font-semibold text-pine hover:bg-gold/90"
                >
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  {saving ? "Saving…" : "Save campaign"}
                </Button>
              </div>
            ) : null}
          </div>
        </FadeIn>

        {/* Live preview */}
        <FadeIn delay={0.1}>
          <div className="space-y-4">
            <div className="rounded-2xl border bg-card p-5">
              <p className="font-mono-label text-muted-foreground">Live preview: public announcement bar</p>
              <div className="mt-3 overflow-hidden rounded-xl bg-pine px-4 py-3 text-white">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="font-mono-label shrink-0 text-gold">Admissions</span>
                  <span className="min-w-0 flex-1 truncate text-[13px]">
                    {form.announcementLine || "Your announcement line will appear here"}
                  </span>
                  {form.isActive ? (
                    <span className="shrink-0 rounded-full bg-gold px-3 py-1 text-[11px] font-semibold text-pine">
                      {form.ctaLabel}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full border border-white/25 px-3 py-1 text-[11px] text-white/60">
                      hidden; campaign inactive
                    </span>
                  )}
                </div>
                {form.programsNote ? (
                  <p className="mt-1.5 border-t border-white/10 pt-1.5 text-[11px] text-white/55">{form.programsNote}</p>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>Derived from dates:</span>
                <CampaignStatusChip status={derived} />
                <span>· Manual status: {form.status}</span>
              </div>
            </div>

            <div className="rounded-2xl border bg-card p-5 text-sm">
              <p className="font-mono-label text-muted-foreground">Timeline</p>
              <ol className="mt-3 space-y-2.5">
                {[
                  { label: "Applications open", value: form.opensAt },
                  { label: "Application deadline", value: form.deadline },
                  { label: "Classes begin", value: form.classesStart },
                ].map((row) => (
                  <li key={row.label} className="flex items-center justify-between gap-3 border-b border-border/60 pb-2.5 last:border-0 last:pb-0">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-medium tabular-nums">{row.value || "-"}</span>
                  </li>
                ))}
              </ol>
              <a
                href={form.ctaHref || "#"}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                <ExternalLink className="size-3" /> Open {form.ctaHref || "/apply"}
              </a>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
