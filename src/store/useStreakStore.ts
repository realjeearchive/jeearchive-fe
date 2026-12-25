"use client";

import { create } from "zustand";

// Streak data comes from useStreakQuery; this store only holds the
// celebration popup's open state.
interface StreakStore {
  isPopupOpen: boolean;
  setPopupOpen: (isOpen: boolean) => void;
  reset: () => void;
}

const streakInitialState = { isPopupOpen: false };

export const useStreakStore = create<StreakStore>((set) => ({
  ...streakInitialState,

  reset: () => set(streakInitialState),

  setPopupOpen: (isOpen) => set({ isPopupOpen: isOpen }),
}));
