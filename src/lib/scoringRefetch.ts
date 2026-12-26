// After a test is submitted, the evaluation worker needs a few seconds to
// score it. A dashboard or analytics fetch in that time still has the old
// numbers (zeros for a first test), and the query cache would then keep
// that copy for its 60-s staleTime. So for the first minute after a submit
// those screens refetch every 12 s. 12 s stays inside the API's rate limit
// for these endpoints (a burst of 3, then one request per 10 s).
//
// Kept in sessionStorage so a reload in that minute keeps refetching.

const KEY = "ja_test_submitted_at";
const WINDOW_MS = 60_000;
export const SCORING_REFETCH_MS = 12_000;

export function noteTestSubmitted(now = Date.now()) {
  try {
    sessionStorage.setItem(KEY, String(now));
  } catch {}
}

/** For a query's refetchInterval: 12 s during the minute after a submit, else off. */
export function refetchWhileScoring(now = Date.now()): number | false {
  try {
    const at = Number(sessionStorage.getItem(KEY));
    if (at && now - at >= 0 && now - at < WINDOW_MS) return SCORING_REFETCH_MS;
  } catch {}
  return false;
}
