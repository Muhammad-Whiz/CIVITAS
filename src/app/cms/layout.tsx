import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { getAuthUser, ADMIN_ROLES } from "@/lib/auth";
import { CmsShell } from "@/components/cms/cms-shell";
import { ImpersonationBanner } from "@/components/cms/impersonation-banner";
import { d1Query } from "@/lib/d1";
import "./cms.css";

export const metadata: Metadata = {
  title: {
    default: "CMS Panel · Pine Hills INAHS",
    template: "%s · Pine Hills CMS",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

/**
 * CMS ERP layout - separate from the public site and the existing /admin.
 * Served at cms.pinehills.edu.pk/* (rewritten to /cms/* by middleware).
 * Dark obsidian background, glassmorphism shell, gold accents.
 * Only ADMIN_ROLES see the full ERP shell; others see the bare login page.
 *
 * Additive behaviour (Task: STUDENT-FACULTY-MGMT-1):
 * When an admin is impersonating another admin/staff member, the
 * authenticated user's JWT carries an `imp` claim. We render the
 * ImpersonationBanner as the first child inside the CMS shell so it
 * sticks to the top of the content area. Non-impersonation sessions
 * see no banner (the conditional is `user.impersonator ?`).
 */
export default async function CmsLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  const isAdmin = !!user && (ADMIN_ROLES as string[]).includes(user.role);

  // If on the login route, render without the shell (split-screen login).
  // Otherwise, only admin roles see the shell; non-admins redirect to login.
  if (!isAdmin) {
    // Render children bare - the page itself will be the login form.
    return <div data-cms-root className="min-h-screen bg-[#0A0A0A] text-[#F8F6F0] antialiased">{children}</div>;
  }

  // Fetch live notifications for the topbar (recent announcements + applications).
  const [recentAnnouncements, recentApplications] = await Promise.all([
    d1Query<{
      id: string;
      title: string;
      body: string;
      publishedAt: string;
      audience: string;
    }>(
      `SELECT id, title, body, publishedAt, audience FROM Announcement WHERE isPublished = 1 ORDER BY datetime(publishedAt) DESC LIMIT 6`,
    ),
    d1Query<{ id: string; referenceId: string; fullName: string; createdAt: string; status: string }>(
      `SELECT id, referenceId, fullName, createdAt, status FROM Application WHERE status = 'new' ORDER BY datetime(createdAt) DESC LIMIT 4`,
    ),
  ]);

  const notifications = [
    ...recentAnnouncements.map((a) => ({
      id: `ann-${a.id}`,
      title: a.title,
      description: a.body.slice(0, 90),
      createdAt: a.publishedAt,
      type: "general",
    })),
    ...recentApplications.map((a) => ({
      id: `app-${a.id}`,
      title: `New application · ${a.referenceId}`,
      description: a.fullName,
      createdAt: a.createdAt,
      type: "admission",
    })),
  ];

  // Impersonation banner — rendered at the top of the content area when
  // the current session was issued via /api/admin/staff/[id]/impersonate.
  // The banner is sticky so it stays visible while the admin scrolls.
  const impersonator = user.impersonator;
  const target = { name: user.name, email: user.email };
  const banner = impersonator ? (
    <ImpersonationBanner
      impersonator={impersonator}
      targetName={user.name}
      targetEmail={user.email}
    />
  ) : null;

  return (
    <CmsShell
      user={{ name: user.name, email: user.email, role: user.role }}
      notifications={notifications}
      impersonator={impersonator ?? null}
      target={impersonator ? target : null}
    >
      {banner}
      {children}
    </CmsShell>
  );
}
