// src/lib/api/client.ts
//
// One typed client for every network call: consistent auth header, a single
// refresh-and-retry-once on 401/403, 429 handling, GET deduping/retries, and
// one JSON/error-shape contract. Callers read `res.data` - the response is
// never spread/merged onto the wrapper the way the old per-feature
// `handleJson` helpers did.
import { useAuthStore } from "@/store/authStore";
import { useRateLimitStore } from "@/store/useRateLimitStore";
import { decryptData } from "@/lib/decrypt";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

export class ApiError extends Error {
  status: number;
  // The raw parsed error body, for callers that need to branch on a
  // specific backend error shape (e.g. a particular `errors` entry).
  data?: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = "ApiError";
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The backend still encrypts some responses (Step 3.12 is blocked on the
// backend owner dropping that). Transparently decrypt before anything else
// looks at the body, so every caller keeps working either way.
async function processEncryptedResponse(response: Response): Promise<Response> {
  if (!response.ok) return response;

  const clonedRes = response.clone();
  const rawText = await clonedRes.text().catch(() => "");
  if (!rawText) return response;

  let modifiedBody = rawText;
  let wasEncrypted = false;

  if (rawText.includes(":") && !rawText.trim().startsWith("{") && !rawText.trim().startsWith("[")) {
    const decrypted = decryptData<unknown>(rawText);
    if (decrypted !== null) {
      modifiedBody = JSON.stringify(decrypted);
      wasEncrypted = true;
    }
  } else if (rawText.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(rawText);
      if (parsed && typeof parsed === "object" && typeof parsed.data === "string" && parsed.data.includes(":")) {
        const decryptedInner = decryptData<unknown>(parsed.data);
        if (decryptedInner !== null) {
          parsed.data = decryptedInner;
          modifiedBody = JSON.stringify(parsed);
          wasEncrypted = true;
        }
      }
    } catch {
      // Not encrypted JSON; pass the original response through untouched.
    }
  }

  if (!wasEncrypted) return response;

  return new Response(modifiedBody, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

/**
 * True only when the server says the refresh cookie is no longer valid
 * (401) or not allowed (403). Network errors and 5xx are temporary: the
 * session may still be fine, so callers must not log out on them.
 */
export function isSessionGone(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 401 || err.status === 403);
}

let refreshPromise: Promise<string> | null = null;

export async function getRefreshToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      // POST + X-Requested-With: the backend's CSRF-safe form of refresh
      // (it refuses POSTs without the header; the old GET is being retired).
      const res = await fetch(`${API_BASE_URL}/auth/refershToken`, {
        method: "POST",
        headers: { Accept: "application/json", "X-Requested-With": "fetch" },
        credentials: "include",
      });

      // Keep the status: 401/403 means the session is gone, anything else
      // (503, 5xx, 400) is temporary and must not log the student out.
      if (!res.ok) throw new ApiError("Refresh failed", res.status);

      const decryptedRes = await processEncryptedResponse(res);
      const data = await decryptedRes.json();
      const newToken = data.data?.accessToken || data.accessToken;

      if (!newToken) throw new Error("No token returned");

      useAuthStore.getState().setAccessToken(newToken);
      return newToken;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

type RequestOptions = RequestInit & { auth?: boolean; retry?: number };

// Only GETs are deduped: they're idempotent and safe to share between
// concurrent callers. POST/PUT/DELETE always hit the network.
const inFlightGets = new Map<string, Promise<unknown>>();

async function doRequest<T>(path: string, init: RequestOptions): Promise<T> {
  const { auth = true, retry = 0, headers: initHeaders, ...rest } = init;
  const method = (rest.method ?? "GET").toUpperCase();
  const isRefreshEndpoint = path.includes("refershToken");

  const headers = new Headers(initHeaders || {});
  if (rest.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = useAuthStore.getState().accessToken;
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const config: RequestInit = { ...rest, headers, credentials: "include" };

  async function attemptWithRetries(attemptsLeft: number): Promise<Response> {
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}${path}`, config);
    } catch (err) {
      if (method === "GET" && attemptsLeft > 0) {
        await sleep(300 * 2 ** (retry - attemptsLeft));
        return attemptWithRetries(attemptsLeft - 1);
      }
      throw err;
    }

    if (method === "GET" && res.status >= 500 && attemptsLeft > 0) {
      await sleep(300 * 2 ** (retry - attemptsLeft));
      return attemptWithRetries(attemptsLeft - 1);
    }

    return res;
  }

  let res = await attemptWithRetries(retry);

  if ((res.status === 401 || res.status === 403) && auth && !isRefreshEndpoint) {
    try {
      const newToken = await getRefreshToken();
      headers.set("Authorization", `Bearer ${newToken}`);
      res = await attemptWithRetries(retry);
    } catch (err) {
      // Session really gone: end it, but keep this browser's data (unsynced
      // test answers live in localStorage). A temporary refresh failure
      // (offline, 503) leaves the session alone; the next request tries
      // again. Either way the original 401/403 response falls through below.
      if (isSessionGone(err)) useAuthStore.getState().expireSession();
    }
  }

  res = await processEncryptedResponse(res);

  if (res.status === 429) {
    useRateLimitStore.getState().setRateLimited(true);
    throw new ApiError("Too many requests. Please wait.", 429);
  }

  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    let message = "Something went wrong.";
    if (data && typeof data === "object" && "message" in data) {
      message = String((data as { message: unknown }).message);
    }
    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

export async function request<T>(path: string, init: RequestOptions = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  if (method !== "GET") return doRequest<T>(path, init);

  let pending = inFlightGets.get(path) as Promise<T> | undefined;
  if (!pending) {
    pending = doRequest<T>(path, init).finally(() => inFlightGets.delete(path));
    inFlightGets.set(path, pending);
  }
  return pending;
}

export const api = {
  get: <T>(path: string, opts?: { auth?: boolean }) => request<T>(path, { method: "GET", ...opts, retry: 2 }),
  post: <T>(path: string, body?: unknown, opts?: { auth?: boolean; keepalive?: boolean }) =>
    request<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body), ...opts }),
  put: <T>(path: string, body?: unknown, opts?: { auth?: boolean }) =>
    request<T>(path, { method: "PUT", body: body === undefined ? undefined : JSON.stringify(body), ...opts }),
  delete: <T>(path: string, opts?: { auth?: boolean }) => request<T>(path, { method: "DELETE", ...opts }),
};
