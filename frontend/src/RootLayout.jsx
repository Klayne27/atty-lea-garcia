import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import AdminView from "./components/AdminView";
import FloatingPlayer from "./components/FloatingPlayer";
import { useLogInteraction } from "./hooks/useApi";
import { MusicProvider } from "./context/MusicContext";

export default function RootLayout() {
  const logInteraction = useLogInteraction();

  useEffect(() => {
    logInteraction.mutate({
      type: "PAGE_VISIT",
      metadata: { userAgent: navigator.userAgent },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    // MusicProvider wraps everything — one Audio instance for the entire app
    <MusicProvider>
      <div className="min-h-screen bg-navy-950 font-sans">
        <div className="grain-overlay" aria-hidden="true" />
        <Navigation />
        <main className="pt-14">
          <Outlet />
        </main>
        <Footer />
        <AdminView />
        {/* Persistent floating player — renders above everything, survives page changes */}
        <FloatingPlayer />
        {/* <AdminView /> */}
      </div>
    </MusicProvider>
  );
}
