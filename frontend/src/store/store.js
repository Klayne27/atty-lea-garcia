import { create } from "zustand";
import { persist } from "zustand/middleware";

// 1 credit = 15 minutes (900 seconds) of billable work
const SECONDS_PER_CREDIT = 900;

// ─── Coffee Timer Store ────────────────────────────────────────────────────────
// Owns: the running timer + the local credit total (synced from DB on mount).
// Does NOT own claim history — that now lives exclusively in MongoDB (Stats.coffeeClaimHistory).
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

      // Returns the new credit total so CoffeePage can pass it straight to the API.
      stopTimer: () => {
        const { intervalId, elapsedSeconds, totalCreditsEarned } = get();
        if (intervalId) clearInterval(intervalId);
        const earned = Math.floor(elapsedSeconds / SECONDS_PER_CREDIT);
        const newTotal = totalCreditsEarned + earned;
        set({
          isRunning: false,
          intervalId: null,
          totalCreditsEarned: newTotal,
          elapsedSeconds: 0,
        });
        return newTotal;
      },

      resetTimer: () => {
        const { intervalId } = get();
        if (intervalId) clearInterval(intervalId);
        set({ isRunning: false, elapsedSeconds: 0, intervalId: null });
      },

      // Called on mount (hydrate from DB) and by useClaimCoffee (sync server value).
      setTotalCredits: (credits) => set({ totalCreditsEarned: credits }),
    }),
    {
      name: "coffee-timer-storage",
      // Only persist the credit balance locally — claim history lives in the DB.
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
      incrementObjection: () => set((s) => ({ objectionCount: s.objectionCount + 1 })),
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
  nextCard: (total) => set((s) => ({ currentIndex: (s.currentIndex + 1) % total })),
  prevCard: (total) =>
    set((s) => ({ currentIndex: (s.currentIndex - 1 + total) % total })),
  setIndex: (i) => set({ currentIndex: i }),
}));

// ─── Amicus Brief Store ───────────────────────────────────────────────────────
export const useAmicusStore = create((set) => ({
  briefs: [],
  setBriefs: (briefs) => set({ briefs }),
  addBrief: (brief) => set((s) => ({ briefs: [brief, ...s.briefs] })),
}));
