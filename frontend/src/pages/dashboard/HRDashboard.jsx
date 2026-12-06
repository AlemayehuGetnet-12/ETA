/**
 * HR Officer Dashboard — employee stats, department distribution,
 * employment type breakdown, expiring certifications.
 */
import { useEffect, useState } from "react";
import { Loader2, Users, Building2, GraduationCap, AlertCircle, Bell, FileBadge } from "lucide-react";
import { dashboardApi, notificationsApi, competenciesApi } from "@/lib/api";
import { StatCard, SectionHeader, Card, NotifRow, Empty, ProgressBar, StatusPill } from "./widgets";
import { Link } from "react-router-dom";

const EMPLOYMENT_COLORS = { PERMANENT: "#0D9488", CONTRACT: "#D97706", TEMPORARY: "#6366F1" };
const STATUS_COLORS = { ACTIVE: "#059669", ON_LEAVE: "#D97706", TRANSFERRED: "#6366F1", RETIRED: "#64748B", TERMINATED: "#DC2626" };

export default function HRDashboard({ am, user }) {
  const [data, setData] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [notifs, setNotifs] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.hrStats(),
      notificationsApi.list({ unreadOnly: "true", limit: 6 }),
      competenciesApi.specializations(),
    ]).then(([d, n, s]) => {
      setData(d);
      setNotifs(n.data);
      setSpecs(s.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-10 w-10 animate-spin text-[#0D9488]" /></div>;
  if (!data) return null;

  const { employees, departments } = data;
  const active      = employees.filter((e) => e.status === "ACTIVE").length;
  const onLeave     = employees.filter((e) => e.status === "ON_LEAVE").length;
  const terminated  = employees.filter((e) => e.status === "TERMINATED").length;
  const permanent   = employees.filter((e) => e.employmentType === "PERMANENT").length;
  const contract    = employees.filter((e) => e.employmentType === "CONTRACT").length;
  const temporary   = employees.filter((e) => e.employmentType === "TEMPORARY").length;
  const unread = notifs?.unreadCount || 0;

  // Dept with most employees
  const deptCounts = departments.map((d) => ({ ...d, count: employees.filter((e) => e.departmentId === d.id).length }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="p-6 space-y-8 max-w-screen-xl mx-auto">
      <div>
        <h1 className={`text-2xl font-black text-[#0F2A4A] ${am ? "font-ethiopic" : ""}`}>
          {am ? `ሰላም፣ ${user?.nameAm || user?.nameEn}` : `Welcome, ${user?.nameEn}`}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">{am ? "የሰው ሀብት ዳሽቦርድ" : "Human Resources Overview"}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users}      label={am?"ሁሉም":"Total employees"} value={employees.length} color="#0D9488" linkTo="/admin/employees" delay={0}    />
        <StatCard icon={Users}      label={am?"ንቁ":"Active"}           value={active}            color="#059669" delay={0.05} />
        <StatCard icon={Users}      label={am?"በእረፍት":"On leave"}       value={onLeave}           color="#D97706" delay={0.1}  />
        <StatCard icon={Building2}  label={am?"መምሪያዎች":"Departments"}    value={departments.length} color="#0F2A4A" linkTo="/admin/departments" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Department distribution */}
        <Card className="lg:col-span-2">
          <div className="p-4 border-b border-slate-100">
            <SectionHeader title={am?"በመምሪያ ስርጭት":"Staff by Department"} icon={Building2} action="Configure" actionTo="/admin/departments" />
          </div>
          <div className="p-4 space-y-3 max-h-72 overflow-y-auto">
            {deptCounts.filter((d) => d.count > 0).map((d) => (
              <div key={d.id} className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-500 w-14 shrink-0 truncate">{d.code}</span>
                <div className="flex-1">
                  <ProgressBar value={d.count} max={deptCounts[0]?.count || 1}
                    color={d.type === "TECHNICAL" ? "#0D9488" : "#0F2A4A"}
                    label={d.nameEn.length > 30 ? d.nameEn.slice(0, 30) + "…" : d.nameEn} />
                </div>
                <span className="text-[10px] text-slate-400 w-8 text-right">{d.count}</span>
              </div>
            ))}
            {!deptCounts.filter((d) => d.count > 0).length && <Empty icon={Building2} message="No staff assigned to departments" />}
          </div>
        </Card>

        {/* Employment breakdown + notifications */}
        <div className="space-y-4">
          <Card>
            <div className="p-4 border-b border-slate-100">
              <SectionHeader title={am?"የቅጥር አይነቶች":"Employment Types"} icon={Users} />
            </div>
            <div className="p-4 space-y-3">
              {[
                { label: "PERMANENT", value: permanent, color: "#0D9488" },
                { label: "CONTRACT",  value: contract,  color: "#D97706" },
                { label: "TEMPORARY", value: temporary, color: "#6366F1" },
              ].map((e) => (
                <div key={e.label} className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: e.color }} />
                  <span className="text-xs text-slate-600 flex-1">{e.label}</span>
                  <span className="text-sm font-black" style={{ color: e.color }}>{e.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="p-4 border-b border-slate-100">
              <SectionHeader title={am?`ማሳወቂያዎች (${unread})`:`Notifications (${unread})`} icon={Bell} action="All" actionTo="/notifications" />
            </div>
            <div className="max-h-48 overflow-y-auto">
              {notifs?.notifications?.slice(0, 5).map((n) => <NotifRow key={n.id} notif={n} />)}
              {!notifs?.notifications?.length && <Empty icon={Bell} message="All caught up" />}
            </div>
          </Card>
        </div>
      </div>

      {/* Specializations */}
      <Card>
        <div className="p-4 border-b border-slate-100">
          <SectionHeader title={am?"ቴክኒካዊ ስፔሻላይዜሽን ካታሎግ":"Technical Specialization Catalogue"} icon={GraduationCap} action="Matrix" actionTo="/competencies" />
        </div>
        <div className="p-4 flex flex-wrap gap-2">
          {specs.map((s) => (
            <span key={s.id} className="text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-[#0D9488]/10 text-[#0F766E] border border-[#0D9488]/20">
              {s.nameEn} <span className="text-slate-400">· {s.domain}</span>
            </span>
          ))}
          {!specs.length && <p className="text-xs text-slate-400">{am?"ስፔሻላይዜሽን የሉም":"No specializations seeded"}</p>}
        </div>
      </Card>

      {/* Recent employees */}
      <Card>
        <div className="p-4 border-b border-slate-100">
          <SectionHeader title={am?"ቅርብ ሠራተኞች":"Recent Employees"} icon={Users} action="All employees" actionTo="/admin/employees" />
        </div>
        <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {employees.slice(0, 10).map((e) => (
            <div key={e.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0"
                style={{ backgroundColor: STATUS_COLORS[e.status] || "#64748B" }}>
                {(e.user?.nameEn || "E")[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate text-slate-800">{e.user?.nameEn}</p>
                <p className="text-[10px] text-slate-400 truncate">{e.titleEn || "—"} · {e.department?.nameEn || "—"}</p>
              </div>
              <div className="shrink-0 flex gap-1">
                <StatusPill status={e.status} />
              </div>
            </div>
          ))}
          {!employees.length && <Empty icon={Users} message="No employees" />}
        </div>
      </Card>
    </div>
  );
}
