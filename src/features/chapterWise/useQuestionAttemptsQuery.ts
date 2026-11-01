"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchQuestionAttempts, type QuestionAttemptsResponse } from "./api";

export const questionAttemptsQueryKey = (questionId: string) => ["questionAttempts", questionId] as const;

/**
 * A question's past attempts, loaded only once the student opens its
 * solution/history tab. Cached per question so flipping back to a question
 * doesn't refetch; a new local attempt is added straight into the cache.
 */
export function useQuestionAttemptsQuery(questionId: string | undefined, enabled: boolean) {
  return useQuery<QuestionAttemptsResponse>({
    queryKey: questionAttemptsQueryKey(questionId ?? ""),
    queryFn: () => fetchQuestionAttempts(questionId as string),
    enabled: enabled && !!questionId,
    staleTime: 5 * 60 * 1000,
  });
}
