// src/store/authStore.ts

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { refreshTokenRequest } from "@/features/auth/api";
import { isSessionGone } from "@/lib/api/client";
import { jwtDecode } from "jwt-decode";
import type { AccessTokenPayload } from "@/features/auth/types";
import { useUserStore } from "@/store/userStore";

interface AuthState {
  accessToken: string | null;
  isLoading: boolean;
  initialized: boolean;
  hasLoggedOut: boolean;
  /** The last session check failed because the server didn't answer (not a 401/403). */
  serverUnreachable: boolean;
  setAccessToken: (token: string | null) => void;
  initFromRefresh: () => Promise<void>;
  /** Checks the session again after a serverUnreachable failure. */
  retryRefresh: () => Promise<void>;
  /** Deliberate logout: ends the session and clears all of this user's data. */
  logout: () => void;
  /** The server ended the session (refresh got 401/403): log out, keep data. */
  expireSession: () => void;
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
    serverUnreachable: false,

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
        // A temporary failure (offline, 503 while the API restarts) is
        // retried a few times before giving up, so a blip doesn't bounce a
        // logged-in student to /login.
        const delays = [1000, 2000, 4000];
        for (let attempt = 0; ; attempt++) {
          try {
            const data = await refreshTokenRequest();
            if (data?.accessToken) get().setAccessToken(data.accessToken);
            set({ serverUnreachable: false });
            break;
          } catch (err) {
            if (isSessionGone(err) || attempt >= delays.length) throw err;
            await new Promise((r) => setTimeout(r, delays[attempt]));
          }
        }
      } catch (err) {
        // Mark as initialized so we don't loop. Only a 401/403 clears the
        // session hint; after a temporary failure a reload can still work.
        // ProtectedGate shows a retry screen for serverUnreachable instead
        // of sending a still-logged-in student to /login.
        const gone = isSessionGone(err);
        set({ accessToken: null, serverUnreachable: !gone });
        if (gone) setSessionHint(false);
      } finally {
        set({ initialized: true, isLoading: false });
      }
    },

    retryRefresh: async () => {
      if (get().accessToken) return;
      set({ initialized: false });
      await get().initFromRefresh();
    },

    logout: () => {
      useUserStore.getState().setProfile(null);
      set({
        accessToken: null,
        initialized: true,
        hasLoggedOut: true,
        serverUnreachable: false,
      });
      setSessionHint(false);
      void import("@/lib/clearUserData").then((m) => m.clearUserData());
    },

    expireSession: () => {
      // Not a deliberate logout: ProtectedGate sends the student to
      // /login?redirectTo=<this page>, and local data (e.g. unsynced test
      // answers) stays. If a different account logs in next,
      // setAccessToken() sees the new user id and clears everything.
      set({ accessToken: null, initialized: true, serverUnreachable: false });
      setSessionHint(false);
    },
  }))
);