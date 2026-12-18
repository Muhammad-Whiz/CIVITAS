/**
 * /portal - Student Portal sign-in (premium split-screen).
 * Already authenticated? Straight to the digital campus.
 */
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAuthUser, ADMIN_ROLES } from "@/lib/auth";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "@/components/portal/login-form";

export const metadata = {
  title: "Student Portal: Sign in",
};

export const dynamic = "force-dynamic";

export default async function PortalLoginPage() {
  const user = await getAuthUser();
  if (user) {
    // Students go to their campus; staff accounts belong in the admin console.
    redirect(ADMIN_ROLES.includes(user.role) ? "/admin" : "/portal/dashboard");
  }

  return (
    <div className="relative min-h-svh bg-background lg:grid lg:grid-cols-[1fr_1.05fr]">
      {/* ------- Left: branding + form ------- */}
      <div className="relative flex min-h-svh flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-10">
        {/* Mobile compact banner (photo panel is hidden < lg) */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-pine px-6 py-8 text-white lg:hidden">
          <div className="pointer-events-none absolute inset-0 bg-linear-to-tr from-pine-deep via-pine to-pine-deep opacity-80" aria-hidden />
          <div className="pointer-events-none absolute -right-8 -top-10 size-36 rounded-full bg-gold/20 blur-2xl" aria-hidden />
          <div className="relative">
            <p className="font-mono-label text-[10px] text-gold">Pine Hills INAHS</p>
            <p className="mt-2 font-display text-[24px] font-bold tracking-tight">Your Digital Campus</p>
          </div>
        </div>

        <header className="flex items-center justify-between gap-4">
          <Logo />
          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-[13px] font-medium text-muted-foreground transition-all hover:border-gold hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden />
            Back to website
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-10">
          <LoginForm />
        </div>

        <footer className="pb-2 text-center">
          <p className="font-mono-label text-[9px] text-muted-foreground">
            Pine Hills Institute of Nursing &amp; Allied Health Sciences · Abbottabad
          </p>
        </footer>
      </div>

      {/* ------- Right: real photo panel with pine duotone ------- */}
      <aside className="relative hidden overflow-hidden lg:block" aria-hidden>
        <Image
          src="/real-assets/campus-inhas.jpg"
          alt=""
          fill
          priority
          sizes="55vw"
          className="animate-ken-burns object-cover grayscale"
        />
        {/* Pine duotone */}
        <div className="absolute inset-0 bg-pine mix-blend-multiply" />
        <div className="absolute inset-0 bg-linear-to-t from-pine-deep via-pine/25 to-transparent" />
        <div className="absolute inset-0 grain" />

        {/* Gold hairline frame accent */}
        <div className="absolute inset-x-10 top-10 h-px bg-linear-to-r from-transparent via-gold/70 to-transparent" aria-hidden />

        {/* The noir crest — cream seal on black, sign-in identity plaque */}
        <div className="absolute right-12 top-12 hidden xl:block" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/real-assets/crest/crest-noir.webp"
            alt=""
            className="h-40 w-40 rounded-2xl object-contain shadow-[0_24px_60px_rgba(0,0,0,0.5)] ring-1 ring-[#f2b705]/25"
          />
        </div>

        <div className="absolute inset-x-12 bottom-12 flex flex-col gap-4 text-white">
          <p className="font-mono-label text-[10px] text-gold">Pine Hills INAHS · Student Portal</p>
          <p className="display-hero max-w-md text-[44px] text-white">
            Your Digital
            <br />
            Campus<span className="text-gold">.</span>
          </p>
          <p className="max-w-sm text-[14.5px] leading-relaxed text-white/70">
            Courses, documents, fee ledger and announcements. Everything an enrolled nurse-in-training needs, in one
            place.
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse-ring" aria-hidden />
            <span className="font-mono-label text-[9px] text-white/60">KMU-affiliated nursing &amp; allied health education</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
