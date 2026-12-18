/**
 * Pakistan Standard Time (Asia/Karachi, UTC+05:00) calendar helpers.
 * ClassAttendance.date is a "YYYY-MM-DD" string representing the PKT
 * academic day — never a UTC instant — so roll-marking stays stable
 * across server timezones.
 */
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Today's PKT calendar day as "YYYY-MM-DD". */
export function todayPKT(now: Date = new Date()): string {
  return new Date(now.getTime() + PKT_OFFSET_MS).toISOString().slice(0, 10);
}

/** Strict "YYYY-MM-DD" validation (no auto-rolling like Date parsing). */
export function isValidPKTDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(`${value}T00:00:00Z`);
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() + 1 === m &&
    dt.getUTCDate() === d
  );
}

/** Bounds: allow registers within a ±1 year window around today. */
export function isReasonablePKTDate(value: string, now: Date = new Date()): boolean {
  if (!isValidPKTDate(value)) return false;
  const t = Date.parse(`${value}T00:00:00Z`);
  const today = Date.parse(`${todayPKT(now)}T00:00:00Z`);
  const YEAR = 366 * 24 * 60 * 60 * 1000;
  return t >= today - YEAR && t <= today + YEAR;
}
