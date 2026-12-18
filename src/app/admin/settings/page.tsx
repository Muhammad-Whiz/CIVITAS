import type { Metadata } from "next";
import { d1Exec, d1Query, genId } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { EmptyState } from "@/components/admin/ui-bits";
import {
  SettingsManager,
  type SettingsByCategory,
  type SettingEntry,
} from "@/app/admin/settings/settings-manager";

export const metadata: Metadata = { title: "Site Settings" };
export const dynamic = "force-dynamic";

type SettingRow = {
  id: string;
  key: string;
  value: string;
  category: string;
  updatedAt: string;
};

export default async function SettingsPage() {
  const user = await getAuthUser();
  const canManage = user?.role === "SUPER_ADMIN";

  if (!canManage) {
    return (
      <div className="py-10">
        <EmptyState
          title="Site settings are restricted"
          description="Only Super Admin accounts can edit institutional configuration."
        />
      </div>
    );
  }

  let rows = await d1Query<SettingRow>(
    `SELECT id, key, value, category, updatedAt FROM SiteSetting
       ORDER BY category ASC, key ASC`,
  );

  // If no settings exist, seed a minimal default set so the page is usable.
  // D1 cannot do multi-row INSERT with VALUES tuples inside a single prepare
  // in a single statement (well it can - SQLite accepts up to 500 rows in a
  // VALUES clause), but we still want parameterized inserts to avoid any
  // quoting issues, so we issue them in parallel.
  if (rows.length === 0) {
    const defaults: { key: string; value: string; category: string }[] = [
      { key: "institution.name", value: "Pine Hills Institute of Nursing & Allied Health Sciences", category: "general" },
      { key: "institution.shortName", value: "Pine Hills INAHS", category: "general" },
      { key: "institution.tagline", value: "Knowledge. Compassion. Care.", category: "general" },
      { key: "institution.founded", value: "2021", category: "general" },
      { key: "contact.phone", value: "+92 992 338618", category: "contact" },
      { key: "contact.email", value: "info@pinehills.edu.pk", category: "contact" },
      { key: "contact.address", value: "Pine Hills INAHS, Abbottabad, Khyber Pakhtunkhwa, Pakistan", category: "contact" },
      { key: "contact.hours", value: "Mon–Fri 08:00–16:00 PKT", category: "contact" },
      { key: "social.facebook", value: "https://facebook.com/pinehillsinahs", category: "social" },
      { key: "social.instagram", value: "", category: "social" },
      { key: "social.youtube", value: "", category: "social" },
      { key: "social.linkedin", value: "", category: "social" },
      { key: "seo.title", value: "Pine Hills INAHS: Nursing & Allied Health Sciences, Abbottabad", category: "seo" },
      { key: "seo.description", value: "Pine Hills Institute of Nursing & Allied Health Sciences. KMU affiliated, PN&MC recognised, HEC recognised. BS Nursing, Post RN, Allied Health programmes.", category: "seo" },
      { key: "seo.verification", value: "", category: "seo" },
      { key: "admissions.intake", value: "Fall 2026", category: "admissions" },
      { key: "admissions.applyUrl", value: "/apply", category: "admissions" },
      { key: "fees.bankName", value: "Bank of Khyber", category: "fees" },
      { key: "fees.accountTitle", value: "Pine Hills INAHS", category: "fees" },
      { key: "fees.accountNumber", value: "", category: "fees" },
      { key: "fees.lateFee", value: "PKR 500 per week after the due date", category: "fees" },
    ];
    await Promise.all(
      defaults.map((d) =>
        d1Exec(
          `INSERT INTO SiteSetting (id, key, value, category, updatedAt)
             VALUES (?, ?, ?, ?, ?)`,
          genId("set_"),
          d.key,
          d.value,
          d.category,
          new Date().toISOString(),
        ),
      ),
    );

    rows = await d1Query<SettingRow>(
      `SELECT id, key, value, category, updatedAt FROM SiteSetting
         ORDER BY category ASC, key ASC`,
    );
  }

  const grouped: SettingsByCategory = {};
  for (const s of rows) {
    if (!grouped[s.category]) grouped[s.category] = [];
    grouped[s.category].push({
      key: s.key,
      value: s.value,
      updatedAt: s.updatedAt,
    } as SettingEntry);
  }

  return <SettingsManager initial={grouped} />;
}
