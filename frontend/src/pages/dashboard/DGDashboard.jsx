/**
 * Director General Dashboard — org-wide stats, inspection overview,
 * department health, and audit trail summary.
 */
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Users, Building2, ClipboardList, CheckSquare, FileText,
  Bell, Shield, TrendingUp, AlertCircle, Loader2,
} from "lucide-react";
import { dashboardApi, notificationsApi } from "@/lib/api";
import {
  StatCard, SectionHeader, Card, InspectionRow, NotifRow, Empty, ProgressBar, StatusPill,
} from "./widgets";
import { Link } from "react-router-dom";

export default function DGDashboard({ am, user }) {
  const [data, setData] = useState(null);
  const [auditStats, setAuditStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardApi.orgStats(), dashboardApi.auditStats()])
      .then(([d, a]) => { setData(d); setAuditStats(a.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-[#0D9488]" /></div>;
  if (!data) return null;

  const { employees, departments, inspections, tasks, reports, notifications } = data;

  const inProgress = inspections.filter((i) => i.status === "IN_PROGRESS").length;
  const completed  = inspections.filter((i) => ["COMPLETED","APPROVED"].includes(i.status)).length;
  const critical   = inspections.filter((i) => i.severity === "CRITICAL").length;
  const techDepts  = departments.filter((d) => d.type === "TECHNICAL").length;
  const suppDepts  = departments.filter((d) => d.type === "SUPPORT").length;
  const pendingTasks = tasks.filter((t) => t.status === "PENDING").length;
  const draftReports = reports.filter((r) => r.status === "DRAFT").length;

  return (
    <div className="p-6 space-y-8 max-w-screen-xl mx-auto">
      {/* Welcome */}
      <div>
        <h1 className={`text-2xl font-black text-[#0F2A4A] ${am ? "font-ethiopic" : ""}`}>
          {am ? `ሰላም፣ ${user?.nameAm || user?.nameEn}` : `Welcome, ${user?.nameEn}`}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">{am ? "የኢቴአ ሥራ አስፈጻሚ ዳሽቦርድ" : "Ethiopian Technology Authority — Executive Overview"}</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard icon={Users}        label={am?"ሠራተኞች":"Active staff"}      value={employees.length}   color="#0D9488"  linkTo="/admin/employees" delay={0}    />
        <StatCard icon={Building2}    label={am?"መምሪያዎች":"Departments"}       value={departments.length} color="#0F2A4A"  linkTo="/admin/departments" delay={0.05} />
        <StatCard icon={ClipboardList} label={am?"ኢንስፔክሽኖች":"Inspections"}  value={inspections.length} color="#6366F1"  linkTo="/inspections"      delay={0.1}  />
        <StatCard icon={CheckSquare}  label={am?"ሥራዎች":"Tasks"}              value={tasks.length}       color="#D97706"  linkTo="/units/eta"        delay={0.15} />
        <StatCard icon={FileText}     label={am?"ሪፖርቶች":"Reports"}            value={reports.length}     color="#059669"  delay={0.2}                />
        <StatCard icon={AlertCircle}  label={am?"ወሳኝ":"Critical"}             value={critical}           color="#DC2626"  linkTo="/inspections"      delay={0.25} sub={am?"ኢንስፔክሽኖች":"inspections"} />
      </div>

      {/* Middle: inspections + notifications */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Inspections */}
        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"ቅርብ ኢንስፔክሽኖች":"Recent Inspections"} icon={ClipboardList} action="See all" actionTo="/inspections" />
            <div className="flex gap-3 mt-3">
              {[
                { label: am?"ሰሌዳ":"Sched.",  value: inspections.filter((i) => i.status === "SCHEDULED").length,  color: "#6366F1" },
                { label: am?"በሂደት":"Active", value: inProgress, color: "#D97706" },
                { label: am?"ተጠናቀቀ":"Done",  value: completed,  color: "#059669" },
              ].map((s) => (
                <div key={s.label} className="flex-1 rounded-xl px-3 py-2 text-center" style={{ backgroundColor: `${s.color}12` }}>
                  <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
            {inspections.slice(0, 8).map((ins) => <InspectionRow key={ins.id} ins={ins} />)}
            {!inspections.length && <Empty icon={ClipboardList} message={am?"ኢንስፔክሽኖች የሉም":"No inspections yet"} />}
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"ማሳወቂያዎች":"Notifications"} icon={Bell} action="All" actionTo="/notifications" />
          </div>
          <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
            {notifications.notifications?.slice(0, 6).map((n) => <NotifRow key={n.id} notif={n} />)}
            {!notifications.notifications?.length && <Empty icon={Bell} message={am?"ማሳወቂያ የለም":"All caught up"} />}
          </div>
        </Card>
      </div>

      {/* Dept health + audit */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Department health */}
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"የመምሪያ ጤና":"Department Health"} icon={Building2} action="Configure" actionTo="/admin/departments" />
          </div>
          <div className="p-4 space-y-3">
            {departments.slice(0, 8).map((d) => (
              <div key={d.id} className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-600 w-16 shrink-0 truncate">{d.code}</span>
                <div className="flex-1">
                  <ProgressBar
                    value={d._count?.employees || 0}
                    max={Math.max(...departments.map((x) => x._count?.employees || 0), 1)}
                    color={d.type === "TECHNICAL" ? "#0D9488" : "#0F2A4A"}
                    label={d.nameEn.length > 28 ? d.nameEn.slice(0, 28) + "…" : d.nameEn}
                  />
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">{d._count?.employees || 0} staff</span>
              </div>
            ))}
            {!departments.length && <Empty icon={Building2} message="No departments" />}
          </div>
        </Card>

        {/* Audit trail summary */}
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"የኦዲት ዱካ":"Audit Trail"} icon={Shield} action="View logs" actionTo="/admin/audit-logs" />
          </div>
          <div className="p-4 space-y-4">
            {auditStats ? (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">{am?"ባለፉት 24 ሰዓቶች":"Last 24 hours"}</p>
                  <span className="text-xl font-black text-[#0D9488]">{auditStats.last24h}</span>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-600 mb-2">{am?"በሀብት":"By resource"}</p>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {auditStats.byResource?.slice(0, 10).map((r) => (
                      <div key={r.resource} className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-500 w-24 truncate">{r.resource}</span>
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#0D9488] rounded-full"
                            style={{ width: `${Math.min(100, Math.round(r._count._all / (auditStats.byResource[0]._count._all || 1) * 100))}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-400">{r._count._all}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-600 mb-2">{am?"በተግባር":"By action"}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {auditStats.byAction?.map((a) => (
                      <span key={a.action} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {a.action} ({a._count._all})
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : <Empty icon={Shield} message="No audit data" />}
          </div>
        </Card>
      </div>
    </div>
  );
}
