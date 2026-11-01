"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchTestSolutionData, type SolutionDataPayload } from "./solutionsApi";

export const solutionQueryKey = (testId: string) => ["solution", testId] as const;

export function useSolutionQuery(testId: string) {
  return useQuery<SolutionDataPayload>({
    queryKey: solutionQueryKey(testId),
    queryFn: async () => {
      let res;
      try {
        res = await fetchTestSolutionData(testId);
      } catch {
        throw new Error("Connection drop. Please check your internet and refresh.");
      }
      if (!res.success || !res.data) throw new Error("Failed to load solution data. Please try again.");
      return res.data;
    },
    enabled: !!testId,
    // A completed test's solutions never change, so cache them for the
    // session. An in-progress one (shown as locked) must be re-checked, since
    // the student may submit and come straight back.
    staleTime: (query) => (query.state.data?.session.status === "COMPLETED" ? Infinity : 0),
    gcTime: 30 * 60 * 1000,
    // The full paper with answers is the largest payload in the app; keep it
    // in memory only rather than re-serialising it into IndexedDB on every
    // cache write.
    meta: { persist: false },
  });
}
