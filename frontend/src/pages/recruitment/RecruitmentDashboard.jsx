/**
 * RecruitmentDashboard — overview stats + vacancy management table.
 * Roles: HR Officer full control, Department Manager can see/decide their dept vacancies.
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase, Plus, Search, Eye, CheckCircle, XCircle, Send,
  Clock, Users, RefreshCw, Loader2, ChevronRight, AlertCircle,
  ToggleRight, Archive,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { jobVacanciesApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay: d } });

const STATUS_META = {
  DRAFT:            { label: "Draft",            bg: "#F1F5F9", text: "#64748B" },
  PENDING_APPROVAL: { label: "Pending Approval", bg: "#FEF9C3", text: "#854D0E" },
  CHANGES_REQUESTED:{ label: "Changes Requested",bg: "#FEF3C7", text: "#92400E" },
  APPROVED:         { label: "Approved",          bg: "#CCFBF1", text: "#0F766E" },
  PUBLISHED:        { label: "Published / Open",  bg: "#DCFCE7", text: "#15803D" },
  CLOSED:           { label: "Closed",            bg: "#F1F5F9", text: "#374151" },
};
function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META.DRAFT;
  return (
    <span className="text-[9px] font-black px-2 py-0.5 rounded-full whitespace-nowrap"
      style={{ backgroundColor: m.bg, color: m.text }}>{m.label}</span>
  );
}

export default function RecruitmentDashboard() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();

  const isHR  = hasRole("SUPER_ADMIN","SYSTEM_ADMINISTRATOR","HR_OFFICER","DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL");
  const isMgr = hasRole("DEPARTMENT_HEAD","DEPUTY_DEPARTMENT_HEAD","SUPER_ADMIN","DIRECTOR_GENERAL");

  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [toast, setToast]         = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await jobVacanciesApi.list(); setVacancies(r.data); }
    catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const stats = useMemo(() => ({
    total:   vacancies.length,
    open:    vacancies.filter((v) => v.status === "PUBLISHED").length,
    pending: vacancies.filter((v) => v.status === "PENDING_APPROVAL").length,
    applicants: vacancies.reduce((s, v) => s + (v._count?.applicants || 0), 0),
  }), [vacancies]);

  const filtered = useMemo(() => vacancies.filter((v) =>
    (statusFilter === "ALL" || v.status === statusFilter) &&
    (!search || v.titleEn.toLowerCase().includes(search.toLowerCase()) || v.referenceCode.toLowerCase().includes(search.toLowerCase()))
  ), [vacancies, statusFilter, search]);

  const handleAction = async (action, v) => {
    try {
      if (action === "submit")  await jobVacanciesApi.submit(v.id);
      if (action === "publish") await jobVacanciesApi.publish(v.id);
      if (action === "close")   await jobVacanciesApi.close(v.id);
      setToast(am ? "ተዘምኗል" : `${action} successful`);
      load();
    } catch (err) { setToast(err.response?.data?.error || "Action failed"); }
  };

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#D97706,transparent 50%),radial-gradient(ellipse at 80% 20%,#0D9488,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-xl">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(217,119,6,0.2)", color: "#FCD34D", border: "1px solid rgba(217,119,6,0.35)" }}>
                <Briefcase className="h-3.5 w-3.5" />
                {am ? "ምልምላ አስተዳደር" : "Recruitment Management"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-1 ${am ? "font-ethiopic" : ""}`}>
                {am ? "ቅጥር ዳሽቦርድ" : "Recruitment Dashboard"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "ቦታዎች፣ አመልካቾች፣ ቃለ-ምልልሶች፣ ቅጥር" : "Vacancies · Applicants · Interviews · Onboarding"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={load} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              {isHR && (
                <button onClick={() => navigate("/recruitment/new")}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white hover:scale-[1.02] transition-all"
                  style={{ backgroundColor: "#D97706" }}>
                  <Plus className="h-4 w-4" /> {am ? "አዲስ ቦታ" : "New Vacancy"}
                </button>
              )}
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mt-6">
            {[
              { label: am?"ጠቅላላ ቦታዎች":"Total Vacancies",  value: stats.total,      color: "#5EEAD4" },
              { label: am?"ክፍት ቦታዎች":"Open / Published",  value: stats.open,       color: "#6EE7B7" },
              { label: am?"ጸድቅ ይጠብቃሉ":"Pending Approval", value: stats.pending,    color: "#FCD34D" },
              { label: am?"አመልካቾች":"Total Applicants",     value: stats.applicants, color: "#A5B4FC" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl px-3 py-2.5" style={{ backgroundColor: "rgba(255,255,255,0.08)" }}>
                <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[9px] text-white/50 uppercase tracking-wide">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-xl px-6 py-2.5 flex flex-wrap items-center gap-2">
          <div className="flex gap-1 overflow-x-auto">
            {["ALL", ...Object.keys(STATUS_META)].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={cn("px-3 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors",
                  statusFilter === s ? "text-white" : "text-slate-500 hover:bg-slate-100")}
                style={statusFilter === s ? { backgroundColor: s === "ALL" ? "#0F2A4A" : STATUS_META[s].text } : undefined}>
                {s === "ALL" ? (am ? "ሁሉም" : "All") : STATUS_META[s].label}
              </button>
            ))}
          </div>
          <div className="relative ml-auto min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={am ? "ርዕስ ወይም ኮድ ፈልግ..." : "Search title or reference..."}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706]" />
          </div>
        </div>
      </div>

      {/* Vacancy table */}
      <div className="mx-auto max-w-screen-xl px-6 py-8 space-y-2">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#D97706]" /></div>
        ) : filtered.map((v, i) => (
          <motion.div key={v.id} {...fade(i * 0.02)}
            className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 hover:shadow-md transition-all"
            style={{ borderLeft: "3px solid " + (STATUS_META[v.status]?.text || "#64748B") }}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <p className="text-sm font-bold text-[#0F2A4A] truncate">{v.titleEn}</p>
                <StatusBadge status={v.status} />
              </div>
              <p className="text-[11px] text-slate-400">
                {v.referenceCode} · {v.locationType} · {v.employmentType}
                {v.department && ` · ${v.department.nameEn}`}
                {v.deadline && ` · Deadline: ${new Date(v.deadline).toLocaleDateString()}`}
              </p>
              <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500">
                <span className="flex items-center gap-1"><Users className="h-3 w-3" />{v._count?.applicants || 0} applicants</span>
                {v.openPositions > 1 && <span>{v.openPositions} positions</span>}
                {v.approvals?.[0] && (
                  <span className="flex items-center gap-1 text-amber-600 italic">
                    <AlertCircle className="h-3 w-3" />{v.approvals[0].action}: {v.approvals[0].comment?.slice(0, 40)}
                  </span>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1 shrink-0">
              <Link to={`/recruitment/${v.id}`}
                className="p-2 rounded-lg text-slate-400 hover:text-[#D97706] hover:bg-amber-50 transition-colors" title="View">
                <Eye className="h-4 w-4" />
              </Link>
              {isHR && v.status === "DRAFT" && (
                <button onClick={() => handleAction("submit", v)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700">
                  <Send className="h-3 w-3" />{am ? "አስገብ" : "Submit"}
                </button>
              )}
              {isMgr && v.status === "PENDING_APPROVAL" && v.managerId === user?.id && (
                <Link to={`/recruitment/${v.id}/review`}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white bg-amber-600 hover:bg-amber-700">
                  <Clock className="h-3 w-3" />{am ? "ወስን" : "Review"}
                </Link>
              )}
              {isHR && v.status === "APPROVED" && (
                <button onClick={() => handleAction("publish", v)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white bg-green-600 hover:bg-green-700">
                  <ToggleRight className="h-3 w-3" />{am ? "አሳትም" : "Publish"}
                </button>
              )}
              {isHR && v.status === "PUBLISHED" && (
                <button onClick={() => handleAction("close", v)}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors" title="Close">
                  <Archive className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        ))}
        {!filtered.length && (
          <div className="text-center py-16 text-gray-400">
            <Briefcase className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">{am ? "ቦታዎች አልተገኙም" : "No vacancies found"}</p>
            {isHR && (
              <button onClick={() => navigate("/recruitment/new")}
                className="mt-3 text-sm font-bold text-[#D97706] hover:underline">
                + {am ? "ሪስ ቦታ ፍጠር" : "Create the first vacancy"}
              </button>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[130] flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white"
            style={{ backgroundColor: "#D97706" }}>
            <CheckCircle className="h-4 w-4" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
