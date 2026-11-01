"use client";

import { create } from "zustand";

// Notifications themselves come from useNotificationsQuery; this store only
// tracks which ones this browser has read (there is no backend read state).
interface NotificationStore {
  readIds: Set<string>;
  markAsRead: (id: string) => void;
  reset: () => void;
}

// --- Local Storage Helpers ---
const STORAGE_KEY = "jeearchive_read_notifications";

const getReadIds = (): Set<string> => {
  if (typeof window === "undefined") return new Set();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
};

const saveReadIds = (readIds: Set<string>) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(readIds)));
  } catch (error) {
    console.error("Failed to save read notification to local storage", error);
  }
};
// -----------------------------

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  readIds: getReadIds(),

  // clearUserData removes the localStorage key; start this browser fresh too.
  reset: () => set({ readIds: new Set() }),

  markAsRead: (id: string) => {
    if (get().readIds.has(id)) return;
    const readIds = new Set(get().readIds).add(id);
    saveReadIds(readIds);
    set({ readIds });
  },
}));
