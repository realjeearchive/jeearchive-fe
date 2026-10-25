"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { safeRedirect } from "@/lib/safeRedirect";

function Inner() {
  const router = useRouter();
  const params = useSearchParams();
  const accessToken = useAuthStore((s) => s.accessToken);
  const initialized = useAuthStore((s) => s.initialized);
  const initFromRefresh = useAuthStore((s) => s.initFromRefresh);
  const stageNumber = useUserStore((s) => s.stageNumber);
  const syncStageNumber = useUserStore((s) => s.syncStageNumber);

  useEffect(() => {
    try { localStorage.removeItem("auth"); } catch {}
    void initFromRefresh();
  }, [initFromRefresh]);

  useEffect(() => {
    if (!initialized || !accessToken) return;
    if (stageNumber === null) { void syncStageNumber(); return; }
    router.replace(stageNumber >= 4 ? safeRedirect(params.get("redirectTo")) : "/onboarding");
  }, [initialized, accessToken, stageNumber, params, router, syncStageNumber]);

  return null;
}

export function RedirectIfAuthed() {
  return (
    <Suspense fallback={null}>
      <Inner />
    </Suspense>
  );
}
