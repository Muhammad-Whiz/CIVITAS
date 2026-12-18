"use client";

/**
 * Pine Hills CMS - application shell. Obsidian background, sidebar + topbar.
 * Collapsible sidebar with smooth transitions, content area with max-width.
 *
 * Additive behaviour (Task: STUDENT-FACULTY-MGMT-1):
 * The shell accepts an optional `impersonator` + `target` prop pair
 * that, when set, causes the sidebar to render an impersonation
 * indicator chip in its footer (gold/red accent). The actual stop
 * button lives in the ImpersonationBanner which is rendered by the
 * CMS layout (cms/layout.tsx) above the shell's content area.
 */
import { useEffect, useState } from "react";
import { CmsSidebar } from "@/components/cms/cms-sidebar";
import { CmsTopbar, type CmsUser } from "@/components/cms/cms-topbar";
import { CmsThemeBoot } from "@/components/cms/cms-theme-boot";
import type { ImpersonatorInfo } from "@/components/cms/impersonation-banner";

export interface CmsShellProps {
  user: CmsUser;
  notifications?: Array<{
    id: string;
    title: string;
    description: string;
    createdAt: string;
    type: string;
  }>;
  impersonator?: ImpersonatorInfo | null;
  target?: { name: string; email: string } | null;
  children: React.ReactNode;
}

export function CmsShell({ user, notifications, impersonator, target, children }: CmsShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  // Restore sidebar state from sessionStorage
  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem("cms-sidebar-collapsed");
      if (stored === "true") setCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  // Persist sidebar state
  useEffect(() => {
    try {
      window.sessionStorage.setItem("cms-sidebar-collapsed", String(collapsed));
    } catch {
      // ignore
    }
  }, [collapsed]);

  return (
    <div data-cms-root className="relative flex min-h-svh bg-[#0A0A0A] text-[#F8F6F0] antialiased">
      <CmsThemeBoot />
      <CmsSidebar
        collapsed={collapsed}
        impersonator={impersonator ?? null}
        target={target ?? null}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <CmsTopbar
          user={user}
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((c) => !c)}
          notifications={notifications}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
