import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import RoleRoute from "@/components/auth/RoleRoute";

// Pages
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import FAQPage from "@/pages/FAQPage";
import NotFoundPage from "@/pages/NotFoundPage";
import ContactPage from "@/pages/ContactPage";
import GalleryPage from "@/pages/GalleryPage";
import OrgChartPage from "@/pages/OrgChartPage";
import DirectoryPage from "@/pages/DirectoryPage";
import UnitWorkspacePage from "@/pages/UnitWorkspacePage";
import ProfilePage from "@/pages/ProfilePage";
import UserManagementPage from "@/pages/admin/UserManagementPage";
import RoleManagementPage from "@/pages/admin/RoleManagementPage";
import EmployeeManagementPage from "@/pages/admin/EmployeeManagementPage";
import DepartmentConfigPage from "@/pages/admin/DepartmentConfigPage";
import InspectionPage from "@/pages/inspections/InspectionPage";
import CompetencyMatrixPage from "@/pages/competencies/CompetencyMatrixPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import ContentManagementPage from "@/pages/admin/ContentManagementPage";
import WorkflowPage from "@/pages/workflows/WorkflowPage";
import CompaniesPage from "@/pages/companies/CompaniesPage";
// Recruitment module
import RecruitmentDashboard from "@/pages/recruitment/RecruitmentDashboard";
import VacancyFormPage from "@/pages/recruitment/VacancyFormPage";
import VacancyDetailPage from "@/pages/recruitment/VacancyDetailPage";
import PublicApplicationPage from "@/pages/recruitment/PublicApplicationPage";
import OnboardingPage from "@/pages/recruitment/OnboardingPage";

// About
import OverviewPage from "@/pages/about/OverviewPage";
import VisionMissionPage from "@/pages/about/VisionMissionPage";
import DGMessagePage from "@/pages/about/DGMessagePage";
import LeadershipPage from "@/pages/about/LeadershipPage";
import StructurePage from "@/pages/about/StructurePage";

// Services
import RadiationNuclearPage from "@/pages/services/RadiationNuclearPage";
import IndustrialSectorPage from "@/pages/services/IndustrialSectorPage";

// News
import LatestNewsPage from "@/pages/news/LatestNewsPage";
import EventsPage from "@/pages/news/EventsPage";
import VacanciesPage from "@/pages/news/VacanciesPage";

// Resources
import PublicationsPage from "@/pages/resources/PublicationsPage";
import RegulationsPage from "@/pages/resources/RegulationsPage";
import ReportsPage from "@/pages/resources/ReportsPage";
import OtherResourcesPage from "@/pages/resources/OtherResourcesPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public standalone routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/apply/:link" element={<PublicApplicationPage />} />

          {/* App shell with Navbar + Sidebar + Footer */}
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />

            {/* About */}
            <Route path="/about"                element={<OverviewPage />} />
            <Route path="/about/vision-mission" element={<VisionMissionPage />} />
            <Route path="/about/dg-message"     element={<DGMessagePage />} />
            <Route path="/about/leadership"     element={<LeadershipPage />} />
            <Route path="/about/structure"      element={<StructurePage />} />

            {/* Services */}
            <Route path="/services/radiation-nuclear" element={<RadiationNuclearPage />} />
            <Route path="/services/industrial"        element={<IndustrialSectorPage />} />

            {/* News */}
            <Route path="/news/latest"    element={<LatestNewsPage />} />
            <Route path="/news/events"    element={<EventsPage />} />
            <Route path="/news/vacancies" element={<VacanciesPage />} />

            {/* Resources */}
            <Route path="/resources/publications" element={<PublicationsPage />} />
            <Route path="/resources/regulations"  element={<RegulationsPage />} />
            <Route path="/resources/reports"      element={<ReportsPage />} />
            <Route path="/resources/other"        element={<OtherResourcesPage />} />

            {/* Other pages */}
            <Route path="/faq"                       element={<FAQPage />} />
            <Route path="/gallery"                   element={<GalleryPage />} />
            <Route path="/contact"                   element={<ContactPage />} />
            <Route path="/org-chart"                 element={<OrgChartPage />} />
            <Route path="/directory"                 element={<DirectoryPage />} />
            <Route path="/units/:slug"               element={<UnitWorkspacePage />} />

            {/* Account — authenticated users only */}
            <Route path="/profile" element={
              <ProtectedRoute><ProfilePage /></ProtectedRoute>
            } />

            {/* Admin — super/system administrators only; others get 404 */}
            <Route path="/admin/users" element={
              <RoleRoute allow={["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "ADMIN"]}>
                <UserManagementPage />
              </RoleRoute>
            } />
            <Route path="/admin/roles" element={
              <RoleRoute allow={["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "ADMIN"]}>
                <RoleManagementPage />
              </RoleRoute>
            } />
            <Route path="/admin/employees" element={
              <RoleRoute allow={["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "HR_OFFICER", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPUTY_DIRECTOR_GENERAL"]}>
                <EmployeeManagementPage />
              </RoleRoute>
            } />
            <Route path="/admin/departments" element={
              <RoleRoute allow={["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPUTY_DIRECTOR_GENERAL"]}>
                <DepartmentConfigPage />
              </RoleRoute>
            } />

            {/* Phase 8 — Inspections & Competencies (authenticated users, role filtering inside) */}
            <Route path="/inspections" element={
              <ProtectedRoute><InspectionPage /></ProtectedRoute>
            } />
            <Route path="/competencies" element={
              <ProtectedRoute><CompetencyMatrixPage /></ProtectedRoute>
            } />

            {/* Phase 9 — Role-specific dashboard */}
            <Route path="/dashboard" element={
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            } />

            {/* Phase 10 — Content Management */}
            <Route path="/admin/content" element={
              <RoleRoute allow={["SUPER_ADMIN","SYSTEM_ADMINISTRATOR","DIRECTOR_GENERAL","HR_OFFICER","RECORDS_OFFICER"]}>
                <ContentManagementPage />
              </RoleRoute>
            } />

            {/* Phase 11 — Workflow Engine */}
            <Route path="/workflows" element={
              <ProtectedRoute><WorkflowPage /></ProtectedRoute>
            } />

            {/* Phase 12 — External Company Services */}
            <Route path="/companies" element={
              <ProtectedRoute><CompaniesPage /></ProtectedRoute>
            } />

            {/* Recruitment Module */}
            <Route path="/recruitment" element={
              <ProtectedRoute><RecruitmentDashboard /></ProtectedRoute>
            } />
            <Route path="/recruitment/new" element={
              <RoleRoute allow={["SUPER_ADMIN","SYSTEM_ADMINISTRATOR","HR_OFFICER","DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL"]}>
                <VacancyFormPage />
              </RoleRoute>
            } />
            <Route path="/recruitment/:id/edit" element={
              <RoleRoute allow={["SUPER_ADMIN","SYSTEM_ADMINISTRATOR","HR_OFFICER","DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL"]}>
                <VacancyFormPage />
              </RoleRoute>
            } />
            <Route path="/recruitment/:id" element={
              <ProtectedRoute><VacancyDetailPage /></ProtectedRoute>
            } />
            <Route path="/recruitment/:id/applicants/:applicantId/onboarding" element={
              <ProtectedRoute><OnboardingPage /></ProtectedRoute>
            } />

            {/* 404 catch-all */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
