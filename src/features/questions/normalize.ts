export type QuestionKind = "single" | "multi" | "numerical";

export function normalizeQuestionType(raw?: string | null): { kind: QuestionKind; isComprehension: boolean } {
  const t = (raw || "").toLowerCase();
  const isComprehension = t.includes("comprehension");
  const kind: QuestionKind = t.includes("multi") ? "multi" : (t.includes("integer") || t.includes("numerical")) ? "numerical" : "single";
  return { kind, isComprehension };
}

/** Tag shown on question cards (bookmarks, chapter list); keeps the site's original wording. */
export function typeLabel(raw?: string | null): string {
  const { kind } = normalizeQuestionType(raw);
  return kind === "multi" ? "Multiple Choice" : kind === "numerical" ? "Numerical" : "Single Choice";
}

/** Section string understood by ChapterWiseInterface (it checks includes("multi"|"numerical"|"single")). */
export function practiceSection(raw?: string | null): "Single Correct" | "Multiple Correct" | "Numerical" {
  const { kind } = normalizeQuestionType(raw);
  return kind === "multi" ? "Multiple Correct" : kind === "numerical" ? "Numerical" : "Single Correct";
}

export function firstImage(value: unknown): string | null {
  if (Array.isArray(value)) return (value.find((v) => typeof v === "string" && v) as string) ?? null;
  return typeof value === "string" && value ? value : null;
}

export function allImages(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((v): v is string => typeof v === "string" && !!v);
  return typeof value === "string" && value ? [value] : [];
}

export interface NormalizedOption { id: "A" | "B" | "C" | "D"; text: string; imageUrl: string | null; }
type RawOptions = Partial<Record<`option${"A"|"B"|"C"|"D"}${"text"|"image"}`, unknown>>;
export function buildOptions(options?: RawOptions | null): NormalizedOption[] {
  if (!options) return [];
  return (["A","B","C","D"] as const).flatMap((id) => {
    const text = typeof options[`option${id}text`] === "string" ? (options[`option${id}text`] as string) : "";
    const imageUrl = firstImage(options[`option${id}image`]);
    return text || imageUrl ? [{ id, text, imageUrl }] : [];
  });
}
