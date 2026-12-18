"use client";

/**
 * Documents manager - institutional document library (prospects, fee tables, etc).
 * List with published toggle, create/edit dialog, delete.
 */
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { AdminDate, EmptyState } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type AdminDocument = {
  id: string;
  title: string;
  category: string;
  version: string;
  fileUrl: string | null;
  fileType: string | null;
  visibility: string;
  isPublished: boolean;
  uploadedBy: string | null;
  publishedAt: string | Date;
};

const CATEGORIES = [
  "PROSPECTUS",
  "ADMISSIONS",
  "FEES",
  "CRITERIA",
  "ACADEMIC_CALENDAR",
  "POLICIES",
  "FORMS",
  "NOTICES",
  "SYLLABUS",
] as const;

const VISIBILITIES = ["PUBLIC", "REGISTERED", "STAFF"] as const;
const FILE_TYPES = ["PDF", "DOC", "DOCX", "XLS", "XLSX", "PPT", "IMAGE", "LINK"] as const;

type FormState = {
  title: string;
  category: string;
  version: string;
  fileUrl: string;
  fileType: string;
  visibility: string;
  isPublished: boolean;
};

const EMPTY_FORM: FormState = {
  title: "",
  category: "NOTICES",
  version: "1.0",
  fileUrl: "",
  fileType: "PDF",
  visibility: "PUBLIC",
  isPublished: true,
};

const VISIBILITY_BADGES: Record<string, string> = {
  PUBLIC: "border-green-600/30 bg-green-100 text-green-800 dark:border-green-400/30 dark:bg-green-950 dark:text-green-300",
  REGISTERED: "border-teal-600/30 bg-teal-100 text-teal-800 dark:border-teal-400/30 dark:bg-teal-950 dark:text-teal-300",
  STAFF: "border-border bg-secondary text-secondary-foreground",
};

