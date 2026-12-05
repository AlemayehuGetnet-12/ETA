/**
 * Inspector Dashboard — my assigned inspections, severity breakdown,
 * upcoming schedule, competency summary.
 */
import { useEffect, useState } from "react";
import { Loader2, ClipboardList, AlertCircle, Calendar, GraduationCap, Bell } from "lucide-react";
import { inspectionsApi, competenciesApi, notificationsApi } from "@/lib/api";
import { StatCard, SectionHeader, Card, InspectionRow, NotifRow, Empty, StatusPill } from "./widgets";

const SEVERITY_COLORS = { NONE: "#64748B", MINOR: "#D97706", MAJOR: "#EA580C", CRITICAL: "#DC2626" };

export default function InspectorDashboard({ am, user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      inspectionsApi.list({ mine: "true" }),
      notificationsApi.list({ unreadOnly: "true", limit: 8 }),
    ]).then(([ins, notifs]) => {
      setData({ inspections: ins.data, notifications: notifs.data });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-[#0D9488]" /></div>;
  if (!data) return null;

  const { inspections, notifications } = data;
  const scheduled   = inspections.filter((i) => i.status === "SCHEDULED");
  const inProgress  = inspections.filter((i) => i.status === "IN_PROGRESS");
  const completed   = inspections.filter((i) => ["COMPLETED","APPROVED"].includes(i.status));
  const critical    = inspections.filter((i) => i.severity === "CRITICAL");
  const upcoming    = [...scheduled].sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));
  const unread = notifications.unreadCount || 0;

  const bySeverity = ["NONE","MINOR","MAJOR","CRITICAL"].map((s) => ({
    s, count: inspections.filter((i) => i.severity === s).length,
  })).filter((x) => x.count > 0);

  return (
    <div className="p-6 space-y-8 max-w-screen-xl mx-auto">
      <div>
        <h1 className={`text-2xl font-black text-[#0F2A4A] ${am ? "font-ethiopic" : ""}`}>
          {am ? `ሰላም፣ ${user?.nameAm || user?.nameEn}` : `Welcome, ${user?.nameEn}`}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">{am ? "ኢንስፔክተር ዳሽቦርድ — የተሰጡ ኢንስፔክሽኖቼ" : "Inspector Dashboard — my assigned inspections"}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={ClipboardList} label={am?"ሰሌዳ":"Scheduled"}   value={scheduled.length}  color="#6366F1" linkTo="/inspections" delay={0}    />
        <StatCard icon={ClipboardList} label={am?"በሂደት":"In progress"} value={inProgress.length} color="#D97706" linkTo="/inspections" delay={0.05} />
        <StatCard icon={ClipboardList} label={am?"ተጠናቀቀ":"Completed"}  value={completed.length}  color="#059669" linkTo="/inspections" delay={0.1}  />
        <StatCard icon={AlertCircle}  label={am?"ወሳኝ":"Critical"}      value={critical.length}   color="#DC2626" linkTo="/inspections" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming schedule */}
        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"መጪ ኢንስፔክሽኖች":"Upcoming Schedule"} icon={Calendar} action="All" actionTo="/inspections" />
          </div>
          <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
            {upcoming.slice(0, 8).map((ins) => (
              <div key={ins.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold font-mono text-[#6366F1]">{ins.code}</p>
                  <p className="text-xs text-slate-700 truncate">{ins.targetName}</p>
                  <p className="text-[10px] text-slate-400">{ins.type} · {ins.targetType}</p>
                </div>
                <div className="text-right shrink-0">
                  <StatusPill status={ins.status} />
                  {ins.scheduledDate && (
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1 justify-end">
                      <Calendar className="h-3 w-3" />
                      {new Date(ins.scheduledDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {!upcoming.length && <Empty icon={Calendar} message={am?"መጪ ኢንስፔክሽኖች የሉም":"No upcoming inspections"} />}
          </div>
        </Card>

        {/* Severity breakdown + notifications */}
        <div className="space-y-4">
          <Card>
            <div className="p-4 border-b border-slate-100">
              <SectionHeader title={am?"ክብደት ክፍፍል":"Severity Breakdown"} icon={AlertCircle} color="#DC2626" />
            </div>
            <div className="p-4 space-y-3">
              {bySeverity.length ? bySeverity.map(({ s, count }) => (
                <div key={s} className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: SEVERITY_COLORS[s] }} />
                  <span className="text-xs text-slate-600 flex-1">{s}</span>
                  <span className="text-sm font-black" style={{ color: SEVERITY_COLORS[s] }}>{count}</span>
                </div>
              )) : <p className="text-xs text-slate-400 text-center py-4">{am?"ወሳኝ ያልሆነ":"All clear"}</p>}
            </div>
          </Card>

          <Card>
            <div className="p-4 border-b border-slate-100">
              <SectionHeader title={am?`ማሳወቂያዎች (${unread})`:`Notifications (${unread})`} icon={Bell} />
            </div>
            <div className="max-h-48 overflow-y-auto">
              {notifications.notifications?.slice(0, 5).map((n) => <NotifRow key={n.id} notif={n} />)}
              {!notifications.notifications?.length && <Empty icon={Bell} message={am?"ሁሉም ተነበዋል":"All caught up"} />}
            </div>
          </Card>
        </div>
      </div>

      {/* All my inspections */}
      <Card>
        <div className="p-4 border-b border-slate-100">
          <SectionHeader title={am?"ሁሉም የእኔ ኢንስፔክሽኖች":"All My Inspections"} icon={ClipboardList} action="Open workflow" actionTo="/inspections" />
        </div>
        <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto">
          {inspections.map((ins) => <InspectionRow key={ins.id} ins={ins} />)}
          {!inspections.length && <Empty icon={ClipboardList} message={am?"ምንም አልተሰጠዎትም":"No inspections assigned to you"} />}
        </div>
      </Card>
    </div>
  );
}
