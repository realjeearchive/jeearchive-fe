// src/store/useHelpSupportStore.ts

import { create } from 'zustand';
import { sendEmailToSupport } from '@/features/helpSupport/api';
import { ApiError } from '@/lib/api/client';

// Each report is an email to the support inbox, so the backend allows 3 at
// once and then one every 5 minutes.
export const RATE_LIMITED_MESSAGE = "You've sent a few reports in a short time. Please wait a few minutes and try again.";

interface HelpSupportState {
  // State
  isSubmitting: boolean;
  error: string | null;
  
  // Actions
  submitBugReport: (description: string, type: "TechnicalGlitch" | "Review") => Promise<boolean>;
  clearError: () => void;
  reset: () => void;
}

const helpSupportInitialState = { isSubmitting: false, error: null };

export const useHelpSupportStore = create<HelpSupportState>((set) => ({
  // Initial state
  ...helpSupportInitialState,
  
  // Submit bug report
  submitBugReport: async (description: string, type: "TechnicalGlitch" | "Review") => {
    if (!description.trim()) {
      set({ error: 'Please describe the issue before submitting.' });
      return false;
    }

    set({ isSubmitting: true, error: null });
    
    try {
      // 🔥 NEW: Pass both content and type in the payload
      const payload = { 
        content: description.trim(),
        type: type 
      };
      
      const response = await sendEmailToSupport(payload);

      if (response.success) {
        set({ isSubmitting: false, error: null });
        return true;
      } else {
        set({ 
          isSubmitting: false, 
          error: response.message || 'Failed to submit bug report.' 
        });
        return false;
      }
    } catch (error: unknown) {
      console.error("[Store] Error submitting bug report:", error);
      
      let errorMessage = 'An unexpected error occurred.';
      
      if (error instanceof ApiError && error.status === 429) {
        errorMessage = RATE_LIMITED_MESSAGE;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = String((error as Record<string, unknown>).message);
      }
      
      set({ 
        isSubmitting: false, 
        error: errorMessage 
      });
      return false;
    }
  },
  
  // Clear error
  clearError: () => {
    set({ error: null });
  },

  reset: () => set(helpSupportInitialState),
}));