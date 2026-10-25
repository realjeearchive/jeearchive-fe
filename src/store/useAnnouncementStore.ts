import { create } from "zustand";
import { fetchBannerData, BackendBannerData } from "@/features/announcement/announcement";

interface AnnouncementStore {
  banner: BackendBannerData | null;
  isLoading: boolean;
  fetchBanner: () => Promise<void>;
  reset: () => void;
}

const announcementInitialState = { banner: null, isLoading: false };

export const useAnnouncementStore = create<AnnouncementStore>((set) => ({
  ...announcementInitialState,
  fetchBanner: async () => {
    set({ isLoading: true });
    const data = await fetchBannerData();
    set({ banner: data, isLoading: false });
  },
  reset: () => set(announcementInitialState),
}));