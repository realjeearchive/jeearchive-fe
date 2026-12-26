// src/features/notification/api.ts
import { api } from "@/lib/api/client";

/** One notification as the backend sends it (GET /notification/getNotification). */
export interface RawNotificationItem {
  id: string;
  subject: string;
  content: string;
  studentId: string;
  created_at: string;
  sendingMedium: string[];
  from: string;
  to: string;
  /** Announcement | Update | TechnicalGlitch | Review */
  type: string;
  /** A path on this site, e.g. /dashboard (backends before Dec 2026: absent). */
  link?: string | null;
  /** Read state is kept on the server (backends before Dec 2026: absent). */
  isRead?: boolean;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

/** Where the next page starts: just after the last notification of this one. */
export interface NotificationCursor {
  before: string;
  beforeId: string;
}

export const NOTIFICATION_PAGE_SIZE = 20;

/** One page of notifications, newest first. */
export const fetchNotificationsPage = async (cursor?: NotificationCursor): Promise<RawNotificationItem[]> => {
  const q = new URLSearchParams({ limit: String(NOTIFICATION_PAGE_SIZE) });
  if (cursor) {
    q.set("before", cursor.before);
    q.set("beforeId", cursor.beforeId);
  }
  const res = await api.get<ApiEnvelope<RawNotificationItem[]>>(`/notification/getNotification?${q}`);
  if (!res?.success || !Array.isArray(res.data)) throw new Error("Failed to load notifications");
  return res.data;
};

/** The bell's badge. */
export const fetchUnreadCount = async (): Promise<number> => {
  const res = await api.get<ApiEnvelope<{ count: number }>>("/notification/unreadCount");
  if (!res?.success || typeof res.data?.count !== "number") throw new Error("Failed to load the unread count");
  return res.data.count;
};

export const markNotificationsRead = (ids: string[]) =>
  api.post<ApiEnvelope<{ marked: number }>>("/notification/markRead", { ids });

export const markAllNotificationsRead = () =>
  api.post<ApiEnvelope<{ count: number }>>("/notification/markAllRead");
