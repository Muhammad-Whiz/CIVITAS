"use client";

/**
 * Staff sign-in form → POST /api/auth/login.
 * Handles 401 (uniform invalid-credentials error) and 429 (rate-limited)
 * as distinct, actionable states.
 */
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Eye, EyeOff, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

type LoginError = { kind: "credentials" | "rate_limited" | "server"; message: string };

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<LoginError | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json().catch(() => null)) as
        | { user?: unknown; redirectTo?: string; error?: string }
        | null;

      if (res.status === 429) {
        setError({
          kind: "rate_limited",
          message: data?.error ?? "Too many sign-in attempts. Please wait before trying again.",
        });
        return;
      }
      if (!res.ok || !data?.user) {
        setError({
          kind: "credentials",
          message: data?.error ?? "Invalid email or password.",
        });
        return;
      }

      const next = params.get("next");
      const target = next && next.startsWith("/admin") ? next : (data.redirectTo ?? "/admin");
      router.replace(target);
      router.refresh();
    } catch {
      setError({ kind: "server", message: "Could not reach the server. Check your connection and try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error ? (
        <div
          role="alert"
          className={
            error.kind === "rate_limited"
              ? "flex items-start gap-2.5 rounded-xl border border-gold/50 bg-gold-soft px-3.5 py-3 text-sm text-amber-900 dark:text-amber-200"
              : "flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
          }
        >
          {error.kind === "rate_limited" ? (
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          )}
          <p>{error.message}</p>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="admin-email">Institutional email</Label>
        <Input
          id="admin-email"
          type="email"
          autoComplete="username"
          placeholder="name@pinehills.edu.pk"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
          aria-invalid={error?.kind === "credentials"}
          className="h-11 rounded-xl"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="admin-password">Password</Label>
        <div className="relative">
          <Input
            id="admin-password"
            type={showPw ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            aria-invalid={error?.kind === "credentials"}
            className="h-11 rounded-xl pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-label={showPw ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
        <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
        Keep me signed in on this device
      </label>

      <Button
        type="submit"
        disabled={pending || !email || !password}
        className="h-11 w-full rounded-xl bg-gold font-semibold text-pine hover:bg-gold/90"
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </Button>
    </form>
  );
}
