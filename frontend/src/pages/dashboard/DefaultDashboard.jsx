/**
 * Default Employee Dashboard — my tasks, my notifications,
 * org links, quick actions.
 */
import { useEffect, useState } from "react";
import { Loader2, CheckSquare, Bell, Network, Users, FileText, ClipboardList } from "lucide-react";
import { tasksApi, notificationsApi, reportsApi } from "@/lib/api";
import { StatCard, SectionHeader, Card, TaskRow, NotifRow, Empty, StatusPill } from "./widgets";
import { Link } from "react-router-dom";

export default function DefaultDashboard({ am, user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      tasksApi.list({ mine: "true" }),
      notificationsApi.list({ limit: 10 }),
      reportsApi.list({ mine: "true" }),
    ]).then(([tasks, notifs, reports]) => {
      setData({ tasks: tasks.data, notifications: notifs.data, reports: reports.data });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-[#0D9488]" /></div>;
  if (!data) return null;

  const { tasks, notifications, reports } = data;
  const unread = notifications.unreadCount || 0;
  const pending = tasks.filter((t) => t.status === "PENDING").length;

  const QUICK_LINKS = [
    { to: "/org-chart",    icon: Network,      labelEn: "Org Chart",     labelAm: "ድርጅት ቻርት",  color: "#0D9488" },
    { to: "/directory",    icon: Users,        labelEn: "Staff Directory",labelAm: "ሠራተኞች ዝርዝር", color: "#0F2A4A" },
    { to: "/inspections",  icon: ClipboardList, labelEn: "Inspections",  labelAm: "ኢንስፔክሽኖች",   color: "#6366F1" },
    { to: "/competencies", icon: CheckSquare,  labelEn: "My Skills",     labelAm: "ክህሎቶቼ",       color: "#D97706" },
  ];

  return (
    <div className="p-6 space-y-8 max-w-screen-xl mx-auto">
      <div>
        <h1 className={`text-2xl font-black text-[#0F2A4A] ${am ? "font-ethiopic" : ""}`}>
          {am ? `ሰላም፣ ${user?.nameAm || user?.nameEn}` : `Welcome, ${user?.nameEn}`}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">{am ? "ETA የስራ ፕላትፎርም" : "ETA Enterprise Platform"}</p>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {QUICK_LINKS.map((q, i) => (
          <StatCard key={q.to} icon={q.icon} label={am ? q.labelAm : q.labelEn} value="" color={q.color} linkTo={q.to} delay={i * 0.05} />
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={CheckSquare} label={am?"የእኔ ሥራዎች":"My tasks"}        value={tasks.length}   color="#D97706" sub={`${pending} pending`}  delay={0}    />
        <StatCard icon={FileText}    label={am?"ሪፖርቶቼ":"My reports"}           value={reports.length} color="#059669"                           delay={0.05} />
        <StatCard icon={Bell}        label={am?"ያልተነበቡ ማሳወቂያ":"Unread notifs"} value={unread}        color="#6366F1"                           delay={0.1}  />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My tasks */}
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"የእኔ ሥራዎች":"My Tasks"} icon={CheckSquare} color="#D97706" />
          </div>
          <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
            {tasks.slice(0, 8).map((t) => <TaskRow key={t.id} task={t} />)}
            {!tasks.length && <Empty icon={CheckSquare} message={am?"ምንም ሥራ አልተሰጠዎትም":"No tasks assigned to you"} />}
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?`ማሳወቂያዎች (${unread})`:`Notifications (${unread})`} icon={Bell} action="All" actionTo="/notifications" />
          </div>
          <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
            {notifications.notifications?.slice(0, 8).map((n) => <NotifRow key={n.id} notif={n} />)}
            {!notifications.notifications?.length && <Empty icon={Bell} message={am?"ሁሉም ተነበዋል":"All caught up"} />}
          </div>
        </Card>
      </div>

      {/* My reports */}
      {reports.length > 0 && (
        <Card>
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"ሪፖርቶቼ":"My Reports"} icon={FileText} color="#059669" />
          </div>
          <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {reports.slice(0, 8).map((r) => (
              <div key={r.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate text-slate-800">{r.titleEn}</p>
                  <p className="text-[10px] text-slate-400">{r.type}</p>
                </div>
                <StatusPill status={r.status} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
