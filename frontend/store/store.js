import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Coffee Timer Store ────────────────────────────────────────────────────────
export const useCoffeeStore = create(
  persist(
    (set, get) => ({
      isRunning: false,
      elapsedSeconds: 0,
      totalCreditsEarned: 0,
      intervalId: null,

      startTimer: () => {
        if (get().isRunning) return;
        const id = setInterval(() => {
          set((state) => ({
            elapsedSeconds: state.elapsedSeconds + 1,
          }));
        }, 1000);
        set({ isRunning: true, intervalId: id });
      },

      stopTimer: () => {
        const { intervalId, elapsedSeconds } = get();
        if (intervalId) clearInterval(intervalId);
        // 1 credit per 5 minutes of "work"
        const newCredits = Math.floor(elapsedSeconds / 300);
        set((state) => ({
          isRunning: false,
          intervalId: null,
          totalCreditsEarned: state.totalCreditsEarned + newCredits,
          elapsedSeconds: 0,
        }));
        return newCredits;
      },

      resetTimer: () => {
        const { intervalId } = get();
        if (intervalId) clearInterval(intervalId);
        set({ isRunning: false, elapsedSeconds: 0, intervalId: null });
      },

      setTotalCredits: (credits) => set({ totalCreditsEarned: credits }),
    }),
    {
      name: "coffee-timer-storage",
      partialize: (state) => ({ totalCreditsEarned: state.totalCreditsEarned }),
    },
  ),
);

// ─── UI / Session Store ────────────────────────────────────────────────────────
export const useUIStore = create((set, get) => ({
  forgivenessGranted: false,
  adminViewUnlocked: false,
  sessionId: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  activeSection: "hero",
  objectionCount: 0,

  grantForgiveness: () => set({ forgivenessGranted: true }),

  unlockAdminView: () => set({ adminViewUnlocked: true }),

  setActiveSection: (section) => set({ activeSection: section }),

  incrementObjection: () =>
    set((state) => ({ objectionCount: state.objectionCount + 1 })),

  getSessionId: () => get().sessionId,
}));

// ─── Flashcard Store ──────────────────────────────────────────────────────────
export const useFlashcardStore = create((set) => ({
  currentIndex: 0,
  flippedCards: new Set(),

  nextCard: (total) =>
    set((state) => ({ currentIndex: (state.currentIndex + 1) % total })),

  prevCard: (total) =>
    set((state) => ({
      currentIndex: (state.currentIndex - 1 + total) % total,
    })),

  flipCard: (index) =>
    set((state) => {
      const newFlipped = new Set(state.flippedCards);
      if (newFlipped.has(index)) {
        newFlipped.delete(index);
      } else {
        newFlipped.add(index);
      }
      return { flippedCards: newFlipped };
    }),

  isFlipped: (index) => (state) => state.flippedCards.has(index),
}));
