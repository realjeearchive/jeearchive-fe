/**
 * Short label for a stored question type (SingleCorrect, MultiCorrect,
 * Integer, and their Comprehension* versions, which have a passage).
 */
export function questionTypeTag(type: string | null | undefined): string {
  const t = (type ?? "").toLowerCase();
  if (t.includes("multi")) return "Multiple Correct";
  if (t.includes("integer") || t.includes("numerical")) return "Numerical";
  return "Single Choice";
}
