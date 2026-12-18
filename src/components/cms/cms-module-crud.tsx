"use client";

/**
 * Pine Hills CMS - generic CRUD client component.
 *
 * Used by the 9 newly-built modules (LMS, Inventory, Hostel, Transport,
 * Front Desk, Parent Portal, Assignments, Leaves, Scholarships) to
 * provide Create / Edit / Delete actions from a server-rendered table.
 *
 * The server page fetches rows and renders an HTML table; this component
 * drops into the page header as a "New" button (create) and into each
 * row as Edit / Delete action buttons. All mutations go through the
 * matching `/api/admin/<module>` route via fetch and then trigger a
 * router.refresh() so the server table re-renders.
 */
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export type CrudFieldType =
  | "text"
  | "number"
  | "email"
  | "tel"
  | "url"
  | "date"
  | "datetime-local"
  | "textarea"
  | "select";

export type CrudFieldOption = { label: string; value: string | number };

export type CrudField = {
  name: string;
  label: string;
  type: CrudFieldType;
  required?: boolean;
  placeholder?: string;
  options?: CrudFieldOption[];
  /** Step for number fields, e.g. "0.01" for currency. */
  step?: string;
};

type RowValue = string | number | boolean | null | undefined;

/**
 * Build initial form values: required fields default to "", optional
 * fields default to "". For PATCH we hydrate from the existing row.
 *
 * Note: row values are typed loosely (string|number|boolean|null) and
 * we intentionally treat them as primitives — never as Date instances —
 * because D1 returns ISO strings for DATETIME columns.
 */
function buildInitialValues(
  fields: CrudField[],
  row?: Record<string, RowValue>,
): Record<string, string> {
  const init: Record<string, string> = {};
  for (const f of fields) {
    const v = row?.[f.name];
    if (v === null || v === undefined) {
      init[f.name] = "";
    } else if (typeof v === "boolean") {
      init[f.name] = v ? "true" : "false";
    } else if (f.type === "datetime-local" && typeof v === "string" && v) {
      // Convert ISO -> datetime-local input format (yyyy-MM-ddTHH:mm)
      const d = new Date(v);
      if (!Number.isNaN(d.getTime())) {
        const pad = (n: number) => String(n).padStart(2, "0");
        init[f.name] = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      } else {
        init[f.name] = v;
      }
    } else if (f.type === "date" && typeof v === "string" && v) {
      const d = new Date(v);
      if (!Number.isNaN(d.getTime())) {
        const pad = (n: number) => String(n).padStart(2, "0");
        init[f.name] = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      } else {
        init[f.name] = v;
      }
    } else {
      init[f.name] = String(v);
    }
  }
  return init;
}

/**
 * Convert form string values into the types expected by the API
 * (numbers for number fields, ISO strings for date fields, etc.).
 */
function coerceValues(
  fields: CrudField[],
  values: Record<string, string>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const raw = values[f.name];
    if (raw === "" || raw === undefined || raw === null) {
      // Empty string -> undefined for optional, "" stays for required
      if (f.required) out[f.name] = raw;
      else out[f.name] = f.type === "number" ? null : null;
      continue;
    }
    if (f.type === "number") {
      const n = Number(raw);
      out[f.name] = Number.isNaN(n) ? null : n;
    } else if (f.type === "datetime-local" || f.type === "date") {
      const d = new Date(raw);
      out[f.name] = Number.isNaN(d.getTime()) ? raw : d.toISOString();
    } else {
      out[f.name] = raw;
    }
  }
  return out;
}

