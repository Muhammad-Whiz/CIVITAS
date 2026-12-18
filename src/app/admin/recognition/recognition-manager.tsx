"use client";

/**
 * Recognition & affiliations management - publish toggles per entry.
 * The public Recognition band reads these records live.
 */
import { useMemo, useState } from "react";
import { ExternalLink, Search, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { AdminDate, EmptyState, initialsOf } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";
import { cn } from "@/lib/utils";

export type AdminRecognition = {
  id: string;
  name: string;
  shortName: string;
  category: string;
  relationshipType: string;
  description: string;
  detail: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  verifiedAt: string | Date | null;
  sortOrder: number;
  isPublished: boolean;
};

const CATEGORY_STYLE: Record<string, string> = {
  DEGREE_AFFILIATION: "border-gold/40 bg-gold-soft text-amber-900 dark:text-amber-200",
  REGULATORY: "border-teal-600/30 bg-teal-100 text-teal-800 dark:border-teal-400/30 dark:bg-teal-950 dark:text-teal-300",
  CLINICAL: "border-pine/40 bg-pine/10 text-pine dark:border-pine/60 dark:bg-pine/30 dark:text-parchment",
  COMMUNITY: "border-border bg-secondary text-secondary-foreground",
};

const CATEGORY_LABEL: Record<string, string> = {
  DEGREE_AFFILIATION: "Degree Affiliation",
  REGULATORY: "Regulatory",
  CLINICAL: "Clinical Partner",
  COMMUNITY: "Community",
};

export function RecognitionManager({ recognitions }: { recognitions: AdminRecognition[] }) {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminRecognition[]>(recognitions);
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((r) => `${r.name} ${r.shortName} ${r.description} ${r.category}`.toLowerCase().includes(q));
  }, [items, query]);

  const publishedCount = items.filter((r) => r.isPublished).length;

  async function toggle(r: AdminRecognition, value: boolean) {
    setPendingId(r.id);
    try {
      const res = await fetch(`/api/admin/recognition/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: value }),
      });
      const data = (await res.json().catch(() => null)) as
        | { recognition?: AdminRecognition; error?: string }
        | null;
      if (!res.ok || !data?.recognition) {
        toast({ title: "Update failed", description: data?.error ?? "Could not update.", variant: "destructive" });
        return;
      }
      setItems((prev) => prev.map((x) => (x.id === r.id ? data.recognition! : x)));
      toast({
        title: value ? `${r.shortName} published` : `${r.shortName} hidden`,
        description: value
          ? "Now visible on the public Recognition band."
          : "Hidden from the public site. The record is kept.",
      });
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Affiliations · Accreditations · Partners</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Recognition</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {items.length} records · {publishedCount} published on the public site
            </p>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search organisations…"
              aria-label="Search recognition entries"
              className="h-9 rounded-full pl-9"
            />
          </div>
        </div>
      </FadeIn>

      {filtered.length === 0 ? (
        <FadeIn delay={0.05}>
          <EmptyState
            title={query ? "No organisations match your search" : "No recognition records yet"}
            description={query ? "Try a different search term." : "Add affiliations and partners to display them on the public site."}
          />
        </FadeIn>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filtered.map((r, i) => (
            <FadeIn key={r.id} delay={Math.min(i * 0.04, 0.3)}>
              <Card className={cn("rounded-2xl transition-opacity", !r.isPublished && "opacity-70")}>
                <CardContent className="flex gap-4 p-5">
                  <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-pine/5 text-sm font-bold text-pine dark:bg-pine/40 dark:text-parchment">
                    {r.logoUrl ? (
                      <img src={r.logoUrl} alt={`${r.shortName} logo`} className="size-full object-cover" />
                    ) : (
                      initialsOf(r.name)
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-[15px] font-semibold">{r.name}</p>
                      <Badge variant="outline" className={cn(CATEGORY_STYLE[r.category] ?? CATEGORY_STYLE.COMMUNITY)}>
                        {CATEGORY_LABEL[r.category] ?? r.category}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono-label text-muted-foreground">{r.relationshipType}</p>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{r.description}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="size-3" /> Verified{" "}
                        {r.verifiedAt ? <AdminDate date={r.verifiedAt} /> : "-"}
                      </span>
                      {r.websiteUrl ? (
                        <a
                          href={r.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline"
                        >
                          <ExternalLink className="size-3" /> {r.websiteUrl.replace(/^https?:\/\//, "")}
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-center gap-1.5 pl-2">
                    <Switch
                      checked={r.isPublished}
                      onCheckedChange={(v) => toggle(r, v)}
                      disabled={pendingId === r.id}
                      aria-label={`${r.isPublished ? "Hide" : "Publish"} ${r.name}`}
                    />
                    <span className="font-mono-label text-muted-foreground">{r.isPublished ? "Live" : "Hidden"}</span>
                  </div>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}
