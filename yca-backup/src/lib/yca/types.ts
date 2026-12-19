import { AGE_BRACKETS, type AgeBracket } from "./validation";

export type { AgeBracket };
export { AGE_BRACKETS };

/** A single stored registration, as served over the admin API (camelCase). */
export interface RegistrationRecord {
  id: string;
  reference: string;
  fullName: string;
  mobile: string;
  email: string | null;
  ageBracket: AgeBracket;
  city: string;
  institution: string | null;
  attendees: number;
  comments: string | null;
  createdAt: string;
}

export interface AgeBreakdown {
  "under-18": number;
  "18-25": number;
  "26+": number;
}

export interface StatsPayload {
  total: number;
  participants: number;
  today: number;
  byAge: AgeBreakdown;
  topCities: { city: string; count: number }[];
}

export interface ListPayload {
  rows: RegistrationRecord[];
  total: number;
  limit: number;
  offset: number;
}

/** Summary returned to the participant right after a successful registration. */
export interface RegistrationSummary {
  fullName: string;
  mobile: string;
  email: string | null;
  ageBracket: AgeBracket;
  city: string;
  institution: string | null;
  attendees: number;
  comments: string | null;
  createdAt: string;
}

export interface RegisterSuccess {
  ok: true;
  reference: string;
  summary: RegistrationSummary;
}

export interface ApiFailure {
  ok: false;
  error: string;
  fieldErrors?: Record<string, string>;
}

export type RegisterResponse = RegisterSuccess | ApiFailure;

export function ageLabel(value: string): string {
  const found = AGE_BRACKETS.find((a) => a.value === value);
  return found ? found.label : value;
}
