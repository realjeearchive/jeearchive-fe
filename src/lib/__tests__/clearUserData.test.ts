import { beforeEach, describe, expect, it } from "vitest";
import { clearUserData } from "../clearUserData";
import { useDashboardStore } from "@/store/useDashboardStore";
import { useBookmarkStore } from "@/store/useBookmarkStore";
import { useUserStore } from "@/store/userStore";
import { useTestEngineStore } from "@/features/tests/testEngineStore";

describe("clearUserData", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("resets feature stores and the logged-in user", async () => {
    useDashboardStore.getState().setDashboardData({
      studentId: "s1",
      generatedAt: "now",
      totalUniqueMockTests: 3,
    } as never);
    useBookmarkStore.setState({ bookmarks: [{ id: "q1" } as never] });
    useUserStore.getState().setProfile({ id: "u1", name: "Test" });

    await clearUserData();

    expect(useDashboardStore.getState().rawReport).toBeNull();
    expect(useBookmarkStore.getState().bookmarks).toEqual([]);
    expect(useUserStore.getState().profile).toBeNull();
  });

  it("clears user-scoped localStorage/sessionStorage keys but keeps device preferences", async () => {
    localStorage.setItem("test_progress_abc", "1");
    localStorage.setItem("dashboard_cache", "1");
    localStorage.setItem("test-player-theme", "dark");
    sessionStorage.setItem("cw-filters-physics", "1");
    sessionStorage.setItem("unrelated-key", "keep-me");

    await clearUserData();

    expect(localStorage.getItem("test_progress_abc")).toBeNull();
    expect(localStorage.getItem("dashboard_cache")).toBeNull();
    expect(localStorage.getItem("test-player-theme")).toBe("dark");
    expect(sessionStorage.getItem("cw-filters-physics")).toBeNull();
    expect(sessionStorage.getItem("unrelated-key")).toBe("keep-me");
  });

  it("resets the test engine store and stops its timer", async () => {
    useTestEngineStore.getState().startTimer();
    await clearUserData();
    expect(useTestEngineStore.getState().isInitialized).toBe(false);
    expect(useTestEngineStore.getState().timerId).toBeNull();
  });
});
