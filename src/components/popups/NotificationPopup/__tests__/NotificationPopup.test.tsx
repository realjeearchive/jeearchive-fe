import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NotificationPopup, type NotificationItem } from "../NotificationPopup";

afterEach(cleanup);

const item = (over: Partial<NotificationItem> = {}): NotificationItem => ({
  id: "n1", subject: "Results are out", content: "Short text", isRead: false, createdAt: new Date(Date.now() - 5 * 60_000).toISOString(), type: "Announcement", link: null, ...over,
});

function renderPopup(props: Partial<React.ComponentProps<typeof NotificationPopup>> = {}) {
  const handlers = { onMarkAsRead: vi.fn(), onMarkAllAsRead: vi.fn(), onLoadMore: vi.fn(), onRetry: vi.fn(), onOpenChange: vi.fn() };
  render(
    <NotificationPopup
      isOpen
      trigger={<button type="button">bell</button>}
      notifications={[item()]}
      unreadCount={1}
      status="ready"
      hasMore={false}
      loadingMore={false}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
}

describe("NotificationPopup", () => {
  it("shows the subject, a relative time and an unread marker", () => {
    renderPopup();
    expect(screen.getByText("Results are out")).toBeTruthy();
    expect(screen.getByText("5 min ago")).toBeTruthy();
    expect(screen.getByText("Unread.")).toBeTruthy();
  });

  it("mark as read and mark all as read", () => {
    const h = renderPopup();
    fireEvent.click(screen.getByRole("button", { name: "Mark as read" }));
    expect(h.onMarkAsRead).toHaveBeenCalledTimes(1);
    expect(h.onMarkAsRead).toHaveBeenCalledWith("n1");
    fireEvent.click(screen.getByRole("button", { name: "Mark all as read" }));
    expect(h.onMarkAllAsRead).toHaveBeenCalled();
  });

  it("long text is cut short with Show more", () => {
    renderPopup({ notifications: [item({ content: "x ".repeat(200), isRead: true })], unreadCount: 0 });
    const more = screen.getByRole("button", { name: "Show more" });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(more);
    expect(screen.getByRole("button", { name: "Show less" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.queryByRole("button", { name: "Mark all as read" })).toBeNull();
  });

  it("a site link opens, marks it read once and closes the panel; other links are not shown", () => {
    const h = renderPopup({ notifications: [item({ link: "/dashboard" }), item({ id: "n2", subject: "Bad", link: "https://evil.example" })] });
    const open = screen.getAllByRole("link", { name: /Open/ });
    expect(open).toHaveLength(1);
    expect(open[0].getAttribute("href")).toBe("/dashboard");
    fireEvent.click(open[0]);
    expect(h.onMarkAsRead).toHaveBeenCalledTimes(1);
    expect(h.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("load more, loading and error states", () => {
    const h = renderPopup({ hasMore: true });
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(h.onLoadMore).toHaveBeenCalled();
    cleanup();
    renderPopup({ status: "loading", notifications: [] });
    expect(screen.getByText("Loading notifications…")).toBeTruthy();
    cleanup();
    const e = renderPopup({ status: "error", notifications: [] });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(e.onRetry).toHaveBeenCalled();
  });

  it("no notifications", () => {
    renderPopup({ notifications: [], unreadCount: 0 });
    expect(screen.getByText("No notifications yet")).toBeTruthy();
  });
});