function FieldRenderer({
  field,
  value,
  onChange,
}: {
  field: CrudField;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = `f-${field.name}`;
  const common =
    "mt-1 h-10 w-full rounded-md border border-[#232323] bg-[#0F0F0F] px-3 text-sm text-[#F8F6F0] placeholder:text-[#6E6A63] focus:border-amber-500/40 focus:outline-none";

  if (field.type === "textarea") {
    return (
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        required={field.required}
        className="mt-1 min-h-[80px] w-full resize-y border-[#232323] bg-[#0F0F0F] text-sm text-[#F8F6F0] placeholder:text-[#6E6A63] focus:border-amber-500/40"
      />
    );
  }

  if (field.type === "select") {
    return (
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={field.required}
        className={common}
      >
        <option value="">Select…</option>
        {field.options?.map((opt) => (
          <option key={String(opt.value)} value={String(opt.value)}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <Input
      id={id}
      type={field.type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder}
      required={field.required}
      step={field.step}
      className={common}
    />
  );
}

/**
 * Render a "New" button that opens a create dialog. On submit, POSTs
 * to `endpoint` (relative path) and refreshes the route.
 */
export function CmsModuleCreateButton({
  endpoint,
  fields,
  label = "New record",
  entityName,
}: {
  endpoint: string;
  fields: CrudField[];
  label?: string;
  entityName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [values, setValues] = React.useState<Record<string, string>>(() =>
    buildInitialValues(fields),
  );

  function setValue(name: string, v: string) {
    setValues((prev) => ({ ...prev, [name]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = coerceValues(fields, values);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error ?? "Failed to create record.");
      }
      toast.success(`${entityName} created.`);
      setOpen(false);
      setValues(buildInitialValues(fields));
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create record.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-4 text-sm font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
        >
          <Plus className="size-4" /> {label}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-[#232323] bg-[#0A0A0A] text-[#F8F6F0] sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-[#F8F6F0]">
            New {entityName}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {fields.map((f) => (
            <div key={f.name}>
              <Label htmlFor={`f-${f.name}`} className="text-xs font-medium text-[#9A958C]">
                {f.label}
                {f.required ? <span className="text-amber-500"> *</span> : null}
              </Label>
              <FieldRenderer
                field={f}
                value={values[f.name] ?? ""}
                onChange={(v) => setValue(f.name, v)}
              />
            </div>
          ))}
          <div className="flex items-center justify-end gap-2 pt-2">
            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                className="h-9 px-3 text-sm text-[#9A958C] hover:bg-[#181818] hover:text-[#F8F6F0]"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={busy}
              className="h-9 gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 px-4 text-sm font-semibold text-[#1A0E0E] hover:from-amber-400 hover:to-amber-500"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
              Create
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Render Edit + Delete action buttons for a table row. Edit opens a
 * dialog pre-filled with the row values; on submit, PATCHes the
 * `/api/admin/<module>/<id>` endpoint. Delete confirms then DELETEs.
 */
export function CmsModuleRowActions({
  endpoint,
  id,
  fields,
  row,
  entityName,
}: {
  endpoint: string;
  /** Full endpoint base like "/api/admin/lms". id is appended. */
  id: string;
  fields: CrudField[];
  row: Record<string, RowValue>;
  entityName: string;
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [delOpen, setDelOpen] = React.useState(false);
  const [values, setValues] = React.useState<Record<string, string>>(() =>
    buildInitialValues(fields, row),
  );

  // Re-hydrate form whenever the dialog opens (in case the row changed).
  React.useEffect(() => {
    if (editOpen) setValues(buildInitialValues(fields, row));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editOpen]);

  function setValue(name: string, v: string) {
    setValues((prev) => ({ ...prev, [name]: v }));
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = coerceValues(fields, values);
      const res = await fetch(`${endpoint}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Failed to update record.");
      toast.success(`${entityName} updated.`);
      setEditOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update record.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Failed to delete record.");
      toast.success(`${entityName} deleted.`);
      setDelOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete record.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`Edit ${entityName}`}
            className="inline-flex size-7 items-center justify-center rounded-md border border-[#232323] bg-[#181818] text-[#9A958C] transition-colors hover:border-amber-500/40 hover:text-amber-500"
          >
            <Pencil className="size-3.5" />
          </button>
        </DialogTrigger>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-[#232323] bg-[#0A0A0A] text-[#F8F6F0] sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#F8F6F0]">
              Edit {entityName}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-3">
            {fields.map((f) => (
              <div key={f.name}>
                <Label htmlFor={`f-${f.name}`} className="text-xs font-medium text-[#9A958C]">
                  {f.label}
                  {f.required ? <span className="text-amber-500"> *</span> : null}
                </Label>
                <FieldRenderer
                  field={f}
                  value={values[f.name] ?? ""}
                  onChange={(v) => setValue(f.name, v)}
                />
              </div>
            ))}
            <div className="flex items-center justify-end gap-2 pt-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-9 px-3 text-sm text-[#9A958C] hover:bg-[#181818] hover:text-[#F8F6F0]"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={busy}
                className="h-9 gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 px-4 text-sm font-semibold text-[#1A0E0E] hover:from-amber-400 hover:to-amber-500"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Pencil className="size-4" />}
                Save changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={delOpen} onOpenChange={setDelOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`Delete ${entityName}`}
            className="inline-flex size-7 items-center justify-center rounded-md border border-[#232323] bg-[#181818] text-[#9A958C] transition-colors hover:border-red-500/40 hover:text-red-400"
          >
            <Trash2 className="size-3.5" />
          </button>
        </DialogTrigger>
        <DialogContent className="border-[#232323] bg-[#0A0A0A] text-[#F8F6F0] sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#F8F6F0]">
              Delete this {entityName}?
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-[#9A958C]">
            This action cannot be undone. The record will be permanently removed.
          </p>
          <div className="flex items-center justify-end gap-2 pt-3">
            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                className="h-9 px-3 text-sm text-[#9A958C] hover:bg-[#181818] hover:text-[#F8F6F0]"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="h-9 gap-1.5 bg-red-500/90 px-4 text-sm font-semibold text-white hover:bg-red-500"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
