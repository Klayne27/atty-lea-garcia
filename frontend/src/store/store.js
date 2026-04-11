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
          set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 }));
        }, 1000);
        set({ isRunning: true, intervalId: id });
      },

      // BUG FIX: stopTimer now returns the NEW total (not just delta)
      // so CoffeePage doesn't double-count by adding to stale totalCreditsEarned
      stopTimer: () => {
        const { intervalId, elapsedSeconds, totalCreditsEarned } = get();
        if (intervalId) clearInterval(intervalId);
        const newCredits = Math.floor(elapsedSeconds / 300);
        const newTotal = totalCreditsEarned + newCredits;
        set({
          isRunning: false,
          intervalId: null,
          totalCreditsEarned: newTotal,
          elapsedSeconds: 0,
        });
        return newTotal; // return NEW TOTAL not delta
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
export const useUIStore = create(
  persist(
    (set, get) => ({
      forgivenessGranted: false,
      adminViewUnlocked: false,
      sessionId: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      objectionCount: 0,

      grantForgiveness: () => set({ forgivenessGranted: true }),
      unlockAdminView: () => set({ adminViewUnlocked: true }),
      incrementObjection: () =>
        set((state) => ({ objectionCount: state.objectionCount + 1 })),
      getSessionId: () => get().sessionId,
    }),
    {
      name: "ui-store",
      partialize: (state) => ({
        forgivenessGranted: state.forgivenessGranted,
        objectionCount: state.objectionCount,
      }),
    },
  ),
);

// ─── Flashcard Store ──────────────────────────────────────────────────────────
export const useFlashcardStore = create((set) => ({
  currentIndex: 0,

  nextCard: (total) =>
    set((state) => ({ currentIndex: (state.currentIndex + 1) % total })),

  prevCard: (total) =>
    set((state) => ({
      currentIndex: (state.currentIndex - 1 + total) % total,
    })),

  // BUG FIX: added setIndex — LatinPage calls this but it was missing
  setIndex: (i) => set({ currentIndex: i }),
}));

// ─── Amicus Brief Store ───────────────────────────────────────────────────────
export const useAmicusStore = create((set) => ({
  briefs: [],
  setBriefs: (briefs) => set({ briefs }),
  addBrief: (brief) => set((state) => ({ briefs: [brief, ...state.briefs] })),
}));
