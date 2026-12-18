"use client";

/**
 * Events manager - list with published/featured toggles, create/edit dialog, delete.
 */
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, Loader2, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AdminDate, EmptyState } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type AdminEvent = {
  id: string;
  title: string;
  description: string;
  category: string;
  startsAt: string | Date;
  endsAt: string | Date | null;
  location: string | null;
  coverUrl: string | null;
  isPublished: boolean;
  isFeatured: boolean;
};

const CATEGORIES = ["Campus", "Clinical", "Academic", "Community", "Sports"] as const;

type FormState = {
  title: string;
  description: string;
  category: string;
  startsAt: string;
  endsAt: string;
  location: string;
  coverUrl: string;
  isPublished: boolean;
  isFeatured: boolean;
};

function toLocalInput(d: Date | string | null): string {
  if (!d) return "";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  // Local timezone, datetime-local format
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  category: "Campus",
  startsAt: toLocalInput(new Date()),
  endsAt: "",
  location: "",
  coverUrl: "",
  isPublished: true,
  isFeatured: false,
};

export function EventsManager({
  initialEvents,
  canManage,
}: {
  initialEvents: AdminEvent[];
  canManage: boolean;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminEvent[]>(initialEvents);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminEvent | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((e) => `${e.title} ${e.description} ${e.category} ${e.location ?? ""}`.toLowerCase().includes(q));
  }, [items, query]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, startsAt: toLocalInput(new Date()) });
    setDialogOpen(true);
  }

  function openEdit(e: AdminEvent) {
    setEditing(e);
    setForm({
      title: e.title,
      description: e.description,
      category: e.category,
      startsAt: toLocalInput(e.startsAt),
      endsAt: toLocalInput(e.endsAt),
      location: e.location ?? "",
      coverUrl: e.coverUrl ?? "",
      isPublished: e.isPublished,
      isFeatured: e.isFeatured,
    });
    setDialogOpen(true);
  }

  async function save() {
    setSaving(true);
    try {
      const url = editing ? `/api/admin/events/${editing.id}` : "/api/admin/events";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => null)) as
        | { event?: AdminEvent; error?: string }
        | null;
      if (!res.ok || !data?.event) {
        toast({ title: "Save failed", description: data?.error ?? "Could not save event.", variant: "destructive" });
        return;
      }
      const saved = data.event;
      setItems((prev) =>
        editing ? prev.map((e) => (e.id === saved.id ? saved : e)) : [saved, ...prev]
      );
      setDialogOpen(false);
      toast({ title: editing ? "Event updated" : "Event created", description: saved.title });
    } finally {
      setSaving(false);
    }
  }

  async function toggleField(e: AdminEvent, field: "isPublished" | "isFeatured", value: boolean) {
    const res = await fetch(`/api/admin/events/${e.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    const data = (await res.json().catch(() => null)) as
      | { event?: AdminEvent; error?: string }
      | null;
    if (!res.ok || !data?.event) {
      toast({ title: "Update failed", description: data?.error ?? "Could not update.", variant: "destructive" });
      return;
    }
    setItems((prev) => prev.map((x) => (x.id === e.id ? data.event! : x)));
    toast({
      title:
        field === "isPublished"
          ? value
            ? "Published"
            : "Unpublished"
          : value
            ? "Marked featured"
            : "Removed from featured",
      description: e.title,
    });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/events/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        toast({ title: "Delete failed", description: data?.error ?? "Could not delete.", variant: "destructive" });
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast({ title: "Event deleted", description: deleteTarget.title });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono-label text-muted-foreground">Campus calendar</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Events</h2>
          </div>
          {canManage ? (
            <Button onClick={openCreate} className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90">
              <Plus className="size-4" /> New event
            </Button>
          ) : (
            <p className="rounded-full border border-gold/40 bg-gold-soft px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
              Read-only. Editing restricted
            </p>
          )}
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events…"
            aria-label="Search events"
            className="h-9 rounded-full pl-9"
          />
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <Card className="rounded-2xl py-0">
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<CalendarDays />}
                  title={query ? "No events match your search" : "No events scheduled"}
                  description={
                    query
                      ? "Try a different search term."
                      : "Add an event to publish on the campus calendar."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[560px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Event</TableHead>
                      <TableHead className="hidden md:table-cell">Category</TableHead>
                      <TableHead className="hidden sm:table-cell">Starts</TableHead>
                      <TableHead className="hidden lg:table-cell">Location</TableHead>
                      <TableHead>Featured</TableHead>
                      <TableHead>Published</TableHead>
                      {canManage ? <TableHead className="w-24 pr-5 text-right">Actions</TableHead> : null}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((e) => (
                      <motion.tr
                        key={e.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="border-b transition-colors hover:bg-muted/40"
                      >
                        <TableCell className="max-w-md pl-5">
                          <span className="flex items-start gap-1.5 font-medium leading-snug">
                            {e.isFeatured ? <Star className="mt-0.5 size-3.5 shrink-0 text-gold" /> : null}
                            {e.title}
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{e.description}</span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <Badge variant="secondary">{e.category}</Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <AdminDate date={e.startsAt} withTime />
                        </TableCell>
                        <TableCell className="hidden max-w-[180px] truncate lg:table-cell">
                          {e.location ?? "-"}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={e.isFeatured}
                            onCheckedChange={(v) => toggleField(e, "isFeatured", v)}
                            disabled={!canManage}
                            aria-label={`Featured ${e.title}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={e.isPublished}
                            onCheckedChange={(v) => toggleField(e, "isPublished", v)}
                            disabled={!canManage}
                            aria-label={`Publish ${e.title}`}
                          />
                        </TableCell>
                        {canManage ? (
                          <TableCell className="pr-5">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEdit(e)}
                                aria-label={`Edit ${e.title}`}
                                className="size-8 text-muted-foreground hover:text-foreground"
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteTarget(e)}
                                aria-label={`Delete ${e.title}`}
                                className="size-8 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        ) : null}
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </FadeIn>

      {/* Create / edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[88vh] max-w-lg overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? "Edit event" : "New event"}</DialogTitle>
            <DialogDescription>
              {editing ? "Changes go live immediately if published." : "Add a campus, clinical or community event."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ev-title">Title</Label>
              <Input
                id="ev-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                maxLength={160}
                placeholder="e.g. Capping Ceremony 2026"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ev-desc">Description</Label>
              <Textarea
                id="ev-desc"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={4}
                maxLength={4000}
                placeholder="Brief write-up of the event…"
                className="resize-none"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger aria-label="Category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ev-location">Location</Label>
                <Input
                  id="ev-location"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  maxLength={200}
                  placeholder="Campus auditorium"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ev-start">Starts at</Label>
                <Input
                  id="ev-start"
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ev-end">Ends at (optional)</Label>
                <Input
                  id="ev-end"
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ev-cover">Cover image URL</Label>
              <Input
                id="ev-cover"
                value={form.coverUrl}
                onChange={(e) => setForm((f) => ({ ...f, coverUrl: e.target.value }))}
                placeholder="/real-assets/events/your-image.jpg"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5">
                <span className="text-sm font-medium">Featured</span>
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))}
                  aria-label="Featured"
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5">
                <span className="text-sm font-medium">Published</span>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, isPublished: v }))}
                  aria-label="Published"
                />
              </label>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="rounded-full">
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={saving || form.title.trim().length < 3 || form.startsAt === ""}
              className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              {editing ? "Save changes" : "Create event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.title}” will be removed permanently. The deletion is recorded in the audit log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void confirmDelete();
              }}
              disabled={deleting}
              className="rounded-full bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />} Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
