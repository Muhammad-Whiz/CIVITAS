import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Code2, Database, Globe, ShieldCheck, Sparkles, Wrench } from "lucide-react";

export const metadata: Metadata = {
  title: "Muhammad Whiz — Platform Architect & Developer",
  description:
    "The PineHills INAHS digital platform was designed, engineered and secured by Muhammad Whiz — full-stack architect behind the website, CMS, portals and infrastructure.",
};

const STACK = [
  { icon: Globe, label: "Next.js 16 · React 19 · TypeScript" },
  { icon: Database, label: "Cloudflare D1 · Neon PostgreSQL · R2" },
  { icon: ShieldCheck, label: "JWT RBAC · bcrypt · Audit Logging" },
  { icon: Code2, label: "Tailwind CSS 4 · shadcn/ui · Framer Motion" },
];

const CAPABILITIES = [
  {
    title: "Institutional Website",
    body: "A premium public presence for PineHills — admissions campaigns, academic programs, news and campus life, engineered for speed on every device.",
  },
  {
    title: "Unified CMS & Portals",
    body: "One control centre for the whole institution: students, staff, fees, examinations, announcements and the media library that keeps every image online.",
  },
  {
    title: "Security & Reliability",
    body: "Server-side RBAC, hardened sessions, rate limiting and audit trails — protecting real student records with the seriousness they deserve.",
  },
];

export default function DeveloperPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07130e] text-white">
      {/* Ambient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1200px 500px at 50% -10%, rgba(240,165,0,0.09), transparent 60%), radial-gradient(800px 400px at 80% 110%, rgba(15,81,50,0.25), transparent 65%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <main className="relative mx-auto w-full max-w-5xl px-5 py-16 sm:py-24">
        {/* Hero */}
        <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#0b1f17] to-[#0d2b1d] shadow-[0_20px_60px_rgba(240,165,0,0.12)]">
            <span className="bg-gradient-to-br from-amber-300 to-amber-500 bg-clip-text text-3xl font-black tracking-tight text-transparent">
              MW
            </span>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.2em] text-amber-400/90">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Platform Architect &amp; Developer
            </p>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
              Muhammad Whiz
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/60">
              The PineHills INAHS digital platform — website, CMS, student portal and
              institutional infrastructure — is designed, engineered and secured by
              Muhammad Whiz.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="https://muhammadwhiz.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-[14px] font-bold text-[#0b1f17] shadow-[0_10px_30px_rgba(240,165,0,0.25)] transition-all duration-300 hover:shadow-[0_14px_40px_rgba(240,165,0,0.35)]"
          >
            Visit muhammadwhiz.vercel.app
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </a>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 text-[13px] text-white/70">
            <Wrench className="h-4 w-4 text-amber-400/80" aria-hidden />
            41 shipped projects — one studio
          </span>
        </div>

        {/* Capability cards */}
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {CAPABILITIES.map((c) => (
            <div
              key={c.title}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-amber-500/30"
            >
              <h2 className="mb-2.5 text-[15px] font-bold text-white/90">{c.title}</h2>
              <p className="text-[13px] leading-relaxed text-white/55">{c.body}</p>
            </div>
          ))}
        </div>

        {/* Stack */}
        <div className="mt-14 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
          <h2 className="mb-5 text-[12px] font-semibold uppercase tracking-[0.22em] text-white/40">
            Engineering stack behind PineHills
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {STACK.map((s) => (
              <div key={s.label} className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-4 py-3.5">
                <s.icon className="h-4.5 w-4.5 shrink-0 text-amber-400/90" aria-hidden />
                <span className="text-[13px] font-medium text-white/75">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Back home */}
        <div className="mt-14 flex items-center justify-between border-t border-white/[0.06] pt-8">
          <p className="text-[12px] text-white/35">
            Built with care for Pine Hills Institute of Nursing &amp; Allied Health Sciences, Abbottabad.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-[13px] text-white/60 transition hover:border-amber-400/40 hover:text-amber-300"
          >
            Back to PineHills
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </main>
    </div>
  );
}
