import { queryClient } from "@/lib/queryClient";
import { DASHBOARD_QUERY_KEY } from "@/features/dashboard/useDashboardQuery";
import { ANALYTICS_QUERY_KEY } from "@/features/analytics/useAnalyticsQuery";
import { STREAK_QUERY_KEY } from "@/features/streak/useStreakQuery";
import { PAPER_ATTEMPTS_QUERY_KEY } from "@/features/tests/usePaperAttemptsQuery";
import { BOOKMARKS_QUERY_KEY } from "@/features/bookmarks/useBookmarksQuery";
import type { StreakData } from "@/features/streak/api";
import { noteTestSubmitted } from "@/lib/scoringRefetch";

// These only mark caches stale (refetchType "none"), so nothing is refetched
// right now; each screen refetches the next time it mounts. That keeps a
// practice session from triggering a big chapter/dashboard refetch on every
// answer, while making sure the student never comes back to old counts.

/** After a chapter-practice answer is saved. */
export function markStaleAfterPracticeAnswer() {
  void queryClient.invalidateQueries({ queryKey: ["chapter"], refetchType: "none" });
  void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY, refetchType: "none" });
  // Analytics' weak chapters count practice answers too.
  void queryClient.invalidateQueries({ queryKey: ANALYTICS_QUERY_KEY, refetchType: "none" });

  // The streak only changes on the first answer of the day, so refetch it now
  // (if the header is showing it) only then; that also lets the header's
  // "streak started" popup fire. Otherwise just mark it stale.
  const streak = queryClient.getQueryData<StreakData>(STREAK_QUERY_KEY);
  void queryClient.invalidateQueries({
    queryKey: STREAK_QUERY_KEY,
    refetchType: !streak || (streak.questionsToday || 0) === 0 ? "active" : "none",
  });
}

/** After a bookmark is added/removed from a practice screen (outside the bookmark mutations). */
export function markStaleAfterBookmarkChange() {
  void queryClient.invalidateQueries({ queryKey: BOOKMARKS_QUERY_KEY, refetchType: "none" });
  void queryClient.invalidateQueries({ queryKey: ["chapter"], refetchType: "none" });
}

/**
 * After a full test is submitted. The scores are computed by a worker a few
 * seconds later, so the dashboard and analytics also keep refetching for a
 * minute (see scoringRefetch.ts) instead of caching pre-scoring numbers.
 */
export function markStaleAfterTestSubmit() {
  noteTestSubmitted();
  void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY, refetchType: "none" });
  void queryClient.invalidateQueries({ queryKey: ANALYTICS_QUERY_KEY, refetchType: "none" });
  void queryClient.invalidateQueries({ queryKey: PAPER_ATTEMPTS_QUERY_KEY, refetchType: "none" });
  void queryClient.invalidateQueries({ queryKey: STREAK_QUERY_KEY, refetchType: "none" });
}
