"use client";

/**
 * Faculty editor - create or edit a faculty record.
 * Single form panel with all editable fields. On save: POST (new) or PATCH (existing).
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { FadeIn } from "@/components/admin/motion-bits";

export type FacultyFormData = {
  name: string;
  designation: string;
  department: string;
  qualification: string;
  specialization: string;
  email: string;
  phone: string;
  photoUrl: string;
  bio: string;
  sortOrder: number;
  isActive: boolean;
};

const EMPTY: FacultyFormData = {
  name: "",
  designation: "",
  department: "",
  qualification: "",
  specialization: "",
  email: "",
  phone: "",
  photoUrl: "",
  bio: "",
  sortOrder: 0,
  isActive: true,
};

export function FacultyEditor({
  facultyId,
  initial,
}: {
  facultyId: string | null; // null = new
  initial: FacultyFormData | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<FacultyFormData>(initial ?? EMPTY);
  const [saving, setSaving] = useState(false);
  const isNew = facultyId === null;

  function set<K extends keyof FacultyFormData>(key: K, value: FacultyFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setSaving(true);
    try {
      const url = isNew ? "/api/admin/faculty" : `/api/admin/faculty/${facultyId}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => null)) as
        | { faculty?: { id: string }; error?: string }
        | null;
      if (!res.ok || !data?.faculty) {
        toast({ title: "Save failed", description: data?.error ?? "Could not save faculty record.", variant: "destructive" });
        return;
      }
      toast({ title: isNew ? "Faculty added" : "Faculty updated", description: form.name });
      router.push("/admin/faculty");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2 rounded-full text-muted-foreground">
              <Link href="/admin/faculty">
                <ArrowLeft className="size-3.5" /> Back to faculty
              </Link>
            </Button>
            <p className="font-mono-label text-muted-foreground">Teaching staff</p>
            <h2 className="display-tight mt-1 text-2xl sm:text-3xl">
              {isNew ? "Add faculty member" : "Edit faculty member"}
            </h2>
          </div>
          <Button
            onClick={save}
            disabled={saving || form.name.trim().length < 2 || form.designation.trim().length < 2 || form.department.trim().length < 2}
            className="rounded-full bg-gold font-semibold text-pine hover:bg-gold/90"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {isNew ? "Create record" : "Save changes"}
          </Button>
        </div>
      </FadeIn>

      <FadeIn delay={0.05}>
        <Card className="rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base">Profile</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="f-name">Full name *</Label>
              <Input
                id="f-name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                maxLength={120}
                placeholder="e.g. Dr. Ayesha Khan"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-desig">Designation *</Label>
              <Input
                id="f-desig"
                value={form.designation}
                onChange={(e) => set("designation", e.target.value)}
                maxLength={120}
                placeholder="e.g. Assistant Professor"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-dept">Department *</Label>
              <Input
                id="f-dept"
                value={form.department}
                onChange={(e) => set("department", e.target.value)}
                maxLength={120}
                placeholder="e.g. Nursing"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-qual">Qualification</Label>
              <Input
                id="f-qual"
                value={form.qualification}
                onChange={(e) => set("qualification", e.target.value)}
                maxLength={200}
                placeholder="e.g. PhD (Nursing), RN"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-spec">Specialization</Label>
              <Input
                id="f-spec"
                value={form.specialization}
                onChange={(e) => set("specialization", e.target.value)}
                maxLength={200}
                placeholder="e.g. Medical-Surgical Nursing"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-email">Email</Label>
              <Input
                id="f-email"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                maxLength={160}
                placeholder="name@pinehills.edu.pk"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-phone">Phone</Label>
              <Input
                id="f-phone"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                maxLength={40}
                placeholder="+92 …"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="f-photo">Photo URL</Label>
              <Input
                id="f-photo"
                value={form.photoUrl}
                onChange={(e) => set("photoUrl", e.target.value)}
                maxLength={500}
                placeholder="/real-assets/faculty/your-name.jpg"
              />
              <p className="text-xs text-muted-foreground">
                Leave blank to fall back to initials on the public Faculty page.
              </p>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="f-bio">Bio</Label>
              <Textarea
                id="f-bio"
                value={form.bio}
                onChange={(e) => set("bio", e.target.value)}
                rows={5}
                maxLength={4000}
                placeholder="Brief teaching and research narrative…"
                className="resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="f-sort">Sort order</Label>
              <Input
                id="f-sort"
                type="number"
                min={0}
                max={9999}
                value={form.sortOrder}
                onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
              />
              <p className="text-xs text-muted-foreground">Lower numbers appear first.</p>
            </div>
            <label className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 p-3.5">
              <span className="text-sm font-medium">Active (visible on public site)</span>
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => set("isActive", v)}
                aria-label="Active"
              />
            </label>
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}
