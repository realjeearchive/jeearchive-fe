"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchBannerData, type BackendBannerData } from "./announcement";

export const BANNER_QUERY_KEY = ["banner"] as const;

export function useBannerQuery() {
  return useQuery<BackendBannerData | null>({
    queryKey: BANNER_QUERY_KEY,
    // fetchBannerData already swallows errors and returns null.
    queryFn: fetchBannerData,
    staleTime: 5 * 60 * 1000,
  });
}
