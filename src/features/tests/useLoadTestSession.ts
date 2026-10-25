"use client";

import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useTestEngineStore } from "@/features/tests/testEngineStore";
import { fetchTestSession } from "@/features/tests/api";
import { cacheGet, cacheSet } from "@/lib/cache";
import type { HierarchicalSessionData, SessionDataResponse } from "@/features/tests/types";

/**
 * Type guard to check wrapped API response
 */
function isWrappedSessionResponse(
  response: unknown
): response is { data: HierarchicalSessionData } {
  return (
    typeof response === "object" &&
    response !== null &&
    "data" in response &&
    typeof (response as { data: unknown }).data === "object" &&
    (response as { data: unknown }).data !== null &&
    "session" in (response as { data: HierarchicalSessionData }).data
  );
}

/**
 * Type guard to check direct session payload
 */
function isDirectSessionResponse(
  response: unknown
): response is HierarchicalSessionData {
  return (
    typeof response === "object" &&
    response !== null &&
    "session" in (response as HierarchicalSessionData)
  );
}

export function useLoadTestSession(sessionId: string | null) {
  const initAuth = useAuthStore((s) => s.initFromRefresh);
  const authInitialized = useAuthStore((s) => s.initialized);

  const initFromBackendSession = useTestEngineStore((s) => s.initFromBackendSession);
  const storeTestId = useTestEngineStore((s) => s.testId);
  const storeIsInitialized = useTestEngineStore((s) => s.isInitialized);

  const alreadyLoaded = !!sessionId && storeTestId === sessionId && storeIsInitialized;

  const [loading, setLoading] = useState(!alreadyLoaded);
  const [error, setError] = useState<string | null>(null);

  const hasFetched = useRef(false);

  useEffect(() => {
    if (alreadyLoaded) return;

    async function loadSession() {
      if (!sessionId) {
        setError("Session not found. Go back and start the test again.");
        setLoading(false);
        return;
      }

      if (!authInitialized) {
        await initAuth();
      }

      if (hasFetched.current) return;
      hasFetched.current = true;

      const cacheKey = `test_session_${sessionId}`;
      let hasCachedData = false;

      // 1. Try to load from IndexedDB first
      try {
        const cachedData = await cacheGet<HierarchicalSessionData>(cacheKey);
        if (cachedData) {
          hasCachedData = true;
          initFromBackendSession(cachedData as HierarchicalSessionData);
          setLoading(false);
          console.info(`[useLoadTestSession] Loaded session from IDB: ${sessionId}`);
        }
      } catch (e) {
        console.error("[useLoadTestSession] IDB get error", e);
      }

      if (!hasCachedData) {
        setLoading(true);
      }

      // 2. Fetch from API in background (or foreground if no cache)
      try {
        console.info(`[useLoadTestSession] Fetching session from API: ${sessionId}`);
        const response: SessionDataResponse | HierarchicalSessionData = await fetchTestSession(sessionId);

        let sessionData: HierarchicalSessionData | null = null;
        if (isWrappedSessionResponse(response)) sessionData = response.data;
        else if (isDirectSessionResponse(response)) sessionData = response;

        if (!sessionData) throw new Error("Invalid session payload");

        // Merge API session data into store (it will intelligently merge with local progress inside the store)
        initFromBackendSession(sessionData);
        setLoading(false);

        // Save fresh payload to IDB
        try {
          await cacheSet(cacheKey, sessionData);
        } catch (e) {
          console.error("[useLoadTestSession] IDB set error", e);
        }
      } catch (err) {
        console.error("[useLoadTestSession] Session load failed:", err);
        if (!hasCachedData) {
          setError("Couldn't load questions. Check your connection and refresh.");
          setLoading(false);
        }
      }
    }

    loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, authInitialized, initAuth, initFromBackendSession]);

  return { loading: alreadyLoaded ? false : loading, error };
}
