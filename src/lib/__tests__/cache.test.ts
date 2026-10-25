import { beforeEach, describe, expect, it } from "vitest";
import { set as idbSet } from "idb-keyval";
import { cacheGet, cacheSet, evictOld } from "../cache";

describe("cacheGet/cacheSet", () => {
  it("round-trips a value", async () => {
    await cacheSet("k1", { hello: "world" });
    expect(await cacheGet("k1")).toEqual({ hello: "world" });
  });

  it("returns null once the entry is older than maxAgeMs", async () => {
    await idbSet("k2", { savedAt: Date.now() - 1000, data: "stale" });
    expect(await cacheGet("k2", 500)).toBeNull();
  });

  it("returns the value while still within maxAgeMs", async () => {
    await idbSet("k3", { savedAt: Date.now() - 100, data: "fresh" });
    expect(await cacheGet("k3", 500)).toBe("fresh");
  });

  it("returns a legacy un-wrapped value as-is", async () => {
    await idbSet("k4", "legacy-value");
    expect(await cacheGet("k4")).toBe("legacy-value");
  });

  it("returns null for a missing key", async () => {
    expect(await cacheGet("missing-key")).toBeNull();
  });
});

describe("evictOld", () => {
  beforeEach(async () => {
    await idbSet("test_session_1", { savedAt: Date.now() - 1000, data: "old" });
    await idbSet("test_session_2", { savedAt: Date.now(), data: "fresh" });
    await idbSet("chapter_info_x", { savedAt: Date.now() - 1000, data: "old" });
    await idbSet("unrelated_key", { savedAt: Date.now() - 1000, data: "untouched" });
  });

  it("deletes only expired entries under the given prefixes", async () => {
    await evictOld(["test_session_", "chapter_info_"], 500);

    expect(await cacheGet("test_session_1")).toBeNull();
    expect(await cacheGet("test_session_2")).toBe("fresh");
    expect(await cacheGet("chapter_info_x")).toBeNull();
    expect(await cacheGet("unrelated_key")).toBe("untouched");
  });
});
