/**
 * Pakistan Standard Time (Asia/Karachi) calendar helpers.
 *
 * ClassAttendance.date and other day-grain fields are stored as
 * "YYYY-MM-DD" strings in the Asia/Karachi calendar day (see schema).
 * These helpers must be used everywhere a "today" boundary is needed
 * so server-side computations agree regardless of the host timezone.
 */

/** Today in Asia/Karachi as "YYYY-MM-DD" (en-CA locale emits ISO order). */
export function pktToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
}

/** A PKT calendar day N days before today, as "YYYY-MM-DD". */
export function pktDaysAgo(days: number): string {
  const now = new Date();
  const d = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
}

/** Current instant formatted for SQLite `datetime()` comparisons (ISO 8601). */
export function nowISO(): string {
  return new Date().toISOString();
}

/** Human label for a "YYYY-MM-DD" PKT day, e.g. "12 Mar 2026". */
export function pktDayLabel(day: string): string {
  const d = new Date(`${day}T12:00:00Z`); // noon UTC avoids TZ edge flips
  if (Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
