import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import HomePage from "@/pages/HomePage";
import OverviewPage from "@/pages/about/OverviewPage";
import VisionMissionPage from "@/pages/about/VisionMissionPage";
import DGMessagePage from "@/pages/about/DGMessagePage";
import LeadershipPage from "@/pages/about/LeadershipPage";
import StructurePage from "@/pages/about/StructurePage";
import RadiationNuclearPage from "@/pages/services/RadiationNuclearPage";
import IndustrialSectorPage from "@/pages/services/IndustrialSectorPage";
import LatestNewsPage from "@/pages/news/LatestNewsPage";
import EventsPage from "@/pages/news/EventsPage";
import VacanciesPage from "@/pages/news/VacanciesPage";
import ContactPage from "@/pages/ContactPage";
import GalleryPage from "@/pages/GalleryPage";
import OrgChartPage from "@/pages/OrgChartPage";
import DirectoryPage from "@/pages/DirectoryPage";
import UnitWorkspacePage from "@/pages/UnitWorkspacePage";
import RegionalBranchesPage from "@/pages/RegionalBranchesPage";
import RegionalBranchDetailPage from "@/pages/RegionalBranchDetailPage";
import LoginPage from "@/pages/LoginPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />

            {/* About sub-pages */}
            <Route path="/about"                  element={<OverviewPage />} />
            <Route path="/about/vision-mission"   element={<VisionMissionPage />} />
            <Route path="/about/dg-message"       element={<DGMessagePage />} />
            <Route path="/about/leadership"       element={<LeadershipPage />} />
            <Route path="/about/structure"        element={<StructurePage />} />

            {/* Services sub-pages */}
            <Route path="/services/radiation-nuclear" element={<RadiationNuclearPage />} />
            <Route path="/services/industrial"        element={<IndustrialSectorPage />} />

            {/* News sub-pages */}
            <Route path="/news/latest"            element={<LatestNewsPage />} />
            <Route path="/news/events"            element={<EventsPage />} />
            <Route path="/news/vacancies"         element={<VacanciesPage />} />

            <Route path="/gallery"                    element={<GalleryPage />} />
            <Route path="/contact"                    element={<ContactPage />} />
            <Route path="/org-chart"                  element={<OrgChartPage />} />
            <Route path="/directory"                  element={<DirectoryPage />} />
            <Route path="/units/:slug"                element={<UnitWorkspacePage />} />
            <Route path="/regional-branches"          element={<RegionalBranchesPage />} />
            <Route path="/regional-branches/:slug"    element={<RegionalBranchDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
