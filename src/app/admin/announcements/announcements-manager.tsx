"use client";

/**
 * Announcements CRUD - list with inline publish toggle, create/edit dialog,
 * delete confirmation. Audience + category + pinning per spec.
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Pencil, Pin, Plus, Search, Trash2 } from "lucide-react";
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
import {
  ANNOUNCEMENT_AUDIENCES,
  ANNOUNCEMENT_CATEGORIES,
  AdminDate,
  AudienceBadge,
  EmptyState,
} from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type AdminAnnouncement = {
  id: string;
  title: string;
  body: string;
  audience: string;
  category: string;
  isPinned: boolean;
  isPublished: boolean;
  publishedAt: string | Date;
};

type FormState = {
  title: string;
  body: string;
  audience: string;
  category: string;
  isPinned: boolean;
  isPublished: boolean;
};

const EMPTY_FORM: FormState = {
  title: "",
  body: "",
  audience: "ALL",
  category: "General",
  isPinned: false,
  isPublished: true,
};

export function AnnouncementsManager({
  initialAnnouncements,
  canManage,
  openNewOnMount,
}: {
  initialAnnouncements: AdminAnnouncement[];
  canManage: boolean;
  openNewOnMount: boolean;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminAnnouncement[]>(initialAnnouncements);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminAnnouncement | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminAnnouncement | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (openNewOnMount && canManage) {
      setEditing(null);
      setForm(EMPTY_FORM);
      setDialogOpen(true);
    }
  }, [openNewOnMount, canManage]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((a) => `${a.title} ${a.body} ${a.category} ${a.audience}`.toLowerCase().includes(q));
  }, [items, query]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(a: AdminAnnouncement) {
    setEditing(a);
    setForm({ title: a.title, body: a.body, audience: a.audience, category: a.category, isPinned: a.isPinned, isPublished: a.isPublished });
    setDialogOpen(true);
  }

  async function save() {
    setSaving(true);
    try {
      const url = editing ? `/api/admin/announcements/${editing.id}` : "/api/admin/announcements";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => null)) as
        | { announcement?: AdminAnnouncement; error?: string }
        | null;
      if (!res.ok || !data?.announcement) {
        toast({ title: "Save failed", description: data?.error ?? "Invalid announcement data.", variant: "destructive" });
        return;
      }
      const saved = data.announcement;
      setItems((prev) =>
        editing ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev]
      );
      setDialogOpen(false);
      toast({ title: editing ? "Announcement updated" : "Announcement posted", description: saved.title });
    } finally {
      setSaving(false);
    }
  }

  async function toggleField(a: AdminAnnouncement, field: "isPublished" | "isPinned", value: boolean) {
    const res = await fetch(`/api/admin/announcements/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    const data = (await res.json().catch(() => null)) as
      | { announcement?: AdminAnnouncement; error?: string }
      | null;
    if (!res.ok || !data?.announcement) {
      toast({ title: "Update failed", description: data?.error ?? "Could not update.", variant: "destructive" });
      return;
    }
    setItems((prev) => prev.map((x) => (x.id === a.id ? data.announcement! : x)));
    toast({
      title: field === "isPublished" ? (value ? "Published" : "Unpublished") : value ? "Pinned" : "Unpinned",
      description: a.title,
    });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/announcements/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        toast({ title: "Delete failed", description: data?.error ?? "Could not delete.", variant: "destructive" });
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast({ title: "Announcement deleted", description: deleteTarget.title });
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
            <p className="font-mono-label text-muted-foreground">Institutional messaging</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Announcements</h2>
          </div>
          {canManage ? (
            <Button onClick={openCreate} className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90">
              <Plus className="size-4" /> New announcement
            </Button>
          ) : (
            <p className="rounded-full border border-gold/40 bg-gold-soft px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
              Read-only. Editing restricted to authorised roles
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
            placeholder="Search announcements…"
            aria-label="Search announcements"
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
                  title={query ? "No announcements match your search" : "No announcements yet"}
                  description={
                    query
                      ? "Try a different search term."
                      : "Post the first announcement. The public site, student portal and staff console read from here."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[560px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Announcement</TableHead>
                      <TableHead className="hidden md:table-cell">Audience</TableHead>
                      <TableHead className="hidden lg:table-cell">Category</TableHead>
                      <TableHead className="hidden sm:table-cell">Date</TableHead>
                      <TableHead>Pinned</TableHead>
                      <TableHead>Published</TableHead>
                      {canManage ? <TableHead className="w-24 pr-5 text-right">Actions</TableHead> : null}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((a) => (
                      <motion.tr
                        key={a.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="border-b transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted"
                      >
                        <TableCell className="max-w-md pl-5">
                          <span className="flex items-start gap-1.5 font-medium leading-snug">
                            {a.isPinned ? <Pin className="mt-0.5 size-3.5 shrink-0 text-gold" /> : null}
                            {a.title}
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{a.body}</span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <AudienceBadge audience={a.audience} />
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <Badge variant="secondary">{a.category}</Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <AdminDate date={a.publishedAt} />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={a.isPinned}
                            onCheckedChange={(v) => toggleField(a, "isPinned", v)}
                            disabled={!canManage}
                            aria-label={`Pin ${a.title}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={a.isPublished}
                            onCheckedChange={(v) => toggleField(a, "isPublished", v)}
                            disabled={!canManage}
                            aria-label={`Publish ${a.title}`}
                          />
                        </TableCell>
                        {canManage ? (
                          <TableCell className="pr-5">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEdit(a)}
                                aria-label={`Edit ${a.title}`}
                                className="size-8 text-muted-foreground hover:text-foreground"
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteTarget(a)}
                                aria-label={`Delete ${a.title}`}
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
        <DialogContent className="max-h-[88vh] max-w-lg overflow-y-auto rounded-2xl sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? "Edit announcement" : "New announcement"}</DialogTitle>
            <DialogDescription>
              {editing ? "Changes go live immediately for the selected audience." : "Publish to the public site, students or staff."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ann-title">Title</Label>
              <Input
                id="ann-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                maxLength={160}
                placeholder="e.g. Skill lab schedule, week of 12 May"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ann-body">Body</Label>
              <Textarea
                id="ann-body"
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                maxLength={4000}
                rows={5}
                placeholder="Full text shown to the audience…"
                className="resize-none"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Audience</Label>
                <Select value={form.audience} onValueChange={(v) => setForm((f) => ({ ...f, audience: v }))}>
                  <SelectTrigger aria-label="Audience">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ANNOUNCEMENT_AUDIENCES.map((a) => (
                      <SelectItem key={a} value={a}>
                        {a}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                  <SelectTrigger aria-label="Category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ANNOUNCEMENT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5">
                <span className="text-sm font-medium">Pinned to top</span>
                <Switch
                  checked={form.isPinned}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, isPinned: v }))}
                  aria-label="Pin announcement"
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5">
                <span className="text-sm font-medium">Published</span>
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, isPublished: v }))}
                  aria-label="Publish announcement"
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
              disabled={saving || form.title.trim().length < 3 || form.body.trim().length < 3}
              className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              {editing ? "Save changes" : "Post announcement"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this announcement?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.title}” will be removed permanently for every audience. The deletion is recorded in the audit log.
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
