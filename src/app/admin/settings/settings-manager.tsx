"use client";

/**
 * Settings manager - key-value editor grouped by category.
 * Updates individual settings via PATCH /api/admin/settings (with key in body).
 */
import { useMemo, useState } from "react";
import { Loader2, Save, Search, Settings as SettingsIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { EmptyState } from "@/components/admin/ui-bits";
import { AdminDate } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type SettingEntry = { key: string; value: string; updatedAt: string };
export type SettingsByCategory = Record<string, SettingEntry[]>;

const CATEGORY_LABELS: Record<string, { label: string; description: string }> = {
  general: { label: "General", description: "Institution identity, brand & site-wide copy" },
  contact: { label: "Contact", description: "Phone, email, address, hours" },
  social: { label: "Social", description: "Facebook, Instagram, YouTube, LinkedIn" },
  seo: { label: "SEO", description: "Title, description, verification meta" },
  admissions: { label: "Admissions", description: "Intake copy & form defaults" },
  fees: { label: "Fees", description: "Fee policy, late charges, bank details" },
};

export function SettingsManager({
  initial,
}: {
  initial: SettingsByCategory;
}) {
  const { toast } = useToast();
  const [data, setData] = useState<SettingsByCategory>(initial);
  const [query, setQuery] = useState("");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const categories = useMemo(() => {
    return Object.keys(data).sort((a, b) => {
      const order = ["general", "contact", "social", "seo", "admissions", "fees"];
      return order.indexOf(a) - order.indexOf(b);
    });
  }, [data]);

  const filteredData = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    const out: SettingsByCategory = {};
    for (const cat of Object.keys(data)) {
      const matched = data[cat].filter((e) => `${e.key} ${e.value}`.toLowerCase().includes(q));
      if (matched.length > 0) out[cat] = matched;
    }
    return out;
  }, [data, query]);

  function setDraft(key: string, value: string) {
    setDrafts((d) => ({ ...d, [key]: value }));
  }

  function draftOrValue(entry: SettingEntry): string {
    return drafts[entry.key] ?? entry.value;
  }

  async function save(key: string, category: string) {
    const value = drafts[key];
    if (value === undefined) return;
    setSavingKey(key);
    try {
      const res = await fetch(`/api/admin/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value, category }),
      });
      const data = (await res.json().catch(() => null)) as
        | { setting?: SettingEntry; error?: string }
        | null;
      if (!res.ok || !data?.setting) {
        toast({ title: "Update failed", description: data?.error ?? "Could not save setting.", variant: "destructive" });
        return;
      }
      setData((prev) => {
        const next = { ...prev };
        const list = next[category] ?? [];
        next[category] = list.map((e) => (e.key === key ? data.setting! : e));
        return next;
      });
      setDrafts((d) => {
        const next = { ...d };
        delete next[key];
        return next;
      });
      toast({ title: "Setting updated", description: key });
    } finally {
      setSavingKey(null);
    }
  }

  const totalCount = Object.values(data).reduce((acc, list) => acc + list.length, 0);

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Configuration</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Site settings</h2>
            <p className="mt-1 text-sm text-muted-foreground">{totalCount} keys across {categories.length} categories</p>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search settings…"
            aria-label="Search settings"
            className="h-9 rounded-full pl-9"
          />
        </div>
      </FadeIn>

      {totalCount === 0 ? (
        <FadeIn delay={0.1}>
          <EmptyState
            icon={<SettingsIcon />}
            title="No settings defined"
            description="Seed settings via prisma/seed.ts. Site settings drive brand copy, contact details and SEO defaults."
          />
        </FadeIn>
      ) : (
        <div className="space-y-6">
          {categories.map((cat) => {
            const entries = filteredData[cat] ?? [];
            if (entries.length === 0) return null;
            const meta = CATEGORY_LABELS[cat] ?? { label: cat, description: "" };
            return (
              <FadeIn key={cat} delay={0.05}>
                <Card className="rounded-2xl">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <CardTitle className="font-display text-base">{meta.label}</CardTitle>
                      <Badge variant="secondary" className="font-mono text-[10px]">{entries.length}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{meta.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {entries.map((entry) => {
                      const value = draftOrValue(entry);
                      const dirty = drafts[entry.key] !== undefined && drafts[entry.key] !== entry.value;
                      const isLong = entry.value.length > 80 || entry.value.includes("\n");
                      return (
                        <div key={entry.key} className="rounded-xl border border-border bg-muted/30 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <Label htmlFor={`set-${entry.key}`} className="font-mono text-xs">{entry.key}</Label>
                            <span className="text-xs text-muted-foreground">
                              Updated <AdminDate date={entry.updatedAt} />
                            </span>
                          </div>
                          {isLong ? (
                            <Textarea
                              id={`set-${entry.key}`}
                              value={value}
                              onChange={(e) => setDraft(entry.key, e.target.value)}
                              rows={3}
                              className="mt-2 resize-none font-mono text-xs"
                            />
                          ) : (
                            <Input
                              id={`set-${entry.key}`}
                              value={value}
                              onChange={(e) => setDraft(entry.key, e.target.value)}
                              className="mt-2 font-mono text-xs"
                            />
                          )}
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <p className="text-xs text-muted-foreground">
                              {dirty ? "Unsaved changes" : "No changes"}
                            </p>
                            <Button
                              size="sm"
                              onClick={() => save(entry.key, cat)}
                              disabled={!dirty || savingKey === entry.key}
                              className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
                            >
                              {savingKey === entry.key ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                              Save
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      )}
    </div>
  );
}
