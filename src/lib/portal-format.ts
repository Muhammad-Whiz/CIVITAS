/**
 * Portal formatting helpers - pure functions, safe on server AND client.
 * Locales are pinned ("en-GB"/"en-PK") so SSR and hydration render identically.
 */

export function formatPKR(amount: number): string {
  return `PKR ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(amount)}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** "12 Mar" - compact chip used in deadline / calendar rows. */
export function formatDateShort(iso: string | null | undefined): { day: string; month: string; year: string } | null {
  if (!iso) return null;
  const d = new Date(iso);
  return {
    day: new Intl.NumberFormat("en-GB", { minimumIntegerDigits: 2 }).format(d.getDate()),
    month: d.toLocaleDateString("en-GB", { month: "short" }),
    year: String(d.getFullYear()),
  };
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Split "Ayan Khan" → initials "AK". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/** First name for the welcome header. */
export function firstNameOf(name: string): string {
  return name.split(/\s+/)[0] ?? name;
}

/** Programme length in semesters - used by the journey timeline (never fabricates courses). */
export function programmeSemesters(programSlug: string): number {
  if (programSlug.startsWith("post-rn")) return 4;
  if (programSlug === "cna" || programSlug === "lhv") return 2;
  return 8;
}
