import { describe, expect, it } from "vitest";
import { NOTIFICATION_PAGE_SIZE, type RawNotificationItem } from "../api";
import { flattenPages, nextCursor, unreadAmong, withRead, type NotificationPages } from "../cache";

const n = (id: string, isRead = false, created_at = "2026-12-26T10:00:00.000Z"): RawNotificationItem => ({
  id, subject: id, content: "", studentId: "s", created_at, sendingMedium: [], from: "Developer", to: "User", type: "Update", isRead,
});
const pages = (...p: RawNotificationItem[][]): NotificationPages => ({ pages: p, pageParams: p.map(() => undefined) });

describe("notification cache helpers", () => {
  it("nextCursor: after a full page, from its last item; none after a short page", () => {
    const full = Array.from({ length: NOTIFICATION_PAGE_SIZE }, (_, i) => n(`n${i}`, false, `2026-12-26T10:00:${String(59 - i).padStart(2, "0")}.000Z`));
    expect(nextCursor(full)).toEqual({ before: full.at(-1)!.created_at, beforeId: full.at(-1)!.id });
    expect(nextCursor(full.slice(0, 3))).toBeUndefined();
  });

  it("flattenPages keeps order and drops a repeat across pages", () => {
    expect(flattenPages(pages([n("a"), n("b")], [n("b"), n("c")])).map((x) => x.id)).toEqual(["a", "b", "c"]);
    expect(flattenPages(undefined)).toEqual([]);
  });

  it("withRead marks the given ids (or all) and leaves the rest", () => {
    const d = pages([n("a"), n("b")], [n("c")]);
    const one = withRead(d, ["b"])!;
    expect(flattenPages(one).map((x) => x.isRead)).toEqual([false, true, false]);
    expect(flattenPages(d).every((x) => !x.isRead)).toBe(true); // not mutated
    expect(flattenPages(withRead(d, "all")).every((x) => x.isRead)).toBe(true);
    expect(withRead(one, ["b"])).toBe(one); // nothing changed: same object
  });

  it("unreadAmong counts loaded unread ones only", () => {
    const d = pages([n("a"), n("b", true)]);
    expect(unreadAmong(d, ["a", "b", "zzz"])).toBe(1);
  });
});
