import { clear as clearIdb } from "idb-keyval";
import { queryClient } from "@/lib/queryClient";

const LS_PREFIXES = ["test_progress_", "announcement-"];
// "dashboard_cache" is no longer written (dashboard data moved to TanStack
// Query), but it's kept here to clean up any stale copy left over in a
// browser from before this migration.
const LS_KEYS = ["dashboard_cache", "user-store", "dailyGoals", "jeearchive_read_notifications", "auth"];
const SS_PREFIXES = ["cw-filters-", "cw_active_"];

export async function clearUserData() {
  if (typeof window === "undefined") return;

  const [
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

  // Dashboard, analytics and bookmarks data now live in TanStack Query's
  // cache, cleared below via queryClient.clear() instead of a store reset.
  useChapterPracticeStore.getState().reset();
  useNotificationStore.getState().reset();
  useStreakStore.getState().reset();
  useAnnouncementStore.getState().reset();
  useHelpSupportStore.getState().reset();
  useSingleTestStore.getState().clearData();
  useSolutionStore.getState().clearData();
  useTestEngineStore.getState().reset();
  useUserStore.getState().clearUser();

  queryClient.clear();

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
