import React, { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import RootLayout from "./RootLayout";
import ScrollToTop from "./utils/ScrollToTop";

// ─── Lazy Imports ───────────────────────────────────────────────────────────
const HomePage = lazy(() => import("./pages/HomePage"));
const DocketPage = lazy(() => import("./pages/DocketPage"));
const CoffeePage = lazy(() => import("./pages/CoffeePage"));
const LatinPage = lazy(() => import("./pages/LatinPage"));
const VisionPage = lazy(() => import("./pages/VisionPage"));
const ForgivenessPage = lazy(() => import("./pages/ForgivenessPage"));
const AmicusBriefPage = lazy(() => import("./pages/AmicusBriefPage"));
const ProposalPage = lazy(() => import("./pages/ProposalPage"));
const SummaryPage = lazy(() => import("./pages/SummaryPage"));
const SubjectPage = lazy(() => import("./pages/SubjectPage"));
const JournalPage = lazy(() => import("./pages/JournalPage"));
const FlashcardHub = lazy(() => import("./components/flashcard/FlashcardHub"));

// Optional: A clean loading spinner for the "Legal Tech" aesthetic
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-[#060e1a]">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400/20 border-t-gold-400" />
  </div>
);

export default function App() {
  console.log("API URL:", import.meta.env.VITE_API_URL);

  return (
    <BrowserRouter>
      <ScrollToTop />
      {/* Suspense is required when using React.lazy */}
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Public site — wrapped in nav/footer layout ── */}
          <Route element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="docket" element={<DocketPage />} />
            <Route path="coffee" element={<CoffeePage />} />
            <Route path="latin" element={<LatinPage />} />
            <Route path="vision" element={<VisionPage />} />
            <Route path="forgiveness" element={<ForgivenessPage />} />
            <Route path="amicus" element={<AmicusBriefPage />} />
            <Route path="proposal" element={<ProposalPage />} />
            <Route path="study" element={<SummaryPage />} />
            <Route path="study/:slug" element={<SubjectPage />} />
            <Route path="study/:slug/flashcards" element={<FlashcardHub />} />
          </Route>

          {/* ── Secret journal ── */}
          <Route path="secret-journal/:accessKey" element={<JournalPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
