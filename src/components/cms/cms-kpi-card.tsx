"use client";

/**
 * Pine Hills CMS - premium KPI card with icon, value, trend, and accent.
 * Gucci-tier polish: hairline gold rule, mono labels, display numerals.
 *
 * NOTE: accepts iconName (string) instead of icon (LucideIcon) because
 * Server Components cannot pass functions to Client Components in Next.js.
 */
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Megaphone,
  Receipt,
  ShieldCheck,
  TrendingUp,
  FileText,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  ArrowUp,
  Check,
  X,
  Settings,
  Send,
  MessageSquare,
  BookOpen,
  Zap,
  Trophy,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type TrendDirection = "up" | "down" | "flat";

const ICON_MAP: Record<string, LucideIcon> = {
  GraduationCap,
  Users,
  ClipboardList,
  Wallet,
  Bell,
  CalendarDays,
  Megaphone,
  Receipt,
  ShieldCheck,
  TrendingUp,
  FileText,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  ArrowUp,
  Check,
  X,
  Settings,
  Send,
  MessageSquare,
  BookOpen,
  Zap,
  Trophy,
};

export interface KpiCardProps {
  label: string;
  value: string | number;
  iconName: string;
  trend?: {
    direction: TrendDirection;
    value: string;
    period: string;
  };
  accent?: "gold" | "emerald" | "info" | "danger";
  sub?: string;
  delay?: number;
}

const ACCENT_BAR = {
  gold: "from-[#B8941F]/80 to-transparent",
  emerald: "from-[#2E7D6B]/80 to-transparent",
  info: "from-[#3D7AA8]/80 to-transparent",
  danger: "from-[#B33030]/80 to-transparent",
} as const;

const ACCENT_ICON_BG = {
  gold: "border-[#B8941F]/30 bg-[#B8941F]/10 text-[#E8D9A8]",
  emerald: "border-[#2E7D6B]/30 bg-[#2E7D6B]/10 text-[#7BC4B0]",
  info: "border-[#3D7AA8]/30 bg-[#3D7AA8]/10 text-[#7FB0D8]",
  danger: "border-[#B33030]/30 bg-[#B33030]/10 text-[#E08080]",
} as const;

export function CmsKpiCard({
  label,
  value,
  iconName,
  trend,
  accent = "gold",
  sub,
  delay = 0,
}: KpiCardProps) {
  const Icon = ICON_MAP[iconName] ?? ClipboardList;
  const TrendIcon =
    trend?.direction === "up" ? ArrowUpRight : trend?.direction === "down" ? ArrowDownRight : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className="cms-frame group relative overflow-hidden p-5"
    >
      <div className="cms-gold-line-top" />
      <div
        className={cn(
          "absolute inset-y-4 left-0 w-[2px] rounded-r-full bg-gradient-to-b opacity-60",
          ACCENT_BAR[accent],
        )}
        aria-hidden
      />
      <div className="relative flex items-start justify-between">
        <div className="cms-mono">{label}</div>
        <div
          className={cn(
            "flex size-9 items-center justify-center rounded-xl border",
            ACCENT_ICON_BG[accent],
          )}
        >
          <Icon className="size-4" />
        </div>
      </div>
      <p className="mt-3 cms-display-tight text-3xl text-[#F8F6F0] tabular-nums sm:text-[2.25rem]">
        {value}
      </p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 text-sm text-[#9A958C]">{sub}</div>
        {trend ? (
          <div
            className={cn(
              "flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
              trend.direction === "up" &&
                "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]",
              trend.direction === "down" &&
                "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]",
              trend.direction === "flat" &&
                "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]",
            )}
            title={trend.period}
          >
            {TrendIcon ? <TrendIcon className="size-3" /> : null}
            <span className="tabular-nums">{trend.value}</span>
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
