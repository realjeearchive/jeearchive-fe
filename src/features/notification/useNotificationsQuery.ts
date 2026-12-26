"use client";

import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import {
  fetchNotificationsPage,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationsRead,
  type NotificationCursor,
} from "./api";
import { nextCursor, unreadAmong, withRead, type NotificationPages } from "./cache";

// Read state is kept on the server (before Dec 2026 it was in each
// browser's localStorage, so devices disagreed and logging out made every
// notification unread again).
export const NOTIFICATIONS_QUERY_KEY = ["notifications"] as const; // invalidates both below
export const NOTIFICATIONS_LIST_KEY = ["notifications", "list"] as const;
export const NOTIFICATIONS_UNREAD_KEY = ["notifications", "unreadCount"] as const;

/** How often an open tab asks for the unread count (paused while the tab is hidden). */
export const UNREAD_POLL_MS = 90_000;

/** The bell's badge: polled while the tab is visible, and refreshed when you come back to the tab. */
export function useUnreadCountQuery(enabled = true) {
  return useQuery({
    queryKey: NOTIFICATIONS_UNREAD_KEY,
    queryFn: fetchUnreadCount,
    enabled,
    staleTime: 30_000,
    refetchInterval: UNREAD_POLL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
}

/** The list, a page at a time ("Load more"). Only fetched once the bell is opened. */
export function useNotificationsListQuery(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: NOTIFICATIONS_LIST_KEY,
    queryFn: ({ pageParam }) => fetchNotificationsPage(pageParam),
    initialPageParam: undefined as NotificationCursor | undefined,
    getNextPageParam: (lastPage) => nextCursor(lastPage),
    enabled,
    staleTime: 60_000,
  });
}

type Snapshot = { list?: NotificationPages; count?: number };

function snapshot(): Snapshot {
  return {
    list: queryClient.getQueryData<NotificationPages>(NOTIFICATIONS_LIST_KEY),
    count: queryClient.getQueryData<number>(NOTIFICATIONS_UNREAD_KEY),
  };
}

function restore(s?: Snapshot) {
  if (!s) return;
  queryClient.setQueryData(NOTIFICATIONS_LIST_KEY, s.list);
  queryClient.setQueryData(NOTIFICATIONS_UNREAD_KEY, s.count);
}

/** Marks notifications read: shown at once, put back if the server says no. */
export function useMarkNotificationsRead() {
  return useMutation({
    mutationFn: (ids: string[]) => markNotificationsRead(ids),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const before = snapshot();
      const newlyRead = unreadAmong(before.list, ids);
      queryClient.setQueryData<NotificationPages>(NOTIFICATIONS_LIST_KEY, (d) => withRead(d, ids));
      if (typeof before.count === "number") {
        queryClient.setQueryData(NOTIFICATIONS_UNREAD_KEY, Math.max(0, before.count - newlyRead));
      }
      return before;
    },
    onError: (_err, _ids, before) => restore(before),
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_UNREAD_KEY }),
  });
}

/** "Mark all as read" on every device. */
export function useMarkAllNotificationsRead() {
  return useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
      const before = snapshot();
      queryClient.setQueryData<NotificationPages>(NOTIFICATIONS_LIST_KEY, (d) => withRead(d, "all"));
      queryClient.setQueryData(NOTIFICATIONS_UNREAD_KEY, 0);
      return before;
    },
    onError: (_err, _vars, before) => restore(before),
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_UNREAD_KEY }),
  });
}

/** A new unread count arrived: the list may have new items. Refetched now if open, else when next opened. */
export function listMayHaveChanged() {
  return queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_LIST_KEY });
}
