// src/store/authStore.ts

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { refreshTokenRequest } from "@/features/auth/api";
import { jwtDecode } from "jwt-decode";
import type { AccessTokenPayload } from "@/features/auth/types";
import { useUserStore } from "@/store/userStore";

interface AuthState {
  accessToken: string | null;
  isLoading: boolean;
  initialized: boolean;
  hasLoggedOut: boolean;
  setAccessToken: (token: string | null) => void;
  initFromRefresh: () => Promise<void>;
  logout: () => void;
}

// Only wrap with the Redux devtools in development - keeping the access
// token out of persisted storage means we also shouldn't expose it to
// devtools in production builds.
const withDevtools: typeof devtools =
  process.env.NODE_ENV === "development" ? devtools : ((f) => f) as typeof devtools;

// Not a security boundary - the API still enforces auth. This lets edge
// middleware (which can't see the cross-origin API's refresh cookie) know
// whether to redirect logged-out visitors before any JS runs.
const setSessionHint = (on: boolean) => {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = on
    ? `ja_session=1; Path=/; Max-Age=2592000; SameSite=Lax${secure}`
    : `ja_session=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
};

export const useAuthStore = create<AuthState>()(
  withDevtools((set, get) => ({
    accessToken: null,
    isLoading: false,
    initialized: false,
    hasLoggedOut: false,

    setAccessToken: (token) => {
      set({ accessToken: token });

      if (!token) return;

      // A fresh login ends the "deliberately logged out" state.
      if (get().hasLoggedOut) set({ hasLoggedOut: false });

      setSessionHint(true);

      try {
        const payload = jwtDecode<AccessTokenPayload>(token);

        const prevId = useUserStore.getState().profile?.id;
        if (prevId && prevId !== payload.id) {
          void import("@/lib/clearUserData").then((m) => m.clearUserData());
        }

        useUserStore.getState().setProfile({
          id: payload.id,
          name: payload.name,
          email: payload.email,
        });
      } catch {
        console.warn("Invalid token decode");
      }
    },

    initFromRefresh: async () => {
      const { initialized, hasLoggedOut } = get();

      // This will now work correctly because 'initialized' resets to false on page load
      if (initialized || hasLoggedOut) return;

      set({ isLoading: true });

      try {
        const data = await refreshTokenRequest();
        if (data?.accessToken) {
          get().setAccessToken(data.accessToken);
        }
      } catch {
        // If refresh fails, clear token but mark as initialized so we don't loop
        set({ accessToken: null });
        setSessionHint(false);
      } finally {
        set({ initialized: true, isLoading: false });
      }
    },

    logout: () => {
      useUserStore.getState().setProfile(null);
      set({
        accessToken: null,
        initialized: true,
        hasLoggedOut: true,
      });
      setSessionHint(false);
      void import("@/lib/clearUserData").then((m) => m.clearUserData());
    },
  }))
);