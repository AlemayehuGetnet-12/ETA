/**
 * Department Head Dashboard — department KPIs, tasks, reports, staff.
 */
import { useEffect, useState } from "react";
import { Loader2, CheckSquare, FileText, Users, ClipboardList, Bell } from "lucide-react";
import { tasksApi, reportsApi, employeesApi, inspectionsApi, notificationsApi } from "@/lib/api";
import { StatCard, SectionHeader, Card, TaskRow, InspectionRow, NotifRow, Empty, StatusPill } from "./widgets";
import { Link } from "react-router-dom";

export default function DeptHeadDashboard({ am, user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      tasksApi.list(),
      reportsApi.list(),
      employeesApi.list({ status: "ACTIVE" }),
      inspectionsApi.list(),
      notificationsApi.list({ unreadOnly: "true", limit: 8 }),
    ]).then(([tasks, reports, emps, ins, notifs]) => {
      setData({ tasks: tasks.data, reports: reports.data, employees: emps.data, inspections: ins.data, notifications: notifs.data });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-[#0D9488]" /></div>;
  if (!data) return null;

  const { tasks, reports, employees, inspections, notifications } = data;
  const pendingTasks  = tasks.filter((t) => t.status === "PENDING").length;
  const reviewTasks   = tasks.filter((t) => t.status === "REVIEW").length;
  const draftReports  = reports.filter((r) => r.status === "DRAFT").length;
  const unread = notifications.unreadCount || 0;

  return (
    <div className="p-6 space-y-8 max-w-screen-xl mx-auto">
      <div>
        <h1 className={`text-2xl font-black text-[#0F2A4A] ${am ? "font-ethiopic" : ""}`}>
          {am ? `ሰላም፣ ${user?.nameAm || user?.nameEn}` : `Welcome, ${user?.nameEn}`}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">{am ? "የመምሪያ ኃላፊ ዳሽቦርድ" : "Department Head Overview"}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={CheckSquare}  label={am?"ሥራዎች":"Tasks"}             value={tasks.length}        color="#D97706" sub={`${pendingTasks} pending`}      linkTo="/units/eta" delay={0}    />
        <StatCard icon={FileText}     label={am?"ሪፖርቶች":"Reports"}           value={reports.length}      color="#059669" sub={`${draftReports} drafts`}       delay={0.05} />
        <StatCard icon={Users}        label={am?"ሠራተኞች":"Staff"}             value={employees.length}    color="#0D9488" linkTo="/admin/employees"            delay={0.1}  />
        <StatCard icon={ClipboardList} label={am?"ኢንስፔክሽኖች":"Inspections"} value={inspections.length}  color="#6366F1" linkTo="/inspections"               delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Tasks */}
        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"ቅርብ ሥራዎች":"Recent Tasks"} icon={CheckSquare} color="#D97706" action="All tasks" actionTo="/units/eta" />
          </div>
          <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
            {tasks.slice(0, 10).map((t) => <TaskRow key={t.id} task={t} />)}
            {!tasks.length && <Empty icon={CheckSquare} message={am?"ሥራዎች የሉም":"No tasks yet"} />}
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?`ማሳወቂያዎች (${unread})`:`Notifications (${unread})`} icon={Bell} action="All" actionTo="/notifications" />
          </div>
          <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
            {notifications.notifications?.slice(0, 7).map((n) => <NotifRow key={n.id} notif={n} />)}
            {!notifications.notifications?.length && <Empty icon={Bell} message={am?"ሁሉም ተነበዋል":"All caught up"} />}
          </div>
        </Card>
      </div>

      {/* Reports + Inspections */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"ሪፖርቶች":"Reports"} icon={FileText} color="#059669" action="View" actionTo="/units/eta" />
          </div>
          <div className="p-3 space-y-1 max-h-56 overflow-y-auto">
            {reports.slice(0, 8).map((r) => (
              <div key={r.id} className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-50">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate text-slate-800">{r.titleEn}</p>
                  <p className="text-[10px] text-slate-400">{r.type}</p>
                </div>
                <StatusPill status={r.status} />
              </div>
            ))}
            {!reports.length && <Empty icon={FileText} message={am?"ሪፖርቶች የሉም":"No reports"} />}
          </div>
        </Card>

        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"ቅርብ ኢንስፔክሽኖች":"Inspections"} icon={ClipboardList} color="#6366F1" action="All" actionTo="/inspections" />
          </div>
          <div className="divide-y divide-slate-50 max-h-56 overflow-y-auto">
            {inspections.slice(0, 6).map((ins) => <InspectionRow key={ins.id} ins={ins} />)}
            {!inspections.length && <Empty icon={ClipboardList} message={am?"ኢንስፔክሽኖች የሉም":"No inspections"} />}
          </div>
        </Card>
      </div>
    </div>
  );
}
