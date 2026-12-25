import { describe, it, expect, beforeEach } from "vitest";
import { useNotificationStore } from "@/store/useNotificationStore";

describe("useNotificationStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useNotificationStore.getState().reset();
  });

  it("marks a notification read and persists it for this browser", () => {
    useNotificationStore.getState().markAsRead("n1");
    expect(useNotificationStore.getState().readIds.has("n1")).toBe(true);
    expect(JSON.parse(localStorage.getItem("jeearchive_read_notifications") || "[]")).toEqual(["n1"]);
  });

  it("keeps the same Set when a notification is already read (no extra re-render)", () => {
    useNotificationStore.getState().markAsRead("n1");
    const before = useNotificationStore.getState().readIds;
    useNotificationStore.getState().markAsRead("n1");
    expect(useNotificationStore.getState().readIds).toBe(before);
  });

  it("reset clears read state", () => {
    useNotificationStore.getState().markAsRead("n1");
    useNotificationStore.getState().reset();
    expect(useNotificationStore.getState().readIds.size).toBe(0);
  });
});
