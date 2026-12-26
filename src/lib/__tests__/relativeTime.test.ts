import { describe, expect, it } from "vitest";
import { formatRelativeTime } from "../relativeTime";

// 26 Dec 2026, 15:00 local time.
const now = new Date(2026, 11, 26, 15, 0, 0).getTime();
const at = (...a: [number, number, number, number?, number?]) => new Date(a[0], a[1], a[2], a[3] ?? 0, a[4] ?? 0).toISOString();

describe("formatRelativeTime", () => {
  it("minutes and hours today", () => {
    expect(formatRelativeTime(new Date(now - 20_000).toISOString(), now)).toBe("just now");
    expect(formatRelativeTime(new Date(now - 5 * 60_000).toISOString(), now)).toBe("5 min ago");
    expect(formatRelativeTime(new Date(now - 3 * 3600_000).toISOString(), now)).toBe("3 h ago");
  });
  it("yesterday and days this week", () => {
    expect(formatRelativeTime(at(2026, 11, 25, 9), now)).toBe("yesterday");
    expect(formatRelativeTime(at(2026, 11, 22, 9), now)).toBe("4 days ago");
  });
  it("older: the date, with the year if it's another year", () => {
    expect(formatRelativeTime(at(2026, 11, 12, 9), now)).toBe("12 Dec");
    expect(formatRelativeTime(at(2025, 10, 3, 9), now)).toBe("3 Nov 2025");
  });
  it("bad input gives nothing", () => {
    expect(formatRelativeTime("not a date", now)).toBe("");
  });
});
