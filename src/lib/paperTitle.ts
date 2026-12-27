// One title for a paper wherever a test is listed or reported, e.g.
// "JEE Main 2026 23 January (Evening)" or "JEE Advanced 2025 18 May (Paper 1)".
// The analytics list and the report header used to leave the day out.

const EXAM_NAMES: Record<string, string> = {
  JEE_MAIN: "JEE Main",
  JEE_ADVANCED: "JEE Advanced",
};

/** "JEE_MAIN" → "JEE Main"; any other name with its underscores as spaces. */
export function examDisplayName(raw: string): string {
  return EXAM_NAMES[raw] ?? raw.replace(/_/g, " ");
}

export interface PaperTitleParts {
  year?: number | string | null;
  date?: number | string | null;
  month?: string | null;
  shift?: string | null;
}

/**
 * "<exam> <year> <date> <month> (<shift>)", leaving out what's missing.
 * Null when the paper has no year, date or month: the caller picks its own
 * fallback ("JEE Main Mock Test", "Mock Test", …).
 */
export function paperTitle(examName: string, paper?: PaperTitleParts | null): string | null {
  const year = paper?.year ?? "";
  const date = paper?.date ?? "";
  const month = paper?.month ?? "";
  if (!year && !date && !month) return null;
  const shift = paper?.shift ? `(${paper.shift.replace(/_/g, " ")})` : "";
  return [examName, year, date, month, shift].filter(Boolean).join(" ");
}
