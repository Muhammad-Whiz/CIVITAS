"use client";

/**
 * Seasonal Themes & Special Days — CMS manager (spec §9)
 * Administrators schedule, preview, activate and deactivate special-day themes
 * without touching code. Islamic dates are set per year from official announcements.
 */
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Sparkles, CalendarHeart, RefreshCw } from "lucide-react";
import type { SeasonalDecoration } from "@/lib/seasonal";

type ThemeRow = {
  id: string; name: string; slug: string; description: string | null;
  occasionType: string; recurring: number;
  startMonth: number; startDay: number; endMonth: number; endDay: number;
  bannerText: string | null; greeting: string | null; illustrationUrl: string | null;
  palette: string; decorationsJson: string; isActive: number; priority: number;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DECOR_LABELS: Array<{ key: keyof SeasonalDecoration; label: string }> = [
  { key: "snowfall", label: "Snowfall" },
  { key: "lanterns", label: "Lanterns" },
  { key: "flags", label: "Flags" },
  { key: "lights", label: "String lights" },
  { key: "stars", label: "Stars" },
  { key: "moon", label: "Crescent moon" },
];

export function CmsSeasonalManager({ initialThemes }: { initialThemes: ThemeRow[] }) {
  const [themes, setThemes] = useState<ThemeRow[]>(initialThemes);
  const [busyId, setBusyId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/seasonal", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setThemes(data.themes ?? []);
    }
  }, []);

  const toggleActive = async (t: ThemeRow, next: boolean) => {
    setBusyId(t.id);
    const res = await fetch("/api/admin/seasonal", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, isActive: next }),
    });
    setBusyId(null);
    if (res.ok) {
      toast.success(next ? `${t.name} activated` : `${t.name} deactivated`);
      await refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error ?? "Update failed");
    }
  };

  const saveDates = async (t: ThemeRow) => {
    setBusyId(t.id);
    const res = await fetch("/api/admin/seasonal", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: t.id,
        startMonth: t.startMonth, startDay: t.startDay,
        endMonth: t.endMonth, endDay: t.endDay,
        bannerText: t.bannerText,
      }),
    });
    setBusyId(null);
    if (res.ok) {
      toast.success(`${t.name} schedule saved (PKT)`);
      await refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error ?? "Save failed");
    }
  };

  const toggleDecoration = async (t: ThemeRow, key: keyof SeasonalDecoration) => {
    let decorations: SeasonalDecoration = {};
    try { decorations = JSON.parse(t.decorationsJson || "{}"); } catch {}
    const next = { ...decorations, [key]: !decorations[key] };
    setThemes((prev) => prev.map((x) => (x.id === t.id ? { ...x, decorationsJson: JSON.stringify(next) } : x)));
    const res = await fetch("/api/admin/seasonal", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, decorations: next }),
    });
    if (!res.ok) toast.error("Decoration update failed");
  };

  const liveCount = themes.filter((t) => t.isActive).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
        <CalendarHeart className="h-5 w-5 text-emerald-600" aria-hidden />
        <p className="text-sm text-muted-foreground flex-1">
          Themes activate automatically in <strong>Asia/Karachi (PKT)</strong> on their scheduled dates.
          Peak-priority theme wins on overlaps. Islamic dates: set the exact Gregorian window each year
          from official announcements, then activate.
        </p>
        <Badge variant={liveCount > 0 ? "default" : "secondary"}>{liveCount} active now</Badge>
        <Button variant="outline" size="sm" onClick={refresh} aria-label="Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="h-[600px] rounded-xl border">
        <div className="grid gap-4 p-4 md:grid-cols-2">
          {themes.map((t) => {
            let decorations: SeasonalDecoration = {};
            try { decorations = JSON.parse(t.decorationsJson || "{}"); } catch {}
            return (
              <div key={t.id} className="rounded-xl border bg-card p-4">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">{t.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {t.occasionType} · priority {t.priority}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {busyId === t.id && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden />}
                    <Switch
                      checked={Boolean(t.isActive)}
                      onCheckedChange={(v) => toggleActive(t, v)}
                      aria-label={`${t.isActive ? "Deactivate" : "Activate"} ${t.name}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div>
                    <Label className="text-[10px] text-muted-foreground">From</Label>
                    <div className="flex items-center gap-1">
                      <select
                        className="w-full rounded border bg-background px-1 py-1"
                        value={t.startMonth}
                        onChange={(e) => setThemes((p) => p.map((x) => x.id === t.id ? { ...x, startMonth: Number(e.target.value) } : x))}
                        aria-label={`${t.name} start month`}
                      >
                        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                      </select>
                      <Input
                        type="number" min={1} max={31} className="h-8 w-14 px-1"
                        value={t.startDay}
                        onChange={(e) => setThemes((p) => p.map((x) => x.id === t.id ? { ...x, startDay: Number(e.target.value) } : x))}
                        aria-label={`${t.name} start day`}
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-[10px] text-muted-foreground">To</Label>
                    <div className="flex items-center gap-1">
                      <select
                        className="w-full rounded border bg-background px-1 py-1"
                        value={t.endMonth}
                        onChange={(e) => setThemes((p) => p.map((x) => x.id === t.id ? { ...x, endMonth: Number(e.target.value) } : x))}
                        aria-label={`${t.name} end month`}
                      >
                        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                      </select>
                      <Input
                        type="number" min={1} max={31} className="h-8 w-14 px-1"
                        value={t.endDay}
                        onChange={(e) => setThemes((p) => p.map((x) => x.id === t.id ? { ...x, endDay: Number(e.target.value) } : x))}
                        aria-label={`${t.name} end day`}
                      />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-[10px] text-muted-foreground">Banner text</Label>
                    <div className="flex items-center gap-1">
                      <Input
                        className="h-8 flex-1" value={t.bannerText ?? ""}
                        onChange={(e) => setThemes((p) => p.map((x) => x.id === t.id ? { ...x, bannerText: e.target.value } : x))}
                        aria-label={`${t.name} banner text`}
                      />
                      <Button size="sm" variant="outline" className="h-8" onClick={() => saveDates(t)}>
                        Save
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {DECOR_LABELS.map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => toggleDecoration(t, key)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                        decorations[key]
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700"
                          : "border-muted-foreground/25 text-muted-foreground hover:border-emerald-500/40"
                      }`}
                      aria-pressed={Boolean(decorations[key])}
                    >
                      <Sparkles className="mr-1 inline h-3 w-3" aria-hidden />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
