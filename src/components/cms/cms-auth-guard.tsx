"use client";

/**
 * Pine Hills CMS - auth guard client component.
 * Renders children only when an admin is authenticated; otherwise
 * shows a redirect toast that sends the user back to /cms (login).
 */
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function CmsAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (!res.ok) {
          router.replace("/cms");
          return;
        }
        const data = (await res.json().catch(() => null)) as
          | { user?: { role?: string } }
          | null;
        if (data?.user?.role) {
          setOk(true);
        } else {
          router.replace("/cms");
        }
      } catch {
        router.replace("/cms");
      } finally {
        setChecking(false);
      }
    })();
  }, [router]);

  if (checking || !ok) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-5 animate-spin text-[#B8941F]" />
          <p className="cms-mono">Verifying session…</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
