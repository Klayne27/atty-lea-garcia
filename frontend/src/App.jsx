import { BrowserRouter, Route, Routes } from "react-router-dom";
import CoffeePage from "./pages/CoffeePage";
import CountdownPage from "./pages/CountdownPage";
import DocketPage from "./pages/DocketPage";
import ForgivenessPage from "./pages/ForgivenessPage";
import LatinPage from "./pages/LatinPage";
// import ObjectionPage from "./pages/ObjectionPage";
import VisionPage from "./pages/VisionPage";
import AmicusBriefPage from "./pages/AmicusBriefPage";
import RootLayout from "./RootLayout";
import HomePage from "./pages/HomePage";
import ScrollToTop from "./utils/ScrollToTop";

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<HomePage />} />
          <Route path="docket" element={<DocketPage />} />
          <Route path="countdown" element={<CountdownPage />} />
          <Route path="coffee" element={<CoffeePage />} />
          <Route path="latin" element={<LatinPage />} />
          <Route path="vision" element={<VisionPage />} />
          <Route path="forgiveness" element={<ForgivenessPage />} />
          {/* <Route path="objection" element={<ObjectionPage />} /> */}
          <Route path="amicus" element={<AmicusBriefPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
