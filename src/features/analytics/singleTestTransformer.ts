// src/features/analytics/singleTestTransformer.ts

import { SingleTestPayload } from "./singleTestApi";

export interface TransformedSingleTestUI {
  meta: {
    myScore: number;
    totalMarks: number;
    accuracy: number;
    timeTaken: number;
    examType: "MAIN" | "ADVANCED";
  };
  stats: {
    correct: number;
    attempted: number;
    totalQs: number;
    positiveScore: number;
    negativeScore: number;
  };
  subjects: {
    maths: { name: string; score: number; total: number; attempted: number; accuracy: number; time: number };
    physics: { name: string; score: number; total: number; attempted: number; accuracy: number; time: number };
    chemistry: { name: string; score: number; total: number; attempted: number; accuracy: number; time: number };
  };
}

type SubjectKey = "maths" | "physics" | "chemistry";

function subjectKey(subject: string | undefined): SubjectKey | null {
  const s = (subject ?? "").toLowerCase();
  if (s.startsWith("math")) return "maths";
  if (s.startsWith("phys")) return "physics";
  if (s.startsWith("chem")) return "chemistry";
  return null;
}

export const transformSingleTestData = (
  rawData: SingleTestPayload | null,
  paperTotalMarks?: number
): TransformedSingleTestUI | null => {
  if (!rawData) return null;

  const { math, physics, chemistry, overall, exam, finalVerdict } = rawData;

  const isAdvanced = exam?.toLowerCase().includes("advanced") || false;

  // Maximum marks per subject, from the paper's own questions (every
  // question is in finalVerdict, attempted or not). Before, these were fixed
  // at 300/180, which was wrong for every paper with a different total.
  const maxBySubject = { maths: 0, physics: 0, chemistry: 0 };
  for (const q of finalVerdict ?? []) {
    const key = subjectKey(q.subject);
    if (key) maxBySubject[key] += Math.max(0, q.totalPositiveMarks || 0);
  }
  const fromPaper = maxBySubject.maths + maxBySubject.physics + maxBySubject.chemistry;
  // Only if the paper's questions are missing: the paper total the caller
  // knows, else the old fixed values.
  const fallbackTotal = paperTotalMarks ?? (isAdvanced ? 180 : 300);
  const totalMarks = fromPaper > 0 ? fromPaper : fallbackTotal;
  const subjectTotal = (key: SubjectKey) => (fromPaper > 0 ? maxBySubject[key] : fallbackTotal / 3);

  // My Score (total marks obtained)
  const myScore = (math?.marks || 0) + (physics?.marks || 0) + (chemistry?.marks || 0);

  // Positive and Negative scores
  // Partial marks (JEE Advanced multi-correct) are positive marks too; the
  // backend sends them separately as "paritalMarks".
  const positiveOf = (s?: SingleTestPayload["math"]) => (s?.positiveMarks || 0) + (s?.paritalMarks || 0);
  const positiveScore = positiveOf(math) + positiveOf(physics) + positiveOf(chemistry);
  const negativeScore = (math?.negativeMarks || 0) + (physics?.negativeMarks || 0) + (chemistry?.negativeMarks || 0);

  // Stats from overall
  const totalQs = overall?.totalQuestions || 75;
  const attempted = overall?.totalAttempted || 0;
  const correct = overall?.totalCorrect || 0;
  const accuracy = overall?.overallAccuracy || 0;
  const timeTakenSecs = overall?.totalTimeTaken || 0;

  return {
    meta: {
      myScore: myScore,
      totalMarks: totalMarks,
      accuracy: Number(accuracy.toFixed(1)),
      timeTaken: Math.round(timeTakenSecs / 60), // Convert seconds to minutes
      examType: isAdvanced ? "ADVANCED" : "MAIN",
    },
    stats: {
      correct: correct,
      attempted: attempted,
      totalQs: totalQs,
      positiveScore: positiveScore,
      negativeScore: negativeScore,
    },
    subjects: {
      maths: {
        name: "Mathematics",
        score: math?.marks || 0,
        total: subjectTotal("maths"),
        attempted: math?.attempt || 0,
        accuracy: Math.round(math?.accuracy || 0),
        time: Math.round((math?.timeTaken || 0) / 60),
      },
      physics: {
        name: "Physics",
        score: physics?.marks || 0,
        total: subjectTotal("physics"),
        attempted: physics?.attempt || 0,
        accuracy: Math.round(physics?.accuracy || 0),
        time: Math.round((physics?.timeTaken || 0) / 60),
      },
      chemistry: {
        name: "Chemistry",
        score: chemistry?.marks || 0,
        total: subjectTotal("chemistry"),
        attempted: chemistry?.attempt || 0,
        accuracy: Math.round(chemistry?.accuracy || 0),
        time: Math.round((chemistry?.timeTaken || 0) / 60),
      },
    },
  };
};