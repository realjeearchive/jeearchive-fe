import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor, act } from "@testing-library/react";
import { queryClient } from "@/lib/queryClient";
import type { RawNotificationItem } from "../api";

vi.mock("../api", async (orig) => ({
  ...(await orig<typeof import("../api")>()),
  fetchUnreadCount: vi.fn(),
  fetchNotificationsPage: vi.fn(),
  markNotificationsRead: vi.fn(),
  markAllNotificationsRead: vi.fn(),
}));
import * as api from "../api";
import {
  NOTIFICATIONS_LIST_KEY,
  NOTIFICATIONS_UNREAD_KEY,
  useMarkAllNotificationsRead,
  useMarkNotificationsRead,
  useNotificationsListQuery,
  useUnreadCountQuery,
} from "../useNotificationsQuery";
import { flattenPages, type NotificationPages } from "../cache";

const n = (id: string, isRead = false): RawNotificationItem => ({
  id, subject: id, content: "", studentId: "s", created_at: "2026-12-26T10:00:00.000Z", sendingMedium: [], from: "Developer", to: "User", type: "Update", isRead,
});
const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
const list = () => flattenPages(queryClient.getQueryData<NotificationPages>(NOTIFICATIONS_LIST_KEY));

beforeEach(() => {
  queryClient.clear();
  vi.mocked(api.fetchUnreadCount).mockResolvedValue(2);
  vi.mocked(api.fetchNotificationsPage).mockResolvedValue([n("a"), n("b"), n("c", true)]);
});
afterEach(() => vi.clearAllMocks());

describe("notification queries", () => {
  it("the badge comes from the server's unread count", async () => {
    const { result } = renderHook(() => useUnreadCountQuery(), { wrapper });
    await waitFor(() => expect(result.current.data).toBe(2));
  });

  it("the list is not fetched until the bell is opened", async () => {
    const { rerender, result } = renderHook(({ open }) => useNotificationsListQuery(open), { wrapper, initialProps: { open: false } });
    await new Promise((r) => setTimeout(r, 20));
    expect(api.fetchNotificationsPage).not.toHaveBeenCalled();
    rerender({ open: true });
    await waitFor(() => expect(result.current.data?.pages[0]).toHaveLength(3));
  });

  it("mark as read: shown at once, and the count goes down", async () => {
    vi.mocked(api.markNotificationsRead).mockResolvedValue({ success: true, data: { marked: 1 } });
    const { result } = renderHook(() => ({ count: useUnreadCountQuery(), items: useNotificationsListQuery(true), mark: useMarkNotificationsRead() }), { wrapper });
    await waitFor(() => expect(result.current.items.data).toBeDefined());
    await waitFor(() => expect(result.current.count.data).toBe(2));

    vi.mocked(api.fetchUnreadCount).mockResolvedValue(1);
    act(() => result.current.mark.mutate(["a"]));
    await waitFor(() => expect(list().find((x) => x.id === "a")!.isRead).toBe(true));
    expect(queryClient.getQueryData(NOTIFICATIONS_UNREAD_KEY)).toBe(1);
    expect(api.markNotificationsRead).toHaveBeenCalledWith(["a"]);
  });

  it("mark as read: put back if the server says no", async () => {
    vi.mocked(api.markNotificationsRead).mockRejectedValue(new Error("500"));
    const { result } = renderHook(() => ({ count: useUnreadCountQuery(), items: useNotificationsListQuery(true), mark: useMarkNotificationsRead() }), { wrapper });
    await waitFor(() => expect(result.current.items.data).toBeDefined());
    await waitFor(() => expect(result.current.count.data).toBe(2));

    act(() => result.current.mark.mutate(["a"]));
    await waitFor(() => expect(result.current.mark.isError).toBe(true));
    expect(list().find((x) => x.id === "a")!.isRead).toBe(false);
    expect(queryClient.getQueryData(NOTIFICATIONS_UNREAD_KEY)).toBe(2);
  });

  it("mark all as read: every item read and the badge at 0", async () => {
    vi.mocked(api.markAllNotificationsRead).mockResolvedValue({ success: true, data: { count: 0 } });
    const { result } = renderHook(() => ({ count: useUnreadCountQuery(), items: useNotificationsListQuery(true), all: useMarkAllNotificationsRead() }), { wrapper });
    await waitFor(() => expect(result.current.items.data).toBeDefined());

    vi.mocked(api.fetchUnreadCount).mockResolvedValue(0);
    act(() => result.current.all.mutate());
    await waitFor(() => expect(list().every((x) => x.isRead)).toBe(true));
    expect(queryClient.getQueryData(NOTIFICATIONS_UNREAD_KEY)).toBe(0);
  });
});
