import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import AdminView from "./components/AdminView";
import { useLogInteraction } from "./hooks/useApi";
import { useCoffeeStore } from "./store/store";
import FloatingPlayer from "./components/FloatingPlayer";
import { MusicProvider } from "./context/MusicContext";
import CommandPalette from "./components/study/CommandPalette";
import FlashcardCreator from "./components/flashcard/FlashCardCreator";

export default function RootLayout() {
  const logInteraction = useLogInteraction();
  const rehydrateTimer = useCoffeeStore((s) => s.rehydrateTimer);
  const checkAndAwardCredits = useCoffeeStore((s) => s._checkAndAwardCredits);

  // Log page visit once
  useEffect(() => {
    logInteraction.mutate({
      type: "PAGE_VISIT",
      metadata: { userAgent: navigator.userAgent },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Restore timer state after a page reload
  useEffect(() => {
    rehydrateTimer();
  }, [rehydrateTimer]);

  // ── visibilitychange listener ────────────────────────────────────────────────
  // When the user switches back to this tab after being away, the worker may
  // not have ticked for minutes. We immediately recalculate elapsed time from
  // the wall clock and award any pending credits — no waiting for the next tick.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      const { isRunning, startedAt, elapsedAtStart, elapsedSeconds } =
        useCoffeeStore.getState();

      if (!isRunning || !startedAt) return;

      // Snap display value to the correct wall-clock elapsed time
      const elapsed = elapsedAtStart + Math.floor((Date.now() - startedAt) / 1000);

      useCoffeeStore.setState({ elapsedSeconds: elapsed });

      // Award any credits that accumulated while the tab was hidden
      checkAndAwardCredits(elapsed);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [checkAndAwardCredits]);

  return (
    <MusicProvider>
      <div className="min-h-screen bg-navy-950 font-sans">
        <div className="grain-overlay" aria-hidden="true" />
        <Navigation />
        <main className="pt-14">
          <Outlet />
        </main>
        <Footer />
        {/* Persistent floating player — renders above everything, survives page changes */}
        <FloatingPlayer />
        <CommandPalette />
        <FlashcardCreator /> {/* ← add */}
      </div>
    </MusicProvider>
  );
}
