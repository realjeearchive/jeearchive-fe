"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchChapterInfo } from "./api";

export const chapterInfoQueryKey = (chapterSlug: string) => ["chapter", chapterSlug] as const;

export function useChapterInfoQuery(chapterSlug: string) {
  return useQuery({
    queryKey: chapterInfoQueryKey(chapterSlug),
    queryFn: () => fetchChapterInfo(chapterSlug),
    enabled: !!chapterSlug,
  });
}
