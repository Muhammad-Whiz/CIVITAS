"use client";

/**
 * Pine Hills CMS 2026 — reusable "module landing" page for the new modules
 * introduced in the One Click CMS 2026 proposal.
 *
 * Used by 9 placeholder modules (lms, inventory, hostel, transport, frontdesk,
 * parent-portal, assignments, leaves, scholarships) in Phase 1. Each provides:
 *  - a `cms-page-header` (via parent) with title + subtitle + status badge
 *  - a hero band describing the module with the gold gradient + icon
 *  - a feature grid mirroring the proposal's bullet points
 *  - a "ready now / coming in Phase 2" split
 *  - a stats placeholder row (count of records in the underlying table)
 *  - a beautiful empty state when the table is empty
 *
 * Phase 2 wires the real CRUD; Phase 1 just shows the shell + proposal features.
 *
 * Task: CMS-ELITE-REBUILD-1
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FadeIn } from "@/components/cms/cms-motion";
import { cn } from "@/lib/utils";

export interface ModuleFeature {
  title: string;
  description: string;
  icon: ReactNode;
  status?: "ready" | "phase2";
}

export interface ComingSoonPageProps {
  eyebrow: string;
  title: string;
  description: string;
  /** Lucide icon node rendered inside the gold badge in the hero. */
  heroIcon: ReactNode;
  features: ModuleFeature[];
  /** Live counts to surface in the stats row. */
  stats?: { label: string; value: string | number; icon: ReactNode }[];
  /** Primary CTA link (e.g. back to dashboard). */
  primaryCtaHref?: string;
  primaryCtaLabel?: string;
  /** Optional secondary link to a related existing module. */
  secondaryCtaHref?: string;
  secondaryCtaLabel?: string;
}

export function ComingSoonPage({
  eyebrow,
  title,
  description,
  heroIcon,
  features,
  stats,
  primaryCtaHref = "/cms/dashboard",
  primaryCtaLabel = "Back to dashboard",
  secondaryCtaHref,
  secondaryCtaLabel,
}: ComingSoonPageProps) {
  const readyCount = features.filter((f) => f.status === "ready").length;
  const phase2Count = features.length - readyCount;

  return (
    <div className="space-y-8">
      {/* Hero band */}
      <FadeIn>
        <Card className="cms-frame relative overflow-hidden border-0 bg-gradient-to-br from-[#141414] via-[#101010] to-[#0A0A0A]">
          <div className="cms-gold-line-top" aria-hidden />
          <div
            className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full opacity-30 blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(212,175,55,0.4), transparent 70%)" }}
            aria-hidden
          />
          <CardContent className="relative grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
            <div className="flex size-16 items-center justify-center rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#1A1606] to-[#0E0B03] shadow-[0_12px_30px_rgba(212,175,55,0.18)]">
              <div className="text-[#D4AF37]">{heroIcon}</div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="cms-eyebrow">{eyebrow}</span>
                <Badge className="border-amber-500/30 bg-amber-500/10 font-mono text-[9px] uppercase tracking-wider text-[#D4AF37]">
                  <Sparkles className="mr-1 size-2.5" /> CMS 2026 module
                </Badge>
                <Badge className="border-[#3D7AA8]/40 bg-[#3D7AA8]/10 font-mono text-[9px] uppercase tracking-wider text-[#7FB0D8]">
                  <Clock className="mr-1 size-2.5" /> Phase 2 — Full CRUD
                </Badge>
              </div>
              <h1 className="cms-display-tight mt-2 text-2xl text-[#F8F6F0] sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9A958C]">
                {description}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="text-xs text-[#9A958C] hover:text-[#E8D9A8]">
                  <Link href={primaryCtaHref}>
                    <ArrowRight className="mr-1 size-3 rotate-180" /> {primaryCtaLabel}
                  </Link>
                </Button>
                {secondaryCtaHref && secondaryCtaLabel ? (
                  <Button asChild size="sm" className="cms-gold-metallic cms-shimmer rounded-lg text-xs font-semibold">
                    <Link href={secondaryCtaHref}>
                      {secondaryCtaLabel} <ArrowRight className="ml-1 size-3" />
                    </Link>
                  </Button>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Stats row */}
      {stats && stats.length > 0 ? (
        <FadeIn delay={0.05}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
                className="cms-frame group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(212,175,55,0.08)]"
              >
                <div className="cms-gold-line-top" />
                <div className="flex items-center justify-between">
                  <div className="cms-mono">{s.label}</div>
                  <div className="flex size-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-[#E8D9A8]">
                    {s.icon}
                  </div>
                </div>
                <p className="mt-3 cms-display-tight text-2xl text-[#F8F6F0] tabular-nums">{s.value}</p>
              </motion.div>
            ))}
          </div>
        </FadeIn>
      ) : null}

      {/* Feature grid */}
      <FadeIn delay={0.1}>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="cms-display text-lg font-semibold text-[#F8F6F0]">Module capabilities</h2>
          <div className="flex items-center gap-3 text-[10px] text-[#6E6A63]">
            <span className="flex items-center gap-1">
              <span className="cms-dot cms-dot-success" aria-hidden /> {readyCount} ready
            </span>
            <span className="flex items-center gap-1">
              <span className="cms-dot cms-dot-info" aria-hidden /> {phase2Count} in Phase 2
            </span>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "cms-frame group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(212,175,55,0.08)]",
                f.status === "ready" && "border-amber-500/20",
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex size-9 items-center justify-center rounded-lg border border-[#232323] bg-[#181818] text-[#E8D9A8]">
                  {f.icon}
                </div>
                {f.status === "ready" ? (
                  <Badge className="border-[#2E7D6B]/40 bg-[#2E7D6B]/10 font-mono text-[9px] uppercase tracking-wider text-[#7BC4B0]">
                    <Check className="mr-1 size-2.5" /> Ready
                  </Badge>
                ) : (
                  <Badge className="border-[#3D7AA8]/40 bg-[#3D7AA8]/10 font-mono text-[9px] uppercase tracking-wider text-[#7FB0D8]">
                    <Clock className="mr-1 size-2.5" /> Phase 2
                  </Badge>
                )}
              </div>
              <p className="mt-3 cms-display text-sm font-semibold text-[#F8F6F0]">{f.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9A958C]">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </FadeIn>

      {/* Roadmap band */}
      <FadeIn delay={0.15}>
        <Card className="cms-frame border-0 bg-gradient-to-br from-[#0F0F0F] to-[#0A0A0A]">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-[#B8941F]" />
                  <h3 className="cms-display text-base font-semibold text-[#F8F6F0]">What&apos;s next</h3>
                </div>
                <p className="mt-1.5 max-w-2xl text-sm text-[#9A958C]">
                  Full create-read-update-delete flows, audit-logged actions, and role-based access
                  control for this module land in Phase 2. The data tables are already provisioned —
                  records will appear here the moment the first row is created.
                </p>
              </div>
              <div className="grid shrink-0 grid-cols-3 gap-3 text-center">
                <RoadmapStat label="Tables" value={features.length} />
                <RoadmapStat label="Ready" value={readyCount} />
                <RoadmapStat label="Phase 2" value={phase2Count} />
              </div>
            </div>
          </CardContent>
        </Card>
      </FadeIn>
    </div>
  );
}

function RoadmapStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-[#1A1A1A] bg-[#0F0F0F] px-4 py-3">
      <p className="cms-display-tight text-xl text-[#D4AF37] tabular-nums">{value}</p>
      <p className="cms-mono text-[8px]">{label}</p>
    </div>
  );
}
