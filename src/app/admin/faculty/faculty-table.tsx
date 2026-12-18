"use client";

/**
 * Faculty list - table with active toggle, edit link, delete.
 * Search + department filter inline. Re-fetches on mutation.
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { AdminDate, EmptyState } from "@/components/admin/ui-bits";
import { FadeIn } from "@/components/admin/motion-bits";

export type AdminFaculty = {
  id: string;
  name: string;
  designation: string;
  department: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  sortOrder: number;
  joinDate: string | Date;
};

export function FacultyTable({
  initialFaculty,
  canManage,
}: {
  initialFaculty: AdminFaculty[];
  canManage: boolean;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminFaculty[]>(initialFaculty);
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminFaculty | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((f) =>
      `${f.name} ${f.designation} ${f.department} ${f.email ?? ""} ${f.phone ?? ""}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  async function toggleActive(f: AdminFaculty, value: boolean) {
    setTogglingId(f.id);
    try {
      const res = await fetch(`/api/admin/faculty/${f.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: value }),
      });
      const data = (await res.json().catch(() => null)) as
        | { faculty?: AdminFaculty; error?: string }
        | null;
      if (!res.ok || !data?.faculty) {
        toast({ title: "Update failed", description: data?.error ?? "Could not update.", variant: "destructive" });
        return;
      }
      setItems((prev) => prev.map((x) => (x.id === f.id ? data.faculty! : x)));
      toast({ title: value ? "Faculty reactivated" : "Faculty deactivated", description: f.name });
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/faculty/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        toast({ title: "Delete failed", description: data?.error ?? "Could not delete.", variant: "destructive" });
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast({ title: "Faculty record deleted", description: deleteTarget.name });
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
            <p className="font-mono-label text-muted-foreground">Teaching staff</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">Faculty</h2>
          </div>
          {canManage ? (
            <Button asChild className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90">
              <Link href="/admin/faculty/new">
                <Plus className="size-4" /> Add faculty
              </Link>
            </Button>
          ) : (
            <p className="rounded-full border border-gold/40 bg-gold-soft px-3 py-1.5 text-xs text-amber-900 dark:text-amber-200">
              Read-only. Editing restricted to Academic Admin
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
            placeholder="Search by name, designation or department…"
            aria-label="Search faculty"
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
                  icon={<Users />}
                  title={query ? "No faculty match your search" : "No faculty records yet"}
                  description={
                    query
                      ? "Try a different search term."
                      : "Add teaching staff to publish on the public Faculty page."
                  }
                />
              </div>
            ) : (
              <div className="max-h-[560px] overflow-auto rounded-2xl">
                <Table>
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
                    <TableRow>
                      <TableHead className="pl-5">Name</TableHead>
                      <TableHead className="hidden md:table-cell">Designation</TableHead>
                      <TableHead className="hidden lg:table-cell">Department</TableHead>
                      <TableHead className="hidden sm:table-cell">Joined</TableHead>
                      <TableHead>Active</TableHead>
                      {canManage ? <TableHead className="w-24 pr-5 text-right">Actions</TableHead> : null}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((f) => (
                      <motion.tr
                        key={f.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="border-b transition-colors hover:bg-muted/40"
                      >
                        <TableCell className="pl-5">
                          <Link
                            href={`/admin/faculty/${f.id}`}
                            className="font-medium leading-tight hover:underline"
                          >
                            {f.name}
                          </Link>
                          {f.email ? (
                            <p className="mt-0.5 text-xs text-muted-foreground">{f.email}</p>
                          ) : null}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <span className="text-sm">{f.designation}</span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <Badge variant="secondary">{f.department}</Badge>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <AdminDate date={f.joinDate} />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={f.isActive}
                            disabled={!canManage || togglingId === f.id}
                            onCheckedChange={(v) => toggleActive(f, v)}
                            aria-label={`Toggle active for ${f.name}`}
                          />
                        </TableCell>
                        {canManage ? (
                          <TableCell className="pr-5">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                asChild
                                aria-label={`Edit ${f.name}`}
                                className="size-8 text-muted-foreground hover:text-foreground"
                              >
                                <Link href={`/admin/faculty/${f.id}`}>
                                  <Pencil className="size-3.5" />
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteTarget(f)}
                                aria-label={`Delete ${f.name}`}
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

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this faculty record?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.name}” will be removed permanently. The deletion is recorded in the audit log.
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
