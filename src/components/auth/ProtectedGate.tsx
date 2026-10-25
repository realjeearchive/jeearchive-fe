"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { BrandSplashScreen } from "@/components/ui/BrandSplashScreen/BrandSplashScreen";
import { evictOld } from "@/lib/cache";

const SEVEN_DAYS_MS = 7 * 864e5;

function evictStaleLocalProgress() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith("test_progress_")) continue;
      try {
        const { timestamp } = JSON.parse(localStorage.getItem(key) || "{}");
        if (!timestamp || Date.now() - timestamp > SEVEN_DAYS_MS) localStorage.removeItem(key);
      } catch {
        localStorage.removeItem(key);
      }
    }
  } catch {}
}

export function ProtectedGate({ children, allowIncompleteOnboarding = false }: { children: React.ReactNode; allowIncompleteOnboarding?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const accessToken = useAuthStore((s) => s.accessToken);
  const initialized = useAuthStore((s) => s.initialized);
  const initFromRefresh = useAuthStore((s) => s.initFromRefresh);
  const stageNumber = useUserStore((s) => s.stageNumber);
  const syncStageNumber = useUserStore((s) => s.syncStageNumber);
  const profile = useUserStore((s) => s.profile);
  const fetchProfile = useUserStore((s) => s.fetchProfile);
  const stageRequested = useRef(false);
  const evictedOnce = useRef(false);

  useEffect(() => {
    // One-time cleanup: older builds persisted the access token under this
    // key. Remove it so it's never read as a stale credential.
    try { localStorage.removeItem("auth"); } catch {}
    void initFromRefresh();
  }, [initFromRefresh]);

  useEffect(() => {
    if (!initialized) return;
    const here = pathname + (typeof window !== "undefined" ? window.location.search : "");
    if (!accessToken) { router.replace(`/login?redirectTo=${encodeURIComponent(here)}`); return; }
    if (stageNumber === null) { if (!stageRequested.current) { stageRequested.current = true; void syncStageNumber(); } return; }
    if (stageNumber < 4 && !allowIncompleteOnboarding) { router.replace(`/onboarding?redirectTo=${encodeURIComponent(here)}`); return; }
    if (stageNumber >= 4 && !profile) void fetchProfile();
  }, [initialized, accessToken, stageNumber, pathname, router, syncStageNumber, profile, fetchProfile, allowIncompleteOnboarding]);

  const ready = initialized && !!accessToken && stageNumber !== null && (allowIncompleteOnboarding || stageNumber >= 4);

  useEffect(() => {
    if (!ready || evictedOnce.current) return;
    evictedOnce.current = true;
    void evictOld(["test_session_", "chapter_info_"]);
    evictStaleLocalProgress();
  }, [ready]);

  return ready ? <>{children}</> : <BrandSplashScreen />;
}
