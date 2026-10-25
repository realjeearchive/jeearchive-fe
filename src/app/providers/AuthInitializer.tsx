'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store';

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const initFromRefresh = useAuthStore((s) => s.initFromRefresh);

  useEffect(() => {
    // One-time cleanup: older builds persisted the access token under this
    // key. Remove it so it's never read as a stale credential.
    try { localStorage.removeItem("auth"); } catch {}
    void initFromRefresh();
  }, [initFromRefresh]);

  return <>{children}</>;
}
