/**
 * Time helpers. "Today" for the dashboard means today in Pakistan
 * (UTC+5), because that is where the club and its events live.
 */

const PK_OFFSET_MS = 5 * 60 * 60 * 1000;

/** ISO timestamp (UTC) of 00:00 Pakistan time on the current PK date. */
export function pkTodayStartIso(): string {
  const nowPk = new Date(Date.now() + PK_OFFSET_MS);
  const y = nowPk.getUTCFullYear();
  const m = String(nowPk.getUTCMonth() + 1).padStart(2, "0");
  const d = String(nowPk.getUTCDate()).padStart(2, "0");
  return new Date(`${y}-${m}-${d}T00:00:00.000+05:00`).toISOString();
}

/** YYYY-MM-DD stamp for the current Pakistan date (used in file names). */
export function pkDateStamp(): string {
  const nowPk = new Date(Date.now() + PK_OFFSET_MS);
  const y = nowPk.getUTCFullYear();
  const m = String(nowPk.getUTCMonth() + 1).padStart(2, "0");
  const d = String(nowPk.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/** Current ISO timestamp (UTC) used for created_at. */
export function nowIso(): string {
  return new Date().toISOString();
}

const pkFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

/** "20 Nov, 09:45 am" in Pakistan time — for table rows and dialogs. */
export function formatPkDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return pkFormatter.format(date).replace(",", ",");
}

/** Time-only clock for the dashboard "last updated" pill. */
export function formatClock(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}
