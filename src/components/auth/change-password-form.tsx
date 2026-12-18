"use client";

/**
 * ChangePasswordForm — shared client form for self-service password change.
 *
 * Used by:
 *   - /portal/change-password (student-facing, portal theme)
 *   - /cms/change-password    (admin-facing, dark obsidian CMS theme)
 *
 * The `theme` prop switches between the two colour palettes. Both call
 * POST /api/auth/change-password with { currentPassword, newPassword }.
 *
 * Strength meter uses zxcvbn-style heuristics: length + character-class
 * variety. NOT a substitute for real zxcvbn (which would add ~120KB to
 * the bundle), but enough to nudge users away from `password123`.
 *
 * On success, the parent page redirects to its respective login screen
 * with a "Please sign in with your new password" message — because
 * tokenVersion is bumped, ALL other sessions (including the one on this
 * device) are invalidated; the new cookie is set server-side so the
 * user actually stays logged in here. The "redirect to login" message
 * applies to OTHER devices. We redirect to the dashboard anyway so the
 * user sees the change took effect.
 */
import { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Theme = "portal" | "cms";

interface Props {
  theme: Theme;
  redirectOnSuccess: string;
  successMessage: string;
}

function scorePassword(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string; color: string } {
  if (!pw) return { score: 0, label: "-", color: "" };
  let points = 0;
  if (pw.length >= 8) points++;
  if (pw.length >= 12) points++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) points++;
  if (/\d/.test(pw)) points++;
  if (/[^A-Za-z0-9]/.test(pw)) points++;
  const score = Math.min(4, Math.max(0, points - 1)) as 0 | 1 | 2 | 3 | 4;
  const labels = ["Very weak", "Weak", "Fair", "Strong", "Excellent"];
  const colors = [
    "bg-red-500",
    "bg-red-400",
    "bg-amber-400",
    "bg-emerald-400",
    "bg-emerald-500",
  ];
  return { score, label: labels[score], color: colors[score] };
}

