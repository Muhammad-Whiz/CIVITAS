"use client";

/**
 * Portal-local theme toggle - same visual language as the public site
 * header toggle but implemented standalone (no imports from site-header).
 */
import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function PortalThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Toggle light and dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full border border-border bg-background/60 text-foreground transition-all duration-300 hover:border-gold hover:text-gold focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <motion.span
        key={resolvedTheme ?? "initial"}
        initial={{ rotate: -60, opacity: 0, scale: 0.6 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="block"
      >
        <Sun className="hidden h-[18px] w-[18px] dark:block" aria-hidden />
        <Moon className="block h-[18px] w-[18px] dark:hidden" aria-hidden />
      </motion.span>
    </button>
  );
}
