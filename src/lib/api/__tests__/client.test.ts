import { beforeEach, describe, expect, it, vi } from "vitest";

const setRateLimited = vi.fn();
const logout = vi.fn();
const expireSession = vi.fn();
const setAccessToken = vi.fn();
let accessToken = "initial-token";

vi.mock("@/store/authStore", () => ({
  useAuthStore: {
    getState: () => ({
      accessToken,
      setAccessToken: (t: string) => {
        setAccessToken(t);
        accessToken = t;
      },
      logout,
      expireSession,
    }),
  },
}));

vi.mock("@/store/useRateLimitStore", () => ({
  useRateLimitStore: { getState: () => ({ setRateLimited }) },
}));

import { api, request, ApiError } from "../client";

beforeEach(() => {
  vi.restoreAllMocks();
  setRateLimited.mockClear();
  logout.mockClear();
  expireSession.mockClear();
  setAccessToken.mockClear();
  accessToken = "initial-token";
});

describe("401 refresh-and-retry", () => {
  it("refreshes once and retries the original request on 401", async () => {
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes("refershToken")) {
        return Promise.resolve(
          new Response(JSON.stringify({ data: { accessToken: "new-token" } }), { status: 200 })
        );
      }
      if (accessToken === "new-token") {
        return Promise.resolve(new Response(JSON.stringify({ success: true, data: "ok" }), { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify({ message: "unauthorized" }), { status: 401 }));
    });

    const result = await api.get<{ success: boolean; data: string }>("/user/get");

    expect(result).toEqual({ success: true, data: "ok" });
    expect(setAccessToken).toHaveBeenCalledWith("new-token");
    expect(logout).not.toHaveBeenCalled();
    expect(expireSession).not.toHaveBeenCalled();
  });

  it("refreshes with POST and the X-Requested-With header", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) =>
      String(url).includes("refershToken")
        ? Promise.resolve(new Response(JSON.stringify({ data: { accessToken: "new-token" } }), { status: 200 }))
        : Promise.resolve(new Response(JSON.stringify({ message: "unauthorized" }), { status: accessToken === "new-token" ? 200 : 401 }))
    );
    global.fetch = fetchMock;

    await api.get("/user/get");

    const [, init] = fetchMock.mock.calls.find(([u]) => String(u).includes("refershToken"))!;
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("X-Requested-With")).toBe("fetch");
    expect(init.credentials).toBe("include");
  });

  it("ends the session, without wiping data, when the refresh says it is gone (401)", async () => {
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes("refershToken")) {
        return Promise.resolve(new Response(JSON.stringify({ message: "expired" }), { status: 401 }));
      }
      return Promise.resolve(new Response(JSON.stringify({ message: "unauthorized" }), { status: 401 }));
    });

    await expect(api.get("/user/get")).rejects.toThrow(ApiError);
    expect(expireSession).toHaveBeenCalled();
    expect(logout).not.toHaveBeenCalled();
  });

  it.each([
    ["a 503", () => Promise.resolve(new Response(JSON.stringify({ message: "busy" }), { status: 503 }))],
    ["a network error", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("keeps the session when the refresh fails with %s", async (_label, refreshResponse) => {
    global.fetch = vi.fn().mockImplementation((url: string) =>
      String(url).includes("refershToken")
        ? refreshResponse()
        : Promise.resolve(new Response(JSON.stringify({ message: "unauthorized" }), { status: 401 }))
    );

    await expect(api.post("/testStatus/update", { a: 1 })).rejects.toMatchObject({ status: 401 });
    expect(expireSession).not.toHaveBeenCalled();
    expect(logout).not.toHaveBeenCalled();
  });
});

describe("429 handling", () => {
  it("sets the rate-limit store and throws", async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "slow down" }), { status: 429 }));

    await expect(api.get("/analytics/dashboard")).rejects.toThrow(ApiError);
    expect(setRateLimited).toHaveBeenCalledWith(true);
  });
});

describe("GET retries", () => {
  it("retries on a 503 and eventually succeeds", async () => {
    let calls = 0;
    global.fetch = vi.fn().mockImplementation(() => {
      calls++;
      if (calls < 3) return Promise.resolve(new Response(JSON.stringify({ message: "down" }), { status: 503 }));
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });

    const result = await api.get<{ success: boolean }>("/analytics/dashboard");
    expect(result).toEqual({ success: true });
    expect(calls).toBe(3);
  });

  it("retries on a network error (TypeError)", async () => {
    let calls = 0;
    global.fetch = vi.fn().mockImplementation(() => {
      calls++;
      if (calls < 2) return Promise.reject(new TypeError("network error"));
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });

    const result = await api.get<{ success: boolean }>("/analytics/dashboard");
    expect(result).toEqual({ success: true });
    expect(calls).toBe(2);
  });
});

describe("POST never retries", () => {
  it("does not retry a 503 for a POST", async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "down" }), { status: 503 }));

    await expect(api.post("/bookMarked/add", { id: 1 })).rejects.toThrow(ApiError);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});

describe("GET dedupe", () => {
  it("dedupes concurrent identical GETs", async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));

    await Promise.all([api.get("/user/get"), api.get("/user/get")]);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("never dedupes non-GET requests", async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));

    await Promise.all([api.post("/bookMarked/add", { id: 1 }), api.post("/bookMarked/add", { id: 2 })]);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
});

describe("request() auth opt-out", () => {
  it("omits the Authorization header when auth: false", async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));

    await request("/public/endpoint", { auth: false });

    const [, config] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0];
    const headers = new Headers(config.headers);
    expect(headers.has("Authorization")).toBe(false);
  });
});
