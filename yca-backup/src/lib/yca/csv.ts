import { ageBracketLabel } from "./validation";
import type { RegistrationRecord } from "./types";

/** CSV column headers (shared by the bulk export and per-record download). */
const CSV_HEADERS = [
  "Reference",
  "Full Name",
  "Mobile",
  "Email",
  "Age Bracket",
  "City",
  "Institution",
  "Attendees",
  "Comments",
  "Created At",
];

function cell(value: string | number | null | undefined): string {
  const s = value == null ? "" : String(value);
  // guard against CSV formula injection when opened in Excel
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function recordCells(r: RegistrationRecord): (string | number | null)[] {
  return [
    r.reference,
    r.fullName,
    r.mobile,
    r.email,
    ageBracketLabel(r.ageBracket),
    r.city,
    r.institution,
    r.attendees,
    r.comments,
    r.createdAt,
  ];
}

/** Build RFC-4180-ish CSV with a UTF-8 BOM so Excel renders it correctly. */
export function recordsToCsv(rows: RegistrationRecord[]): string {
  const lines: string[] = [CSV_HEADERS.map(cell).join(",")];
  for (const row of rows) {
    lines.push(recordCells(row).map(cell).join(","));
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

/** Build a small human-readable .txt summary for a single record. */
export function recordToText(r: RegistrationRecord): string {
  const line = (label: string, value: string | number | null) =>
    `${label.padEnd(14)}: ${value == null || value === "" ? "-" : String(value)}`;
  return [
    "Youth Club Abbottabad — Registration Record",
    "------------------------------------------",
    line("Reference", r.reference),
    line("Full Name", r.fullName),
    line("Mobile", r.mobile),
    line("Email", r.email),
    line("Age Bracket", ageBracketLabel(r.ageBracket)),
    line("City", r.city),
    line("Institution", r.institution),
    line("Attendees", r.attendees),
    line("Comments", r.comments),
    line("Created At", r.createdAt),
    "------------------------------------------",
  ].join("\n");
}
