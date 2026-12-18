/**
 * Pine Hills INAHS — internal assessment grade scale.
 * Used by the Teacher Portal marks entry (auto-grade) and mirrored
 * client-side for live previews. Single source of truth lives here.
 *
 *   A+ ≥ 90 · A ≥ 80 · B ≥ 70 · C ≥ 60 · D ≥ 50 · F below 50
 */
export const GRADE_SCALE = [
  { grade: "A+", minPct: 90 },
  { grade: "A", minPct: 80 },
  { grade: "B", minPct: 70 },
  { grade: "C", minPct: 60 },
  { grade: "D", minPct: 50 },
  { grade: "F", minPct: 0 },
] as const;

export function computeGrade(
  obtainedMarks: number,
  totalMarks: number,
): string {
  if (!Number.isFinite(obtainedMarks) || !Number.isFinite(totalMarks) || totalMarks <= 0) {
    return "F";
  }
  const pct = (obtainedMarks / totalMarks) * 100;
  for (const step of GRADE_SCALE) {
    if (pct >= step.minPct) return step.grade;
  }
  return "F";
}
