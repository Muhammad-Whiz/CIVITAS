"use client";

/**
 * StaffCreateForm — client form for creating a new staff member.
 *
 * POSTs to /api/admin/staff. On success, shows a success card with
 * the auto-generated password in a copyable input.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RoleOption {
  value: string;
  label: string;
}

const DEFAULT_ROLES: RoleOption[] = [
  { value: "FACULTY", label: "Faculty" },
  { value: "CONTENT_EDITOR", label: "Content Editor" },
  { value: "ACADEMIC_ADMIN", label: "Academic Admin" },
  { value: "FINANCE_ADMIN", label: "Finance Admin" },
  { value: "ADMISSIONS_ADMIN", label: "Admissions Admin" },
];

interface Props {
  canCreateSuperAdmin?: boolean;
}

interface CreatedResult {
  staff: {
    id: string;
    employeeId: string;
    name: string;
    email: string;
    role: string;
  } | null;
  generatedPassword: string | null;
}

export function StaffCreateForm({ canCreateSuperAdmin }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatedResult | null>(null);
  const [copied, setCopied] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");
  const [qualification, setQualification] = useState("");
  const [role, setRole] = useState<string>("FACULTY");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const roles = canCreateSuperAdmin
    ? [...DEFAULT_ROLES, { value: "SUPER_ADMIN", label: "Super Admin" }]
    : DEFAULT_ROLES;

  function resetForm() {
    setName("");
    setEmail("");
    setEmployeeId("");
    setDesignation("");
    setDepartment("");
    setQualification("");
    setRole("FACULTY");
    setPassword("");
    setResult(null);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {
        name,
        email,
        employeeId,
        designation,
        department,
        role,
      };
      if (qualification) body.qualification = qualification;
      if (password) body.password = password;

      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as {
        staff?: CreatedResult["staff"];
        generatedPassword?: string | null;
        error?: string;
        issues?: { formErrors?: unknown; fieldErrors?: Record<string, string[]> };
      };
      if (!res.ok) {
        const firstFieldErr = data.issues?.fieldErrors
          ? Object.entries(data.issues.fieldErrors)
              .map(([k, v]) => `${k}: ${v.join(", ")}`)
              .join("; ")
          : null;
        setError(data.error ?? firstFieldErr ?? "Failed to create staff.");
        setSubmitting(false);
        return;
      }
      setResult({
        staff: data.staff ?? null,
        generatedPassword: data.generatedPassword ?? null,
      });
      toast({
        title: "Staff created",
        description: `${data.staff?.name ?? "Staff"} (${data.staff?.employeeId ?? "—"}) is now ${data.staff?.role ?? "active"}.`,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  function copyPassword() {
    if (!result?.generatedPassword) return;
    navigator.clipboard.writeText(result.generatedPassword).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (result && result.staff) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/30 to-[#0F0F0F] p-6 shadow-[0_8px_32px_rgba(212,175,55,0.12)] backdrop-blur-md">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-300">
              <Check className="size-6" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="cms-display text-lg font-semibold text-[#F8F6F0]">
                Staff member created
              </h2>
              <p className="mt-1 text-sm text-[#9A958C]">
                {result.staff.name} · {result.staff.employeeId} · {result.staff.role}
              </p>
              <p className="mt-1 truncate text-xs text-[#9A958C]">
                {result.staff.email}
              </p>
            </div>
          </div>

          {result.generatedPassword ? (
            <div className="mt-5 rounded-xl border border-amber-500/20 bg-[#0A0A0A]/60 p-4">
              <div className="flex items-center gap-2">
                <Lock className="size-3.5 text-amber-300" />
                <p className="cms-mono text-[10px] uppercase tracking-wider text-amber-300/90">
                  One-time password
                </p>
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  readOnly
                  value={result.generatedPassword}
                  className="h-10 flex-1 rounded-lg border border-[#232323] bg-[#0F0F0F] px-3 font-mono text-sm text-[#E8D9A8] focus:outline-none"
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button
                  type="button"
                  onClick={copyPassword}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-3 text-xs font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-2 text-[10px] leading-snug text-[#9A958C]">
                Share this with the staff member. It will not be shown again — it's hashed with
                bcrypt cost 10 in the database, and even we cannot recover it.
              </p>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-[#232323] bg-[#0A0A0A]/60 p-4 text-xs text-[#9A958C]">
              You supplied a password; it's now hashed with bcrypt cost 10.
              Share it with the staff member out-of-band.
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link
              href={`/cms/staff/${result.staff.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#232323] bg-[#0F0F0F] px-3 text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
            >
              <ArrowLeft className="size-3.5" /> View profile
            </Link>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-3 text-xs font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
            >
              <RefreshCw className="size-3.5" /> Create another
            </button>
            <button
              type="button"
              onClick={() => router.push("/cms/staff")}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#232323] bg-[#0F0F0F] px-3 text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
            >
              <Users className="size-3.5" /> Back to directory
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputCls =
    "h-10 w-full rounded-lg border border-[#232323] bg-[#0F0F0F] px-3 text-sm text-[#F8F6F0] placeholder:text-[#6E6A63] outline-none transition-colors focus:border-[#B8941F]/60";

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      {error ? (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-[11px] text-red-300">
          {error}
        </div>
      ) : null}

      <section className="rounded-2xl border border-amber-500/10 bg-white/[0.03] p-5 backdrop-blur-md">
        <h3 className="cms-mono mb-4 text-[10px] uppercase tracking-wider text-[#B8941F]">
          Identity
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full name" required>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={120}
              className={inputCls}
              placeholder="e.g. Dr. Asma Khan"
            />
          </Field>
          <Field label="Email" required>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={200}
              className={inputCls}
              placeholder="staff@pinehills.edu.pk"
            />
          </Field>
          <Field label="Employee ID" required>
            <input
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
              minLength={2}
              maxLength={40}
              className={inputCls}
              placeholder="e.g. EMP-2026-001"
            />
          </Field>
          <Field label="Qualification (optional)">
            <input
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              maxLength={200}
              className={inputCls}
              placeholder="e.g. MBBS, MSc Nursing"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-500/10 bg-white/[0.03] p-5 backdrop-blur-md">
        <h3 className="cms-mono mb-4 text-[10px] uppercase tracking-wider text-[#B8941F]">
          Position
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Designation" required>
            <input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              required
              minLength={2}
              maxLength={120}
              className={inputCls}
              placeholder="e.g. Senior Lecturer"
            />
          </Field>
          <Field label="Department" required>
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
              minLength={2}
              maxLength={80}
              className={inputCls}
              placeholder="e.g. Nursing"
            />
          </Field>
          <Field label="Role" required>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className={inputCls}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-[#232323] bg-[#181818] text-[#F8F6F0]">
                {roles.map((r) => (
                  <SelectItem key={r.value} value={r.value} className="text-xs">
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        {role === "SUPER_ADMIN" ? (
          <p className="mt-3 rounded-lg border border-[#B33030]/40 bg-[#B33030]/10 p-2 text-[10px] text-[#E08080]">
            <ShieldCheck className="mr-1 inline size-3" />
            Super Admin role grants full CMS access (all 25 modules, all admin APIs, all
            impersonation routes). Use sparingly — every action is audit-logged.
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-amber-500/10 bg-white/[0.03] p-5 backdrop-blur-md">
        <h3 className="cms-mono mb-2 text-[10px] uppercase tracking-wider text-[#B8941F]">
          Password (optional)
        </h3>
        <p className="mb-3 text-xs text-[#9A958C]">
          Leave blank to auto-generate a 12-char CSPRNG password. You'll see the
          plaintext once on the success card — share it with the staff member.
        </p>
        <div className="flex items-center gap-3">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            className={inputCls}
            placeholder="At least 8 characters (or leave blank for auto)"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="cms-mono h-10 shrink-0 rounded-lg border border-[#232323] bg-[#0F0F0F] px-3 text-[10px] uppercase tracking-wider text-[#9A958C] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link
          href="/cms/staff"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#232323] bg-[#0F0F0F] px-4 text-xs text-[#B5B0A6] hover:border-[#B8941F]/40 hover:text-[#E8D9A8]"
        >
          <ArrowLeft className="size-3.5" /> Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-4 text-sm font-semibold text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] transition-all hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Creating…
            </>
          ) : (
            <>
              <Plus className="size-4" /> Create staff member
            </>
          )}
        </button>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[#1F1F1F] bg-[#0F0F0F] p-3 text-[10px] leading-snug text-[#9A958C]">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#B8941F]" aria-hidden />
        <span>
          Passwords are hashed with bcrypt cost 10 — even we cannot recover them. The
          plaintext is shown on the success card only if you didn't supply one yourself.
          All actions are audit-logged.
        </span>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block">
        <span className="cms-mono text-[9px] uppercase tracking-wider text-[#9A958C]">
          {label}
          {required ? <span className="ml-1 text-amber-400">*</span> : null}
        </span>
      </span>
      {children}
    </label>
  );
}
