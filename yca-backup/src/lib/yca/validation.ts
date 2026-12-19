/**
 * Shared validation rules for participant registration.
 * Used by BOTH the client form and the server API so validation
 * can never drift between the two.
 */

export const AGE_BRACKETS = [
  { value: "under-18", label: "Under 18" },
  { value: "18-25", label: "18\u201325" },
  { value: "26+", label: "26+" },
] as const;

export type AgeBracket = (typeof AGE_BRACKETS)[number]["value"];

export const LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 120,
  cityMin: 1,
  cityMax: 60,
  institutionMax: 120,
  commentsMax: 1000,
  attendeesMin: 1,
  attendeesMax: 20,
} as const;

export function isAgeBracket(value: unknown): value is AgeBracket {
  return AGE_BRACKETS.some((a) => a.value === value);
}

/** Human-friendly label for an age bracket value (e.g. "under-18" -> "Under 18"). */
export function ageBracketLabel(value: string): string {
  return AGE_BRACKETS.find((a) => a.value === value)?.label ?? value;
}

/**
 * Normalize a Pakistani mobile number to the canonical +923XXXXXXXXX form.
 *
 * Accepted inputs (separators like spaces, dashes and dots are ignored):
 *   03XXXXXXXXX      0300 1234567
 *   +923XXXXXXXXX    +92 300 1234567
 *   923XXXXXXXXX     923001234567
 *   00923XXXXXXXXX   0092 300 1234567
 *
 * Returns the normalized "+923XXXXXXXXX" string, or null when the
 * input is not a recognizable Pakistani mobile number.
 */
export function normalizePakMobile(raw: string): string | null {
  if (typeof raw !== "string") return null;
  const compact = raw.replace(/[\s\-().\u2013\u2014]/g, "");
  if (!/^\+?\d+$/.test(compact)) return null;

  const digits = compact.startsWith("+") ? compact.slice(1) : compact;

  if (digits.startsWith("00")) {
    const stripped = digits.slice(2);
    if (stripped.startsWith("92") && stripped.length === 12) {
      const candidate = `+${stripped}`;
      return isCanonical(candidate) ? candidate : null;
    }
    if (stripped.startsWith("03") && stripped.length === 11) {
      const candidate = `+92${stripped.slice(1)}`;
      return isCanonical(candidate) ? candidate : null;
    }
    return null;
  }

  if (digits.startsWith("03") && digits.length === 11) {
    // national form: replace the leading 0 with +92
    const candidate = `+92${digits.slice(1)}`;
    return isCanonical(candidate) ? candidate : null;
  }
  if (digits.startsWith("3") && digits.length === 10) {
    // subscriber form without any prefix
    const candidate = `+92${digits}`;
    return isCanonical(candidate) ? candidate : null;
  }
  if (digits.startsWith("92") && digits.length === 12) {
    // already carries the country code
    const candidate = `+${digits}`;
    return isCanonical(candidate) ? candidate : null;
  }
  return null;
}

function isCanonical(value: string): boolean {
  return /^\+923\d{9}$/.test(value);
}

/** Loose but sane email check; used only when a value is provided. */
export function isValidEmail(raw: string): boolean {
  if (typeof raw !== "string") return false;
  const value = raw.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export function clampAttendees(value: number): number {
  if (!Number.isFinite(value)) return LIMITS.attendeesMin;
  return Math.min(
    LIMITS.attendeesMax,
    Math.max(LIMITS.attendeesMin, Math.round(value)),
  );
}

/* ── Friendly messages shared by client + server ───────────────── */

export const MESSAGES = {
  fullNameRequired: "Please enter your full name.",
  mobileRequired: "Mobile number is required.",
  mobileInvalid:
    "Enter a valid Pakistani mobile number \u2014 e.g. 0300 1234567 or +92 300 1234567.",
  emailInvalid:
    "That email doesn\u2019t look right. Please check it, or leave the field empty.",
  ageRequired: "Please select an age bracket.",
  cityRequired: "City is required.",
  attendeesInvalid: "Number of attendees must be between 1 and 20.",
} as const;
