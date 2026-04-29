import { BrowserRouter, Route, Routes } from "react-router-dom";
import CoffeePage from "./pages/CoffeePage";
import CountdownPage from "./pages/CountdownPage";
import DocketPage from "./pages/DocketPage";
import ForgivenessPage from "./pages/ForgivenessPage";
import LatinPage from "./pages/LatinPage";
import VisionPage from "./pages/VisionPage";
import AmicusBriefPage from "./pages/AmicusBriefPage";
import RootLayout from "./RootLayout";
import HomePage from "./pages/HomePage";
import ScrollToTop from "./utils/ScrollToTop";
import JournalPage from "./pages/JournalPage";
import SubjectPage from "./pages/SubjectPage";
import SummaryPage from "./pages/SummaryPage";
import FlashcardHub from "./components/flashcard/FlashcardHub";

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* ── Public site — wrapped in nav/footer layout ── */}
        <Route element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="docket" element={<DocketPage />} />
          <Route path="countdown" element={<CountdownPage />} />
          <Route path="coffee" element={<CoffeePage />} />
          <Route path="latin" element={<LatinPage />} />
          <Route path="vision" element={<VisionPage />} />
          <Route path="forgiveness" element={<ForgivenessPage />} />
          <Route path="amicus" element={<AmicusBriefPage />} />
          <Route path="study" element={<SummaryPage />} />
          <Route path="study/:slug" element={<SubjectPage />} />
          <Route path="study/:slug/flashcards" element={<FlashcardHub />} /> {/* ← add */}
        </Route>

        {/*
          ── Secret journal — completely outside RootLayout.
          No navbar, no footer, not linked anywhere in the UI.
          The :accessKey param is forwarded to every API call
          as the x-journal-key header; the backend validates it.
        */}
        <Route path="secret-journal/:accessKey" element={<JournalPage />} />
      </Routes>
    </BrowserRouter>
  );
}
