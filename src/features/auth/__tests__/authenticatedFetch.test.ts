import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/store/authStore", () => ({
  useAuthStore: { getState: () => ({ accessToken: "t", logout: vi.fn() }) },
}));

import { authenticatedFetch } from "../api";

beforeEach(() => {
  vi.restoreAllMocks();
  global.fetch = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ success: true, data: { a: 1 } }), { status: 200 })
  );
});

describe("authenticatedFetch", () => {
  it("never dedupes non-GET requests", async () => {
    await Promise.all([
      authenticatedFetch("/bookMarked/add", { method: "POST", body: JSON.stringify({ id: 1 }) }),
      authenticatedFetch("/bookMarked/add", { method: "POST", body: JSON.stringify({ id: 2 }) }),
    ]);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("dedupes concurrent identical GETs, giving every caller a readable body", async () => {
    const [resA, resB] = await Promise.all([
      authenticatedFetch("/user/get"),
      authenticatedFetch("/user/get"),
    ]);

    expect(global.fetch).toHaveBeenCalledTimes(1);

    const [dataA, dataB] = await Promise.all([resA.json(), resB.json()]);
    expect(dataA).toEqual({ success: true, data: { a: 1 } });
    expect(dataB).toEqual({ success: true, data: { a: 1 } });
  });

  it("issues a fresh request for a GET made after the previous one settled", async () => {
    await authenticatedFetch("/user/get");
    await authenticatedFetch("/user/get");
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});
