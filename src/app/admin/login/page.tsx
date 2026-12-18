import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowRight, GraduationCap, ShieldCheck } from "lucide-react";
import { getAuthUser, ADMIN_ROLES } from "@/lib/auth";
import { LoginForm } from "@/app/admin/login/login-form";

export const metadata: Metadata = {
  title: "Staff Sign-In",
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getAuthUser();
  if (user) redirect((ADMIN_ROLES as string[]).includes(user.role) ? "/admin" : "/portal/dashboard");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left - sign-in form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-sm">
          <div className="flex items-center gap-3">
            <img src="/real-assets/logo.png" alt="Pine Hills INAHS crest" className="size-12 object-contain" />
            <div>
              <p className="font-display text-sm font-bold leading-tight">Pine Hills INAHS</p>
              <p className="font-mono-label text-muted-foreground">Staff &amp; Faculty Console</p>
            </div>
          </div>

          <h1 className="display-tight mt-10 text-3xl">Sign in to the CMS</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Manage admissions, announcements, students and the public website from one console. Access is role-based and every action is audit-logged.
          </p>

          <div className="mt-8">
            <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
              <LoginForm />
            </Suspense>
          </div>

          <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
            <Link
              href="/portal"
              className="group inline-flex items-center gap-1.5 font-medium link-sweep"
            >
              Student or guardian? Use the Student Portal
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
              Sessions expire after 8 hours. Passwords are never displayed or reset from this screen. Contact the Registrar&apos;s Office for account support.
            </p>
          </div>
        </div>
      </div>

      {/* Right - branded panel (lab photo + pine duotone) */}
      <div className="relative hidden overflow-hidden bg-pine lg:block">
        <img
          src="/real-assets/campus-835.jpg"
          alt="Microscopy lab at Pine Hills INAHS"
          className="absolute inset-0 size-full object-cover opacity-45 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pine-deep via-pine/80 to-pine/40" aria-hidden />
        <div className="grain absolute inset-0" aria-hidden />

        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <p className="font-mono-label text-gold">Institutional Content Management</p>

          {/* The noir crest — cream seal on black, the sign-in identity plaque */}
          <div className="pointer-events-none absolute right-10 top-10 hidden xl:block" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/real-assets/crest/crest-noir.webp"
              alt=""
              className="h-44 w-44 rounded-2xl object-contain opacity-95 shadow-[0_24px_60px_rgba(0,0,0,0.5)] ring-1 ring-[#f2b705]/25"
            />
          </div>

          <div className="max-w-md">
            <p className="display-tight text-4xl text-white">
              One console for the whole{" "}
              <span className="text-gold-gradient">institution</span>.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              Admissions pipeline, campaign banners, announcements, student records and the audit trail. Kept honest, in one place, by the people responsible for them.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
            <div>
              <p className="font-display text-2xl font-bold text-gold">8</p>
              <p className="mt-1 text-xs leading-snug text-white/50">Programmes across two departments</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-gold">KMU</p>
              <p className="mt-1 flex items-center gap-1 text-xs leading-snug text-white/50">
                <GraduationCap className="size-3" /> Affiliated degree-awarding university
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-gold">3</p>
              <p className="mt-1 text-xs leading-snug text-white/50">Clinical training hospitals</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
