import { create } from "zustand";
import { persist } from "zustand/middleware";

const SECONDS_PER_CREDIT = 900; // 15 min

// ─── Worker singleton ─────────────────────────────────────────────────────────
// Lives outside Zustand so it's never serialised/persisted.
let _worker = null;

function getWorker() {
  if (!_worker && typeof Worker !== "undefined") {
    _worker = new Worker("/timerWorker.js");

    _worker.onmessage = () => {
      // Always recompute from the wall clock — immune to background throttling.
      const state = useCoffeeStore.getState();
      if (!state.isRunning || !state.startedAt) return;

      const elapsed =
        state.elapsedAtStart + Math.floor((Date.now() - state.startedAt) / 1000);

      useCoffeeStore.setState({ elapsedSeconds: elapsed });

      // Auto-award any newly crossed credit thresholds.
      // Called on every tick so we catch up as soon as the tab is active again.
      useCoffeeStore.getState()._checkAndAwardCredits(elapsed);
    };
  }
  return _worker;
}

// ─── Coffee Timer Store ────────────────────────────────────────────────────────
export const useCoffeeStore = create(
  persist(
    (set, get) => ({
      isRunning: false,
      startedAt: null, // wall-clock ms when the current run began
      elapsedAtStart: 0, // seconds already on the clock before this run
      elapsedSeconds: 0, // display value; recomputed every tick

      totalCreditsEarned: 0,

      // How many WHOLE credits have already been awarded for the current run.
      // Prevents double-awarding the same threshold if the user starts/stops.
      creditsAwardedThisSession: 0,

      // Set to true when credits were auto-awarded mid-session.
      // CoffeePage watches this flag and syncs to the DB, then clears it.
      pendingCreditSync: false,

      // ── Internal: award credits for elapsed time, idempotently ─────────────
      // Safe to call from the worker handler, visibilitychange, and stopTimer.
      _checkAndAwardCredits: (elapsed) => {
        const { isRunning, totalCreditsEarned, creditsAwardedThisSession } = get();

        if (!isRunning) return;

        const totalEarned = Math.floor(elapsed / SECONDS_PER_CREDIT);
        const newlyEarned = totalEarned - creditsAwardedThisSession;

        if (newlyEarned <= 0) return;

        set({
          totalCreditsEarned: totalCreditsEarned + newlyEarned,
          creditsAwardedThisSession: totalEarned,
          pendingCreditSync: true, // signal CoffeePage to sync DB
        });
      },

      clearPendingSync: () => set({ pendingCreditSync: false }),

      // ── Public timer actions ───────────────────────────────────────────────
      startTimer: () => {
        if (get().isRunning) return;
        set({
          isRunning: true,
          startedAt: Date.now(),
          elapsedAtStart: get().elapsedSeconds,
          creditsAwardedThisSession: 0, // reset per-session counter
        });
        getWorker()?.postMessage("start");
      },

      // Stops the timer and returns the authoritative new credit total.
      // Uses wall-clock math for accuracy regardless of tick throttling.
      stopTimer: () => {
        getWorker()?.postMessage("stop");

        const {
          startedAt,
          elapsedAtStart,
          totalCreditsEarned,
          creditsAwardedThisSession,
        } = get();

        const finalElapsed = startedAt
          ? elapsedAtStart + Math.floor((Date.now() - startedAt) / 1000)
          : elapsedAtStart;

        // Award any credits not yet given (covers the partial last segment).
        const totalEarned = Math.floor(finalElapsed / SECONDS_PER_CREDIT);
        const newlyEarned = totalEarned - creditsAwardedThisSession;
        const newTotal = totalCreditsEarned + Math.max(0, newlyEarned);

        set({
          isRunning: false,
          startedAt: null,
          elapsedAtStart: 0,
          elapsedSeconds: 0,
          totalCreditsEarned: newTotal,
          creditsAwardedThisSession: 0,
          pendingCreditSync: false, // stopTimer caller will sync explicitly
        });

        return newTotal;
      },

      resetTimer: () => {
        getWorker()?.postMessage("stop");
        set({
          isRunning: false,
          startedAt: null,
          elapsedAtStart: 0,
          elapsedSeconds: 0,
          creditsAwardedThisSession: 0,
          pendingCreditSync: false,
        });
      },

      // Called on app mount (DB hydration) and by useClaimCoffee (server sync).
      setTotalCredits: (credits) => set({ totalCreditsEarned: credits }),

      // Called once on mount after Zustand rehydrates from localStorage.
      // Restores the correct elapsed time if the page was refreshed mid-session.
      rehydrateTimer: () => {
        const { isRunning, startedAt, elapsedAtStart } = get();
        if (!isRunning || !startedAt) return;

        const elapsed = elapsedAtStart + Math.floor((Date.now() - startedAt) / 1000);

        set({ elapsedSeconds: elapsed });

        // Award any credits that accrued while the page was closed.
        useCoffeeStore.getState()._checkAndAwardCredits(elapsed);

        // Restart the worker (doesn't survive page reloads).
        getWorker()?.postMessage("start");
      },
    }),
    {
      name: "coffee-timer-storage",
      partialize: (state) => ({
        isRunning: state.isRunning,
        startedAt: state.startedAt,
        elapsedAtStart: state.elapsedAtStart,
        totalCreditsEarned: state.totalCreditsEarned,
        creditsAwardedThisSession: state.creditsAwardedThisSession,
        // elapsedSeconds & pendingCreditSync are intentionally NOT persisted —
        // both are recomputed on boot.
      }),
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
