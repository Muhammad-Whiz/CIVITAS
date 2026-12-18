"use client";

/**
 * CMS — Homepage sections manager.
 * Reorder (move up/down) and show/hide each homepage section.
 * Changes are live on the public homepage immediately (revalidate on visit).
 */
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronDown, ChevronUp, Eye, EyeOff, LayoutDashboard, Loader2, RefreshCw } from "lucide-react";

export type HomepageSectionRow = {
  key: string;
  label: string;
  sortOrder: number;
  isVisible: boolean;
};

export function CmsHomepageSectionsManager({ initialSections }: { initialSections: HomepageSectionRow[] }) {
  const [sections, setSections] = useState<HomepageSectionRow[]>(initialSections);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/cms/homepage-sections", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setSections(data.sections ?? []);
    }
  }, []);

  const patch = async (key: string, body: { isVisible?: boolean; move?: "up" | "down" }, okMsg: string) => {
    setBusyKey(key);
    try {
      const res = await fetch("/api/cms/homepage-sections", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, ...body }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(okMsg);
        if (data.sections) setSections(data.sections);
        else await refresh();
      } else {
        toast.error(data.error ?? "Update failed");
      }
    } finally {
      setBusyKey(null);
    }
  };

  const visibleCount = sections.filter((s) => s.isVisible).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
        <LayoutDashboard className="h-5 w-5 text-emerald-600" aria-hidden />
        <p className="flex-1 text-sm text-muted-foreground">
          Drag-free ordering: use the arrows to reorder sections; the toggle hides a section from the public homepage.
          Hidden sections are skipped entirely — nothing renders, nothing loads.
        </p>
        <Badge variant="secondary" className="shrink-0">
          {visibleCount}/{sections.length} visible
        </Badge>
        <Button variant="outline" size="sm" onClick={() => void refresh()} aria-label="Refresh sections">
          <RefreshCw className="h-4 w-4" aria-hidden />
          Refresh
        </Button>
      </div>

      <ScrollArea className="h-[560px] rounded-xl border">
        <ol className="divide-y">
          {sections.map((s, i) => (
            <li key={s.key} className="flex items-center gap-3 p-4">
              <span className="w-8 shrink-0 text-center font-mono text-xs text-muted-foreground">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{s.label}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{s.key}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  disabled={i === 0 || busyKey === s.key}
                  onClick={() => void patch(s.key, { move: "up" }, `${s.label} moved up`)}
                  aria-label={`Move ${s.label} up`}
                >
                  <ChevronUp className="h-4 w-4" aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  disabled={i === sections.length - 1 || busyKey === s.key}
                  onClick={() => void patch(s.key, { move: "down" }, `${s.label} moved down`)}
                  aria-label={`Move ${s.label} down`}
                >
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </Button>

                <div className="mx-2 hidden items-center gap-1.5 sm:flex" aria-hidden>
                  {s.isVisible ? (
                    <Eye className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <Switch
                  checked={s.isVisible}
                  disabled={busyKey === s.key}
                  onCheckedChange={(next) =>
                    void patch(s.key, { isVisible: next }, next ? `${s.label} shown` : `${s.label} hidden`)
                  }
                  aria-label={`Toggle ${s.label} visibility`}
                />

                {busyKey === s.key && (
                  <Loader2 className="ml-1 h-4 w-4 animate-spin text-muted-foreground" aria-hidden />
                )}
              </div>
            </li>
          ))}
        </ol>
      </ScrollArea>
    </div>
  );
}
