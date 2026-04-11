import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import AdminView from "./components/AdminView";
import { useLogInteraction } from "./hooks/useApi";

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
    <div className="min-h-screen bg-navy-950 font-sans">
      {/* ── Grain / paper-texture overlay ── */}
      <div className="grain-overlay" aria-hidden="true" />

      <Navigation />

      <main className="pt-14">
        <Outlet />
      </main>

      <Footer />
      <AdminView />
    </div>
  );
}
