"use client";

/**
 * Student Portal sign-in form.
 * POST /api/auth/login → HttpOnly cookie + { user, redirectTo }.
 * Uniform errors; the 429 rate-limit message from the API is shown verbatim.
 * Demo credentials are NEVER displayed anywhere on this page.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Sign-in failed. Please try again.");
        setSubmitting(false);
        return;
      }
      router.push(data?.redirectTo ?? "/portal/dashboard");
      router.refresh();
    } catch {
      setError("Network error - check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <motion.form
      onSubmit={onSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="flex w-full max-w-md flex-col gap-6"
      aria-label="Student portal sign-in"
      noValidate={false}
    >
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
          Sign in to your
          <br />
          digital campus<span className="text-gold">.</span>
        </h1>
        <p className="text-[14.5px] leading-relaxed text-muted-foreground">
          One account for courses, documents, fees and announcements.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-[13.5px] text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="portal-email" className="font-mono-label text-[10px] text-muted-foreground">
            Institutional email
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="portal-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@pinehills.edu.pk"
              className="min-h-11 rounded-xl pl-10"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="portal-password" className="font-mono-label text-[10px] text-muted-foreground">
            Password
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="portal-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="min-h-11 rounded-xl pl-10 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="group mt-1 min-h-11 rounded-xl bg-primary text-[14.5px] font-semibold text-primary-foreground transition-all duration-300 hover:bg-gold hover:text-ink"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Signing in…
            </>
          ) : (
            <>
              Sign in to portal
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
            </>
          )}
        </Button>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-5 text-[13px]">
        <p className="text-muted-foreground">
          Trouble signing in? Contact the <span className="font-medium text-foreground">Registrar Office</span> or call{" "}
          <a href="tel:+923405999665" className="link-sweep font-medium text-foreground">
            +92 340 599 9665
          </a>
          .
        </p>
        <a
          href="/admin/login"
          className="group inline-flex min-h-11 items-center gap-1.5 font-mono-label text-[10px] text-muted-foreground transition-colors hover:text-gold"
        >
          Staff &amp; Administration
          <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
        </a>
      </div>
    </motion.form>
  );
}
