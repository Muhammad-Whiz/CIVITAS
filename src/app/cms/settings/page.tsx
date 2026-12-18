import type { Metadata } from "next";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsSettingsPanel } from "@/components/cms/cms-settings-panel";
import { ROLE_LABELS } from "@/components/cms/cms-ui-bits";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function CmsSettingsPage() {
  const [users, siteSettings] = await Promise.all([
    d1Query<{
      id: string;
      email: string;
      name: string;
      role: string;
      isActive: number;
      lastLoginAt: string | null;
      createdAt: string;
    }>(
      `SELECT id, email, name, role, isActive, lastLoginAt, createdAt
       FROM User
       WHERE role != 'STUDENT'
       ORDER BY datetime(createdAt) ASC`,
    ),
    d1Query<{ key: string; value: string; category: string }>(
      `SELECT key, value, category FROM SiteSetting ORDER BY category ASC, key ASC`,
    ),
  ]);

  const settingsMap = new Map(siteSettings.map((s) => [s.key, s.value]));
  const institution = {
    name: settingsMap.get("institution_name") ?? "Pine Hills INAHS",
    address: settingsMap.get("institution_address") ?? "Pine Hills Road, Abbottabad, KPK, Pakistan",
    phone: settingsMap.get("institution_phone") ?? "+92 992 383333",
    email: settingsMap.get("institution_email") ?? "info@pinehills.edu.pk",
    academicYear: settingsMap.get("academic_year") ?? `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
    semester: settingsMap.get("current_semester") ?? "Fall",
  };

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="System"
        title="Settings"
        description="Institution profile, academic year, SMS gateway, biometric device and CMS user management."
      />

      <FadeIn>
        <CmsSettingsPanel
          institution={institution}
          users={users.map((u) => ({
            id: u.id,
            email: u.email,
            name: u.name,
            role: u.role,
            roleLabel: ROLE_LABELS[u.role] ?? u.role,
            isActive: u.isActive === 1,
            lastLoginAt: u.lastLoginAt,
            createdAt: u.createdAt,
          }))}
        />
      </FadeIn>
    </div>
  );
}
