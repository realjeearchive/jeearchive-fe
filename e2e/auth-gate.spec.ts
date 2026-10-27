import { test, expect } from "@playwright/test";

// This scenario needs no backend (real or mocked) - it only exercises the
// edge middleware's redirect for a logged-out visit to a protected route.
// The rest of DX-001's E2E scenarios (login, test attempt, chapter
// practice, logout) are intentionally not written yet: they need either a
// staging API + test account, or mocked API fixtures, and that choice is
// still pending (see FRONTEND_AUDIT.md Section 10).
test("a logged-out visit to a protected route redirects to /login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login(\?|$)/);
});
