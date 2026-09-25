export type ReadingStatus = "critical" | "warning" | "normal";

export function readingStatus(
  fillLevelPct: number,
  criticalThreshold: number | null | undefined,
  warningThreshold: number | null | undefined,
): ReadingStatus {
  const critical = criticalThreshold ?? 90;
  const warning = warningThreshold ?? 80;
  if (fillLevelPct >= critical) return "critical";
  if (fillLevelPct >= warning) return "warning";
  return "normal";
}
