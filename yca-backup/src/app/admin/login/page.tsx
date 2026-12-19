"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, ArrowLeft, Loader2, LockKeyhole } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(true);

  // Already signed in? Go straight to the dashboard.
  useEffect(() => {
    let active = true;
    fetch("/api/admin/me", { cache: "no-store" })
      .then((res) => {
        if (active && res.ok) router.replace("/admin");
        else if (active) setChecking(false);
      })
      .catch(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; error?: string }
        | null;
      if (res.ok && data?.ok) {
        router.replace("/admin");
        return;
      }
      setError(
        data?.error && res.status !== 401
          ? data.error
          : "Invalid email or password",
      );
    } catch {
      setError("Could not reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex-1 grid place-items-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_8px_30px_rgba(28,25,23,0.06)] sm:p-8">
          {checking ? (
            <div className="grid min-h-56 place-items-center" aria-live="polite">
              <Loader2 className="size-6 animate-spin text-amber-600" aria-hidden="true" />
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center text-center">
                <span className="grid size-14 place-items-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600">
                  <LockKeyhole className="size-6" aria-hidden="true" />
                </span>
                <h1 className="mt-4 text-xl font-bold tracking-tight text-stone-900">
                  Admin Login
                </h1>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Youth Club Abbottabad &mdash; Registrations
                </p>
              </div>

              <form onSubmit={onSubmit} noValidate className="mt-7 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-email" className="text-sm font-medium">
                    Email
                  </Label>
                  <Input
                    id="admin-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="h-11 rounded-xl bg-white px-3.5 text-[15px] shadow-sm"
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password" className="text-sm font-medium">
                    Password
                  </Label>
                  <Input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your admin password"
                    className="h-11 rounded-xl bg-white px-3.5 text-[15px] shadow-sm"
                    disabled={submitting}
                  />
                </div>

                {error ? (
                  <Alert
                    variant="destructive"
                    className="rounded-xl border-destructive/30 bg-red-50"
                  >
                    <AlertCircle className="size-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : null}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="h-11 w-full rounded-xl text-[15px] font-semibold shadow-md shadow-amber-600/20"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Signing in&hellip;
                    </>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </form>
            </>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to registration
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
