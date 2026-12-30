/**
 * Subject colours for charts and inline styles. The shades themselves live in
 * globals.css (--subject-*); change them there and every page follows.
 */
export const SUBJECT_COLORS = {
  Physics: "var(--subject-physics)",
  Chemistry: "var(--subject-chemistry)",
  Mathematics: "var(--subject-maths)",
} as const;

export type SubjectName = keyof typeof SUBJECT_COLORS;
