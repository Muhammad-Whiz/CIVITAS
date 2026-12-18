import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { getAuthUser, ADMIN_ROLES } from "@/lib/auth";
import { CmsLoginForm } from "@/components/cms/cms-login-form";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

/**
 * CMS login page - served at cms.pinehills.edu.pk/ (the rewrite target /cms).
 * Ultra-premium split-screen: obsidian left + glass form right.
 * If already an authenticated admin, redirect to /cms/dashboard.
 */
export default async function CmsLoginPage() {
  const user = await getAuthUser();
  if (user && (ADMIN_ROLES as string[]).includes(user.role)) {
    redirect("/cms/dashboard");
  }

  return (
    <div data-cms-root className="grid min-h-screen bg-[#0A0A0A] text-[#F8F6F0] lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left - branded obsidian panel */}
      <div className="relative hidden overflow-hidden bg-[#0A0A0A] lg:flex">
        <div className="cms-grain absolute inset-0" />
        {/* Soft radial gold glow */}
        <div
          className="pointer-events-none absolute -top-1/4 right-0 h-[640px] w-[640px] rounded-full opacity-50"
          style={{
            background:
              "radial-gradient(circle at center, rgba(184, 148, 31, 0.18), transparent 65%)",
          }}
          aria-hidden
        />
        {/* Subtle scanner grid */}
        <div className="cms-scanner-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />

        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          {/* Top - crest + brand */}
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl border border-[#B8941F]/30 bg-[#1A1606]">
              <img
                src="/real-assets/logo.png"
                alt="Pine Hills INAHS crest"
                className="size-9 object-contain"
              />
            </div>
            <div>
              <p className="cms-display text-base font-bold leading-tight text-[#F8F6F0]">
                Pine Hills INAHS
              </p>
              <p className="cms-mono text-[10px] text-[#B8941F]">
                Institute of Nursing & Allied Health Sciences
              </p>
            </div>
          </div>

          {/* Center - gold display tagline */}
          <div className="max-w-md">
            <p className="cms-eyebrow">CMS ERP Panel</p>
            <h1 className="cms-display-tight mt-3 text-4xl text-[#F8F6F0] sm:text-5xl xl:text-6xl">
              The institutional
              <br />
              <span className="cms-text-gold-gradient">control surface.</span>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-[#9A958C]">
              Admissions pipeline, students, staff, attendance, fees, exams, SMS blasts,
              timetable and announcements - one obsidian panel, audit-logged at every step.
              Built for the people who run Pine Hills.
            </p>
          </div>

          {/* Bottom - institutional proof points */}
          <div className="grid grid-cols-3 gap-6 border-t border-[#1F1F1F] pt-6">
            <div>
              <p className="cms-display-tight text-2xl text-[#B8941F]">8</p>
              <p className="mt-1 text-xs leading-snug text-[#6E6A63]">
                Programmes across three departments
              </p>
            </div>
            <div>
              <p className="cms-display-tight text-2xl text-[#B8941F]">KMU</p>
              <p className="mt-1 text-xs leading-snug text-[#6E6A63]">
                Degree-awarding affiliation
              </p>
            </div>
            <div>
              <p className="cms-display-tight text-2xl text-[#B8941F]">3</p>
              <p className="mt-1 text-xs leading-snug text-[#6E6A63]">
                Clinical training hospitals
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right - glass login form */}
      <div className="relative flex items-center justify-center px-6 py-12 sm:px-10 lg:px-14 xl:px-20">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at top right, rgba(184, 148, 31, 0.05), transparent 60%)",
          }}
          aria-hidden
        />
        <div className="relative w-full max-w-md">
          {/* Mobile crest */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl border border-[#B8941F]/30 bg-[#1A1606]">
              <img
                src="/real-assets/logo.png"
                alt="Pine Hills INAHS crest"
                className="size-7 object-contain"
              />
            </div>
            <div>
              <p className="cms-display text-sm font-bold leading-tight text-[#F8F6F0]">
                Pine Hills CMS
              </p>
              <p className="cms-mono text-[9px] text-[#B8941F]">ERP Panel</p>
            </div>
          </div>

          <div className="mb-8">
            <p className="cms-eyebrow">Sign in</p>
            <h2 className="cms-display-tight mt-1.5 text-3xl text-[#F8F6F0]">
              Welcome back.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9A958C]">
              Enter your institutional credentials. Sessions expire after eight hours and
              every action is recorded in the audit log.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl bg-[#141414]" />
            }
          >
            <CmsLoginForm />
          </Suspense>

          <div className="mt-8 flex items-start gap-2 border-t border-[#1F1F1F] pt-6 text-xs text-[#6E6A63]">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#B8941F]" />
            <p className="leading-relaxed">
              Access is role-restricted. Contact the Registrar&apos;s Office if your
              account is locked or you have forgotten your password.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
