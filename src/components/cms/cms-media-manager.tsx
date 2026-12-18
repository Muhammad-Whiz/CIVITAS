"use client";

/**
 * Media Library Manager (spec §5.5)
 * Upload → validate → preview → organize → deliver.
 * Every asset gets a permanent /api/media/[id] URL that survives deploys.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ImagePlus, Loader2, Search, Trash2, Pencil, FileText, RefreshCw, FolderOpen, CheckCircle2,
} from "lucide-react";

export type MediaItem = {
  id: string; filename: string; url: string; folder: string; mimeType: string;
  sizeBytes: number; tags: string | null; altText: string | null; caption: string | null;
  usedIn: string | null; uploadedBy: string | null; uploadedAt: string;
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CmsMediaManager({ initialAssets }: { initialAssets: MediaItem[] }) {
  const [assets, setAssets] = useState<MediaItem[]>(initialAssets);
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<MediaItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<MediaItem | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const folders = useMemo(
    () => ["all", ...Array.from(new Set(assets.map((a) => a.folder))).sort()],
    [assets]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (folderFilter !== "all" && a.folder !== folderFilter) return false;
      if (!q) return true;
      return (
        a.filename.toLowerCase().includes(q) ||
        (a.tags ?? "").toLowerCase().includes(q) ||
        (a.altText ?? "").toLowerCase().includes(q)
      );
    });
  }, [assets, search, folderFilter]);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/media", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAssets(data.assets ?? []);
    }
  }, []);

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) return;
      setUploading(true);
      let okCount = 0;
      for (const file of list) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "general");
        try {
          const res = await fetch("/api/admin/media", { method: "POST", body: fd });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            okCount++;
          } else {
            toast.error(`${file.name}: ${data.error ?? "Upload failed"}`);
          }
        } catch {
          toast.error(`${file.name}: network error during upload`);
        }
      }
      if (okCount > 0) {
        toast.success(`${okCount} file${okCount > 1 ? "s" : ""} uploaded successfully`);
        await refresh();
      }
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [refresh]
  );

  const saveEdit = async () => {
    if (!editItem) return;
    setBusyId(editItem.id);
    const res = await fetch(`/api/admin/media/${editItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: editItem.filename,
        folder: editItem.folder,
        altText: editItem.altText,
        caption: editItem.caption,
        tags: editItem.tags,
      }),
    });
    setBusyId(null);
    if (res.ok) {
      toast.success("Asset updated");
      setEditItem(null);
      await refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error ?? "Update failed");
    }
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;
    setBusyId(deleteItem.id);
    const res = await fetch(`/api/admin/media/${deleteItem.id}`, { method: "DELETE" });
    setBusyId(null);
    if (res.ok) {
      toast.success("Asset deleted");
      setDeleteItem(null);
      await refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error ?? "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload dropzone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload media files"
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click(); }}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files); }}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver ? "border-emerald-500 bg-emerald-500/10" : "border-muted-foreground/25 hover:border-emerald-500/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
        />
        <div className="mx-auto flex max-w-md flex-col items-center gap-2">
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" aria-hidden />
          ) : (
            <ImagePlus className="h-8 w-8 text-muted-foreground" aria-hidden />
          )}
          <p className="text-sm font-medium">
            {uploading ? "Uploading…" : "Click or drop images / PDFs here"}
          </p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WEBP, GIF, PDF — up to 5 MB each. Files are validated and stored securely; URLs never break after deploys.
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename, tags, alt text…"
            className="pl-9"
            aria-label="Search media"
          />
        </div>
        <div className="flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-muted-foreground" aria-hidden />
          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            aria-label="Filter by folder"
          >
            {folders.map((f) => (
              <option key={f} value={f}>{f === "all" ? "All folders" : f}</option>
            ))}
          </select>
          <Button variant="outline" size="sm" onClick={refresh} aria-label="Refresh media list">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          No media yet. Upload your first image above — it will appear here with a permanent URL.
        </div>
      ) : (
        <ScrollArea className="h-[560px] rounded-xl border">
          <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((a) => (
              <figure key={a.id} className="group relative overflow-hidden rounded-lg border bg-card">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  {a.mimeType.startsWith("image/") ? (
                    <img src={a.url} alt={a.altText ?? a.filename} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <FileText className="h-10 w-10 text-muted-foreground" aria-hidden />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button size="icon" variant="secondary" aria-label={`Edit ${a.filename}`} onClick={() => setEditItem(a)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="destructive" aria-label={`Delete ${a.filename}`} onClick={() => setDeleteItem(a)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <figcaption className="space-y-1 p-2.5">
                  <p className="truncate text-xs font-medium" title={a.filename}>{a.filename}</p>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Badge variant="secondary" className="px-1 py-0">{a.folder}</Badge>
                    <span>{formatSize(a.sizeBytes)}</span>
                    {a.usedIn && (
                      <span className="inline-flex items-center gap-0.5 text-emerald-600">
                        <CheckCircle2 className="h-3 w-3" aria-hidden /> in use
                      </span>
                    )}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Edit dialog */}
      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit asset</DialogTitle>
            <DialogDescription>Update the filename, folder, alt text, caption and tags.</DialogDescription>
          </DialogHeader>
          {editItem && (
            <div className="grid gap-4 py-2">
              {editItem.mimeType.startsWith("image/") && (
                <img src={editItem.url} alt={editItem.altText ?? ""} className="max-h-44 w-full rounded-lg border object-contain" />
              )}
              <div className="grid gap-2">
                <Label htmlFor="m-filename">Filename</Label>
                <Input id="m-filename" value={editItem.filename}
                  onChange={(e) => setEditItem({ ...editItem, filename: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="m-folder">Folder</Label>
                  <Input id="m-folder" value={editItem.folder}
                    onChange={(e) => setEditItem({ ...editItem, folder: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="m-tags">Tags</Label>
                  <Input id="m-tags" value={editItem.tags ?? ""} placeholder="campus, lab"
                    onChange={(e) => setEditItem({ ...editItem, tags: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-alt">Alt text (accessibility)</Label>
                <Input id="m-alt" value={editItem.altText ?? ""} placeholder="Describe the image for screen readers"
                  onChange={(e) => setEditItem({ ...editItem, altText: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="m-caption">Caption</Label>
                <Input id="m-caption" value={editItem.caption ?? ""} placeholder="Optional caption"
                  onChange={(e) => setEditItem({ ...editItem, caption: e.target.value })} />
              </div>
              <div className="rounded-md bg-muted p-2 text-xs text-muted-foreground">
                Permanent URL: <code className="break-all">{editItem.url}</code>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditItem(null)}>Cancel</Button>
            <Button onClick={saveEdit} disabled={busyId === editItem?.id}>
              {busyId === editItem?.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteItem} onOpenChange={(o) => !o && setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this asset?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteItem?.usedIn
                ? `This asset is marked as used in: ${deleteItem.usedIn}. Deleting it may break that content.`
                : `"${deleteItem?.filename}" will be permanently removed. This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDelete}>
              {busyId === deleteItem?.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : "Delete permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
