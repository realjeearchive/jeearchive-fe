"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchMyNotifications, type RawNotificationItem } from "./api";

export const NOTIFICATIONS_QUERY_KEY = ["notifications"] as const;

/** Notifications, newest first. Read state is local-only (useNotificationStore). */
export function useNotificationsQuery() {
  return useQuery<RawNotificationItem[]>({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchMyNotifications();
      if (!res?.success || !res.data) throw new Error("Failed to load notifications");
      return [...res.data].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
    staleTime: 5 * 60 * 1000,
  });
}