export function ChangePasswordForm({ theme, redirectOnSuccess, successMessage }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCms = theme === "cms";
  const score = scorePassword(next);
  const matches = next && confirm && next === confirm;
  const mismatch = confirm.length > 0 && next !== confirm;
  const tooShort = next.length > 0 && next.length < 8;
  const sameAsCurrent = current.length > 0 && next === current;
  const canSubmit =
    current.length > 0 &&
    next.length >= 8 &&
    matches &&
    !sameAsCurrent &&
    !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to change password.");
        setSubmitting(false);
        return;
      }
      toast({
        title: "Password changed",
        description: successMessage,
      });
      // The new cookie is set server-side; the user stays logged in on
      // this device. Other devices were logged out. Redirect to the
      // configured destination (dashboard / login).
      router.push(redirectOnSuccess);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
      setSubmitting(false);
    }
  }

  const inputCls = cn(
    "h-11 w-full rounded-lg border px-3 pr-10 text-sm outline-none transition-colors",
    isCms
      ? "border-[#232323] bg-[#0F0F0F] text-[#F8F6F0] placeholder:text-[#6E6A63] focus:border-[#B8941F]/60"
      : "border-border bg-background text-foreground placeholder:text-muted-foreground focus:border-gold/60",
  );
  const labelCls = isCms ? "cms-mono text-[9px] text-[#9A958C]" : "font-mono-label text-[10px] text-muted-foreground";
  const cardCls = cn(
    "relative overflow-hidden rounded-2xl border p-6 shadow-sm",
    isCms
      ? "border-amber-500/10 bg-white/[0.03] backdrop-blur-md"
      : "border-border bg-card",
  );

  return (
    <form onSubmit={handleSubmit} className={cn("mx-auto w-full max-w-md", cardCls)}>
      <div className="mb-6 flex items-center gap-3">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-xl",
            isCms
              ? "border border-amber-500/30 bg-amber-500/10 text-amber-300"
              : "border border-gold/30 bg-gold/10 text-gold",
          )}
        >
          <KeyRound className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className={cn("text-lg font-semibold", isCms ? "text-[#F8F6F0]" : "text-foreground")}>
            Change your password
          </h2>
          <p className={cn("mt-0.5 text-xs", isCms ? "text-[#9A958C]" : "text-muted-foreground")}>
            All other sessions will be logged out.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <Field
          label="Current password"
          show={showCurrent}
          onToggle={() => setShowCurrent((s) => !s)}
          inputCls={inputCls}
          labelCls={labelCls}
          isCms={isCms}
        >
          <input
            type={showCurrent ? "text" : "password"}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
            required
            className={inputCls}
            placeholder="••••••••"
          />
        </Field>

        <Field
          label="New password"
          show={showNext}
          onToggle={() => setShowNext((s) => !s)}
          inputCls={inputCls}
          labelCls={labelCls}
          isCms={isCms}
        >
          <input
            type={showNext ? "text" : "password"}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            className={inputCls}
            placeholder="At least 8 characters"
          />
        </Field>

        {/* Strength meter */}
        <div className="space-y-1.5">
          <div className="flex h-1.5 gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={cn(
                  "h-full flex-1 rounded-full transition-colors",
                  i < score.score ? score.color : isCms ? "bg-[#1F1F1F]" : "bg-muted",
                )}
                aria-hidden
              />
            ))}
          </div>
          <p className={cn("text-[10px]", isCms ? "text-[#6E6A63]" : "text-muted-foreground")}>
            Strength: <span className="font-medium">{score.label}</span>
          </p>
        </div>

        {tooShort ? (
          <p className="text-[11px] text-red-500">Password must be at least 8 characters.</p>
        ) : null}
        {sameAsCurrent ? (
          <p className="text-[11px] text-red-500">New password must be different from current.</p>
        ) : null}

        <Field
          label="Confirm new password"
          show={showConfirm}
          onToggle={() => setShowConfirm((s) => !s)}
          inputCls={inputCls}
          labelCls={labelCls}
          isCms={isCms}
        >
          <input
            type={showConfirm ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            className={inputCls}
            placeholder="Re-type the new password"
          />
        </Field>

        {mismatch ? (
          <p className="text-[11px] text-red-500">Passwords do not match.</p>
        ) : null}
        {matches ? (
          <p className={cn("text-[11px]", isCms ? "text-[#7BC4B0]" : "text-emerald-600")}>
            Passwords match.
          </p>
        ) : null}

        {error ? (
          <div
            className={cn(
              "rounded-lg border p-3 text-[11px]",
              isCms
                ? "border-red-500/30 bg-red-500/10 text-red-300"
                : "border-red-500/30 bg-red-500/10 text-red-600",
            )}
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={!canSubmit}
          className={cn(
            "inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50",
            isCms
              ? "bg-gradient-to-r from-amber-500 to-amber-600 text-[#1A0E0E] shadow-[0_2px_14px_rgba(212,175,55,0.3)] hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]"
              : "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-[0_2px_14px_rgba(212,175,55,0.3)] hover:shadow-[0_2px_20px_rgba(212,175,55,0.5)]",
          )}
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Changing…
            </>
          ) : (
            <>
              <Lock className="size-4" aria-hidden />
              Change password
            </>
          )}
        </button>

        <div
          className={cn(
            "flex items-start gap-2 rounded-lg border p-2.5 text-[10px] leading-snug",
            isCms
              ? "border-[#1F1F1F] bg-[#0F0F0F] text-[#9A958C]"
              : "border-border bg-muted/50 text-muted-foreground",
          )}
        >
          <ShieldCheck className={cn("mt-0.5 size-3.5 shrink-0", isCms ? "text-[#B8941F]" : "text-gold")} aria-hidden />
          <span>
            Changing your password bumps your account's <span className="font-mono">tokenVersion</span>,
            which invalidates every active session on every other device you were signed in on.
            You'll stay signed in here.
          </span>
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  show,
  onToggle,
  children,
  inputCls,
  labelCls,
  isCms,
}: {
  label: string;
  show: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  inputCls: string;
  labelCls: string;
  isCms: boolean;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={cn("block", labelCls)}>{label}</span>
      <div className="relative">
        {children}
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? "Hide password" : "Show password"}
          className={cn(
            "absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 transition-colors",
            isCms ? "text-[#9A958C] hover:bg-[#181818] hover:text-[#F8F6F0]" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </label>
  );
}
