// Pure helpers for the notification queries' cached data (unit-tested).
import type { InfiniteData } from "@tanstack/react-query";
import { NOTIFICATION_PAGE_SIZE, type NotificationCursor, type RawNotificationItem } from "./api";

export type NotificationPages = InfiniteData<RawNotificationItem[], NotificationCursor | undefined>;
type Pages = { pages: RawNotificationItem[][] };

/** The cursor after this page, or undefined when it was the last one. */
export function nextCursor(page: RawNotificationItem[]): NotificationCursor | undefined {
  if (page.length < NOTIFICATION_PAGE_SIZE) return undefined;
  const last = page[page.length - 1];
  return { before: last.created_at, beforeId: last.id };
}

/** Every loaded notification, newest first, without duplicates. */
export function flattenPages(data?: Pages): RawNotificationItem[] {
  if (!data) return [];
  const seen = new Set<string>();
  const out: RawNotificationItem[] = [];
  for (const page of data.pages) {
    for (const n of page) {
      if (seen.has(n.id)) continue;
      seen.add(n.id);
      out.push(n);
    }
  }
  return out;
}

/** Marks these (or, with "all", every loaded) notification read. Same object when nothing changes. */
export function withRead<T extends Pages>(data: T | undefined, ids: string[] | "all"): T | undefined {
  if (!data) return data;
  const match = ids === "all" ? () => true : ((set) => (id: string) => set.has(id))(new Set(ids));
  let changed = false;
  const pages = data.pages.map((page) =>
    page.map((n) => {
      if (n.isRead || !match(n.id)) return n;
      changed = true;
      return { ...n, isRead: true };
    }),
  );
  return changed ? { ...data, pages } : data;
}

/** How many of these ids are loaded and still unread. */
export function unreadAmong(data: Pages | undefined, ids: string[]): number {
  const set = new Set(ids);
  return flattenPages(data).filter((n) => set.has(n.id) && !n.isRead).length;
}