export function DocumentsManager({
  initialDocuments,
  canManage,
}: {
  initialDocuments: AdminDocument[];
  canManage: boolean;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminDocument[]>(initialDocuments);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminDocument | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminDocument | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((d) => `${d.title} ${d.category} ${d.visibility}`.toLowerCase().includes(q));
  }, [items, query]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(d: AdminDocument) {
    setEditing(d);
    setForm({
      title: d.title,
      category: d.category,
      version: d.version,
      fileUrl: d.fileUrl ?? "",
      fileType: d.fileType ?? "PDF",
      visibility: d.visibility,
      isPublished: d.isPublished,
    });
    setDialogOpen(true);
  }

  async function save() {
    setSaving(true);
    try {
      const url = editing ? `/api/admin/documents/${editing.id}` : "/api/admin/documents";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => null)) as
        | { document?: AdminDocument; error?: string }
        | null;
      if (!res.ok || !data?.document) {
        toast({ title: "Save failed", description: data?.error ?? "Could not save document.", variant: "destructive" });
        return;
      }
      const saved = data.document;
      setItems((prev) =>
        editing ? prev.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...prev]
      );
      setDialogOpen(false);
      toast({ title: editing ? "Document updated" : "Document added", description: saved.title });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(d: AdminDocument, value: boolean) {
    const res = await fetch(`/api/admin/documents/${d.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: value }),
    });
    const data = (await res.json().catch(() => null)) as
      | { document?: AdminDocument; error?: string }
      | null;
    if (!res.ok || !data?.document) {
      toast({ title: "Update failed", description: data?.error ?? "Could not update.", variant: "destructive" });
      return;
    }
    setItems((prev) => prev.map((x) => (x.id === d.id ? data.document! : x)));
    toast({ title: value ? "Document published" : "Document unpublished", description: d.title });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/documents/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        toast({ title: "Delete failed", description: data?.error ?? "Could not delete.", variant: "destructive" });
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast({ title: "Document deleted", description: deleteTarget.title });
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
            <p className="font-mono-label text-muted-foreground">Institutional library</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Documents</h2>
          </div>
          {canManage ? (
            <Button onClick={openCreate} className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90">
              <Plus className="size-4" /> Add document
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
            placeholder="Search documents…"
            aria-label="Search documents"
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
                  icon={<FileText />}
                  title={query ? "No documents match your search" : "No documents yet"}
                  description={
                    query
                      ? "Try a different search term."
                      : "Add prospectus, admission forms, fee tables or notices."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[560px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Title</TableHead>
                      <TableHead className="hidden md:table-cell">Category</TableHead>
                      <TableHead className="hidden sm:table-cell">Version</TableHead>
                      <TableHead className="hidden lg:table-cell">Visibility</TableHead>
                      <TableHead className="hidden sm:table-cell">Published</TableHead>
                      <TableHead>Live</TableHead>
                      {canManage ? <TableHead className="w-24 pr-5 text-right">Actions</TableHead> : null}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((d) => (
                      <motion.tr
                        key={d.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="border-b transition-colors hover:bg-muted/40"
                      >
                        <TableCell className="max-w-md pl-5">
                          <span className="font-medium leading-tight">{d.title}</span>
                          {d.fileUrl ? (
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">{d.fileUrl}</p>
                          ) : (
                            <p className="mt-0.5 text-xs text-muted-foreground">No file linked</p>
                          )}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <Badge variant="secondary" className="font-mono text-[10px]">
                            {d.category.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell font-mono text-xs tabular-nums">
                          v{d.version}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <Badge variant="outline" className={VISIBILITY_BADGES[d.visibility] ?? ""}>
                            {d.visibility}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <AdminDate date={d.publishedAt} />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={d.isPublished}
                            onCheckedChange={(v) => togglePublish(d, v)}
                            disabled={!canManage}
                            aria-label={`Publish ${d.title}`}
                          />
                        </TableCell>
                        {canManage ? (
                          <TableCell className="pr-5">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEdit(d)}
                                aria-label={`Edit ${d.title}`}
                                className="size-8 text-muted-foreground hover:text-foreground"
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteTarget(d)}
                                aria-label={`Delete ${d.title}`}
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
            <DialogTitle className="font-display">{editing ? "Edit document" : "Add document"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update the title, version, file or visibility." : "Publish a prospectus, form or notice to the public."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="doc-title">Title</Label>
              <Input
                id="doc-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                maxLength={200}
                placeholder="e.g. Admissions Prospectus 2026"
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
                        {c.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="doc-version">Version</Label>
                <Input
                  id="doc-version"
                  value={form.version}
                  onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
                  maxLength={20}
                  placeholder="1.0"
                />
              </div>
              <div className="space-y-1.5">
                <Label>File type</Label>
                <Select value={form.fileType} onValueChange={(v) => setForm((f) => ({ ...f, fileType: v }))}>
                  <SelectTrigger aria-label="File type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FILE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Visibility</Label>
                <Select value={form.visibility} onValueChange={(v) => setForm((f) => ({ ...f, visibility: v }))}>
                  <SelectTrigger aria-label="Visibility">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VISIBILITIES.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-url">File URL</Label>
              <Input
                id="doc-url"
                value={form.fileUrl}
                onChange={(e) => setForm((f) => ({ ...f, fileUrl: e.target.value }))}
                placeholder="/documents/prospectus-2026.pdf"
              />
              <p className="text-xs text-muted-foreground">
                Link to an existing asset. Empty URL documents are placeholders until a file is uploaded.
              </p>
            </div>
            <label className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5">
              <span className="text-sm font-medium">Published</span>
              <Switch
                checked={form.isPublished}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isPublished: v }))}
                aria-label="Published"
              />
            </label>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="rounded-full">
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={saving || form.title.trim().length < 3}
              className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              {editing ? "Save changes" : "Add document"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this document?</AlertDialogTitle>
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
