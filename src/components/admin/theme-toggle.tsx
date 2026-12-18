"use client";

/**
 * Pine Hills CMS - local theme toggle (small standalone next-themes copy).
 * Intentionally NOT importing from site-header: the admin console is a
 * self-contained application shell.
 *
 * Hydration-safe: next-themes' resolvedTheme is only known on the client.
 * `mounted` uses useSyncExternalStore so the server snapshot renders the
 * neutral state and the client picks the real value with no mismatch.
 */
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export function AdminThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      suppressHydrationWarning
      aria-label={mounted ? (isDark ? "Switch to light theme" : "Switch to dark theme") : "Toggle theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="size-9 rounded-full text-muted-foreground hover:text-foreground"
    >
      {mounted && isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
