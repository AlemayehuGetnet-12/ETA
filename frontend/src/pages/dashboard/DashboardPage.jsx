/**
 * DashboardPage — route-level component that picks the right
 * dashboard view based on the authenticated user's primary role.
 *
 * Role → View mapping:
 *   SUPER_ADMIN / SYSTEM_ADMINISTRATOR / DIRECTOR_GENERAL / DEPUTY_DIRECTOR_GENERAL
 *   DEPUTY_DG (alias)                 → DGDashboard
 *
 *   DEPARTMENT_HEAD / DEPUTY_DEPARTMENT_HEAD / SECTION_HEAD
 *   UNIT_COORDINATOR / TEAM_LEADER            → DeptHeadDashboard
 *
 *   SENIOR_INSPECTOR / INSPECTOR / INSPECTION_COORDINATOR
 *   INSPECTION_QA_OFFICER / COMPLIANCE_OFFICER → InspectorDashboard
 *
 *   HR_OFFICER                                 → HRDashboard
 *
 *   Everyone else                              → DefaultDashboard
 */
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import DGDashboard from "./DGDashboard";
import DeptHeadDashboard from "./DeptHeadDashboard";
import InspectorDashboard from "./InspectorDashboard";
import HRDashboard from "./HRDashboard";
import DefaultDashboard from "./DefaultDashboard";

const DG_ROLES = [
  "SUPER_ADMIN", "SYSTEM_ADMINISTRATOR",
  "DIRECTOR_GENERAL", "DEPUTY_DIRECTOR_GENERAL", "DEPUTY_DG",
  "CHIEF_TECHNICAL_OFFICER",
];
const DEPT_HEAD_ROLES = [
  "DEPARTMENT_HEAD", "DEPUTY_DEPARTMENT_HEAD", "SECTION_HEAD",
  "UNIT_COORDINATOR", "UNIT_LEAD", "TEAM_LEADER",
];
const INSPECTOR_ROLES = [
  "SENIOR_INSPECTOR", "INSPECTOR", "INSPECTION_COORDINATOR",
  "INSPECTION_QA_OFFICER", "COMPLIANCE_OFFICER", "TECHNICAL_EXPERT",
  "LABORATORY_OFFICER", "STANDARDS_CERT_OFFICER", "TECHNICAL_RESEARCH_OFFICER",
];
const HR_ROLES = ["HR_OFFICER"];

export default function DashboardPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { user, roleCodes, hasRole } = useAuth();

  if (hasRole(...DG_ROLES))         return <DGDashboard       am={am} user={user} />;
  if (hasRole(...DEPT_HEAD_ROLES))  return <DeptHeadDashboard am={am} user={user} />;
  if (hasRole(...INSPECTOR_ROLES))  return <InspectorDashboard am={am} user={user} />;
  if (hasRole(...HR_ROLES))         return <HRDashboard        am={am} user={user} />;

  return <DefaultDashboard am={am} user={user} />;
}
