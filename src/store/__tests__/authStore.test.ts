import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";

const refreshTokenRequest = vi.fn();
vi.mock("@/features/auth/api", () => ({ refreshTokenRequest: () => refreshTokenRequest() }));

const clearUserData = vi.fn();
vi.mock("@/lib/clearUserData", () => ({ clearUserData: () => clearUserData() }));

import { useAuthStore } from "../authStore";

// A token whose payload decodes (jwtDecode only base64-decodes it).
const token = `x.${btoa(JSON.stringify({ id: "u1", name: "N", email: "e@example.invalid" }))}.y`;
const hint = () => document.cookie.includes("ja_session=1");

beforeEach(() => {
  vi.useFakeTimers();
  refreshTokenRequest.mockReset();
  clearUserData.mockReset();
  useAuthStore.setState({ accessToken: null, initialized: false, hasLoggedOut: false, isLoading: false });
  document.cookie = "ja_session=1; Path=/";
});

afterEach(() => {
  vi.useRealTimers();
});

describe("initFromRefresh", () => {
  it("retries a temporary failure and then restores the session", async () => {
    refreshTokenRequest
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockRejectedValueOnce(new ApiError("busy", 503))
      .mockResolvedValueOnce({ accessToken: token });

    const done = useAuthStore.getState().initFromRefresh();
    await vi.runAllTimersAsync();
    await done;

    expect(refreshTokenRequest).toHaveBeenCalledTimes(3);
    expect(useAuthStore.getState().accessToken).toBe(token);
    expect(useAuthStore.getState().initialized).toBe(true);
  });

  it("does not retry when the session is gone (401) and clears the hint", async () => {
    refreshTokenRequest.mockRejectedValue(new ApiError("expired", 401));

    await useAuthStore.getState().initFromRefresh();

    expect(refreshTokenRequest).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(hint()).toBe(false);
  });

  it("keeps the session hint after giving up on a temporary failure", async () => {
    refreshTokenRequest.mockRejectedValue(new ApiError("busy", 503));

    const done = useAuthStore.getState().initFromRefresh();
    await vi.runAllTimersAsync();
    await done;

    expect(refreshTokenRequest).toHaveBeenCalledTimes(4);
    expect(useAuthStore.getState().initialized).toBe(true);
    expect(hint()).toBe(true);
  });
});

describe("expireSession vs logout", () => {
  it("expireSession ends the session but keeps this browser's data", async () => {
    useAuthStore.setState({ accessToken: token, initialized: true });
    useAuthStore.getState().expireSession();
    await vi.runAllTimersAsync();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().hasLoggedOut).toBe(false);
    expect(hint()).toBe(false);
    expect(clearUserData).not.toHaveBeenCalled();
  });

  it("logout clears all user data", async () => {
    useAuthStore.setState({ accessToken: token, initialized: true });
    useAuthStore.getState().logout();
    await vi.waitFor(() => expect(clearUserData).toHaveBeenCalled());

    expect(useAuthStore.getState().hasLoggedOut).toBe(true);
  });
});
