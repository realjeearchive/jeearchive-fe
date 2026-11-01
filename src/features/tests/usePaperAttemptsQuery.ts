"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPaperAttemptsDetails, type PaperAttemptDetail } from "./api";

export const PAPER_ATTEMPTS_QUERY_KEY = ["paperAttempts"] as const;

export const paperAttemptsQueryKey = (examName: string, year: string) =>
  [...PAPER_ATTEMPTS_QUERY_KEY, examName, year] as const;

/**
 * Papers for one exam/year with the student's attempt status. Cached per
 * exam+year, so revisiting the list or flipping back to a year is instant,
 * and a slow response for an old year can no longer overwrite the year the
 * student switched to. Starting or submitting a test invalidates it.
 */
export function usePaperAttemptsQuery(examName: string, year: string) {
  return useQuery<PaperAttemptDetail[]>({
    queryKey: paperAttemptsQueryKey(examName, year),
    queryFn: async () => {
      let res;
      try {
        res = await fetchPaperAttemptsDetails(examName, year);
      } catch {
        throw new Error("Network issue. Please check your connection.");
      }
      if (!res.success || !res.data) throw new Error("Couldn't load papers. Try refreshing.");
      return res.data;
    },
    enabled: !!examName && !!year,
  });
}
