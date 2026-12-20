/**
 * Size of a question's negative marking as a positive number (1 for "-1").
 * The backend sends it as -1 in some responses and 1 in others, and 0 is a
 * real value (numerical questions), so `|| 1` was wrong: it showed "--1"
 * and turned 0 into 1. Components add the minus sign themselves.
 */
export function negativeMarkSize(value: number | string | null | undefined, fallback = 1): number {
  if (value === null || value === undefined || value === "") return fallback;
  const n = Math.abs(Number(value));
  return Number.isFinite(n) ? n : fallback;
}
