import { clear as clearIdb } from "idb-keyval";

const LS_PREFIXES = ["test_progress_", "announcement-"];
const LS_KEYS = ["dashboard_cache", "user-store", "dailyGoals", "jeearchive_read_notifications", "auth"];
const SS_PREFIXES = ["cw-filters-", "cw_active_", "navState"];

export async function clearUserData() {
  if (typeof window === "undefined") return;

  const [
    { useDashboardStore },
    { useAnalyticsStore },
    { useBookmarkStore },
    { useChapterPracticeStore },
    { useNotificationStore },
    { useStreakStore },
    { useAnnouncementStore },
    { useHelpSupportStore },
    { useSingleTestStore },
    { useSolutionStore },
    { useTestEngineStore },
    { useUserStore },
  ] = await Promise.all([
    import("@/store/useDashboardStore"),
    import("@/store/useAnalyticsStore"),
    import("@/store/useBookmarkStore"),
    import("@/store/useChapterPracticeStore"),
    import("@/store/useNotificationStore"),
    import("@/store/useStreakStore"),
    import("@/store/useAnnouncementStore"),
    import("@/store/useHelpSupportStore"),
    import("@/store/useSingleTestStore"),
    import("@/store/useSolutionStore"),
    import("@/features/tests/testEngineStore"),
    import("@/store/userStore"),
  ]);

  useDashboardStore.getState().reset();
  useAnalyticsStore.getState().reset();
  useBookmarkStore.getState().reset();
  useChapterPracticeStore.getState().reset();
  useNotificationStore.getState().reset();
  useStreakStore.getState().reset();
  useAnnouncementStore.getState().reset();
  useHelpSupportStore.getState().reset();
  useSingleTestStore.getState().clearData();
  useSolutionStore.getState().clearData();
  useTestEngineStore.getState().reset();
  useUserStore.getState().clearUser();

  // Keep device preferences (e.g. "test-player-theme"); only clear user data.
  for (const key of Object.keys(localStorage)) {
    if (LS_KEYS.includes(key) || LS_PREFIXES.some((p) => key.startsWith(p))) localStorage.removeItem(key);
  }
  for (const key of Object.keys(sessionStorage)) {
    if (SS_PREFIXES.some((p) => key.startsWith(p))) sessionStorage.removeItem(key);
  }

  try {
    await clearIdb();
  } catch {
    /* ignore */
  }
}
