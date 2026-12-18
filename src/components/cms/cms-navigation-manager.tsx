"use client";

/**
 * CMS — Navigation editor.
 * Header: show/hide + reorder the top-level menus.
 * Footer: full CRUD for custom quick links.
 */
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Menu,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

export type NavHeaderRow = { label: string; isVisible: boolean; sortOrder: number };
export type NavFooterRow = { id: string; label: string; href: string; isVisible: boolean; sortOrder: number };

export function CmsNavigationManager({
  initialHeader,
  initialFooter,
}: {
  initialHeader: NavHeaderRow[];
  initialFooter: NavFooterRow[];
}) {
  const [header, setHeader] = useState<NavHeaderRow[]>(initialHeader);
  const [footer, setFooter] = useState<NavFooterRow[]>(initialFooter);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const [newHref, setNewHref] = useState("");
  const [creating, setCreating] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/cms/nav-items", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setHeader(data.header ?? []);
      setFooter(data.footer ?? []);
    }
  }, []);

  const patch = async (id: string, body: Record<string, unknown>, okMsg: string) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/cms/nav-items", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(okMsg);
        setHeader(data.header ?? []);
        setFooter(data.footer ?? []);
      } else {
        toast.error(data.error ?? "Update failed");
      }
    } finally {
      setBusyId(null);
    }
  };

  const createFooterLink = async () => {
    if (!newLabel.trim() || !newHref.trim()) {
      toast.error("Both label and URL are required.");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/cms/nav-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newLabel.trim(), href: newHref.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success("Footer link added");
        setFooter(data.footer ?? []);
        setNewLabel("");
        setNewHref("");
      } else {
        toast.error(data.error ?? "Could not add link");
      }
    } finally {
      setCreating(false);
    }
  };

  const deleteFooterLink = async (row: NavFooterRow) => {
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/cms/nav-items?id=${encodeURIComponent(row.id)}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success(`Removed “${row.label}”`);
        setFooter(data.footer ?? []);
      } else {
        toast.error(data.error ?? "Delete failed");
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Header menus ─────────────────────────────────────────── */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
          <Menu className="h-5 w-5 text-emerald-600" aria-hidden />
          <p className="flex-1 text-sm text-muted-foreground">
            Top-level header menus. Hiding a menu removes it (and its dropdown) from the public header; ordering applies
            to the visible menus.
          </p>
          <Badge variant="secondary">{header.filter((h) => h.isVisible).length}/{header.length} visible</Badge>
          <Button variant="outline" size="sm" onClick={() => void refresh()} aria-label="Refresh navigation">
            <RefreshCw className="h-4 w-4" aria-hidden />
            Refresh
          </Button>
        </div>
        <ScrollArea className="h-[260px] rounded-xl border">
          <ol className="divide-y">
            {header.map((h, i) => (
              <li key={h.label} className="flex items-center gap-3 p-3">
                <span className="w-7 shrink-0 text-center font-mono text-xs text-muted-foreground">{i + 1}</span>
                <p className="min-w-0 flex-1 truncate text-sm font-semibold">{h.label}</p>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={i === 0 || busyId === h.label}
                    onClick={() => void patch(h.label, { move: "up" }, `${h.label} moved up`)}
                    aria-label={`Move ${h.label} up`}
                  >
                    <ChevronUp className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={i === header.length - 1 || busyId === h.label}
                    onClick={() => void patch(h.label, { move: "down" }, `${h.label} moved down`)}
                    aria-label={`Move ${h.label} down`}
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden />
                  </Button>
                  <div className="mx-1.5" aria-hidden>
                    {h.isVisible ? (
                      <Eye className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <Switch
                    checked={h.isVisible}
                    disabled={busyId === h.label}
                    onCheckedChange={(next) =>
                      void patch(h.label, { isVisible: next }, next ? `${h.label} shown` : `${h.label} hidden`)
                    }
                    aria-label={`Toggle ${h.label}`}
                  />
                </div>
              </li>
            ))}
          </ol>
        </ScrollArea>
      </section>

      {/* ── Footer custom links ──────────────────────────────────── */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
          <Link2 className="h-5 w-5 text-emerald-600" aria-hidden />
          <p className="flex-1 text-sm text-muted-foreground">
            Custom footer links appear in the “Explore” block of the public footer — perfect for welfare hub, school
            site or campaign pages.
          </p>
          <Badge variant="secondary">{footer.length} links</Badge>
        </div>

        <div className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="footer-label">Label</Label>
            <Input
              id="footer-label"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="e.g. One Nation Pakistan"
              maxLength={80}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="footer-href">URL</Label>
            <Input
              id="footer-href"
              value={newHref}
              onChange={(e) => setNewHref(e.target.value)}
              placeholder="https://… or /welfare"
              maxLength={300}
            />
          </div>
          <Button onClick={() => void createFooterLink()} disabled={creating} className="h-10">
            {creating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
            Add link
          </Button>
        </div>

        <ScrollArea className="h-[240px] rounded-xl border">
          {footer.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No custom footer links yet — add the first one above.
            </p>
          ) : (
            <ol className="divide-y">
              {footer.map((f, i) => (
                <li key={f.id} className="flex items-center gap-3 p-3">
                  <span className="w-7 shrink-0 text-center font-mono text-xs text-muted-foreground">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{f.label}</p>
                    <p className="flex items-center gap-1 truncate font-mono text-[10px] text-muted-foreground">
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden />
                      {f.href}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={i === 0 || busyId === f.id}
                      onClick={() => void patch(f.id, { move: "up" }, `${f.label} moved up`)}
                      aria-label={`Move ${f.label} up`}
                    >
                      <ChevronUp className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={i === footer.length - 1 || busyId === f.id}
                      onClick={() => void patch(f.id, { move: "down" }, `${f.label} moved down`)}
                      aria-label={`Move ${f.label} down`}
                    >
                      <ChevronDown className="h-4 w-4" aria-hidden />
                    </Button>
                    <Switch
                      checked={f.isVisible}
                      disabled={busyId === f.id}
                      onCheckedChange={(next) =>
                        void patch(f.id, { isVisible: next }, next ? `${f.label} shown` : `${f.label} hidden`)
                      }
                      aria-label={`Toggle ${f.label}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      disabled={busyId === f.id}
                      onClick={() => void deleteFooterLink(f)}
                      aria-label={`Delete ${f.label}`}
                    >
                      {busyId === f.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden />
                      )}
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </ScrollArea>
      </section>
    </div>
  );
}
