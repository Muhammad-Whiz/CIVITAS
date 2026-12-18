"use client";

/**
 * Pine Hills CMS - premium split-screen login form.
 * Posts to /api/auth/login, redirects to /cms/dashboard on success.
 */
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Eye, EyeOff, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginError = { kind: "credentials" | "rate_limited" | "server"; message: string };

export function CmsLoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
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
      const target = next && next.startsWith("/cms") ? next : "/cms/dashboard";
      router.replace(target);
      router.refresh();
    } catch {
      setError({
        kind: "server",
        message: "Could not reach the server. Check your connection and try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {error ? (
        <div
          role="alert"
          className={
            error.kind === "rate_limited"
              ? "flex items-start gap-2.5 rounded-xl border border-[#B8941F]/40 bg-[#B8941F]/10 px-3.5 py-3 text-sm text-[#E8D9A8]"
              : "flex items-start gap-2.5 rounded-xl border border-[#B33030]/40 bg-[#B33030]/10 px-3.5 py-3 text-sm text-[#E08080]"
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
        <Label htmlFor="cms-email" className="cms-mono text-[#9A958C]">
          Institutional email
        </Label>
        <Input
          id="cms-email"
          type="email"
          autoComplete="username"
          placeholder="name@pinehills.edu.pk"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
          aria-invalid={error?.kind === "credentials"}
          className="h-12 rounded-xl border-[#232323] bg-[#0F0F0F] text-[#F8F6F0] placeholder:text-[#6E6A63] focus-visible:border-[#B8941F]/40"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cms-password" className="cms-mono text-[#9A958C]">
          Password
        </Label>
        <div className="relative">
          <Input
            id="cms-password"
            type={showPw ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            aria-invalid={error?.kind === "credentials"}
            className="h-12 rounded-xl border-[#232323] bg-[#0F0F0F] pr-12 text-[#F8F6F0] placeholder:text-[#6E6A63] focus-visible:border-[#B8941F]/40"
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            aria-label={showPw ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A958C] transition-colors hover:text-[#F8F6F0]"
          >
            {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        disabled={pending || !email || !password}
        className="cms-gold-metallic cms-glow-gold cms-shimmer h-12 w-full rounded-xl font-semibold transition-all hover:scale-[1.01]"
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Signing in…
          </>
        ) : (
          "Sign in to CMS"
        )}
      </Button>



      <button
        type="button"
        onClick={() => {
          const t = prompt("Enter magic-link token (or leave empty to skip):", "");
          if (!t) return;
          const next = new URLSearchParams(window.location.search).get("next") || "/cms/dashboard";
          window.location.href = `/api/auth/magic?token=${encodeURIComponent(t)}&next=${encodeURIComponent(next)}`;
        }}
        className="mt-1 w-full rounded-lg border border-[#1F1F1F] bg-[#0F0F0F] px-3 py-2 text-[11px] text-[#9A958C] transition-colors hover:border-[#B8941F]/40 hover:text-[#F8F6F0]"
      >
        <ShieldAlert className="mr-1.5 inline size-3" />
        Magic-link access (if password fails)
      </button>
    </form>
  );
}
