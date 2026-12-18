"use client";

/**
 * Logout - DELETE /api/auth/session (clears the HttpOnly cookie server-side),
 * then returns to the portal sign-in screen.
 */
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function useLogout() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/session", { method: "DELETE" });
      router.push("/portal");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }, [router]);

  return { logout, loggingOut };
}

export function LogoutButton({ className, label = "Sign out" }: { className?: string; label?: string }) {
  const { logout, loggingOut } = useLogout();

  return (
    <button
      type="button"
      onClick={() => void logout()}
      disabled={loggingOut}
      aria-label="Sign out of the student portal"
      className={cn(
        "flex min-h-11 w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
        className
      )}
    >
      {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <LogOut className="h-4 w-4" aria-hidden />}
      <span>{loggingOut ? "Signing out…" : label}</span>
    </button>
  );
}
