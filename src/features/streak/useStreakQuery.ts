"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchStreakData, type StreakData } from "./api";

export const STREAK_QUERY_KEY = ["streak"] as const;

// Lives in the header, which remounts whenever the user leaves and re-enters
// the dashboard layout (e.g. full-screen practice, a test, solutions); the
// cache stops each remount from refetching. Practice submissions invalidate
// it so a new streak still shows up promptly.
export function useStreakQuery() {
  return useQuery<StreakData>({
    queryKey: STREAK_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchStreakData();
      if (!res.success || !res.data) throw new Error("Failed to load streak");
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
