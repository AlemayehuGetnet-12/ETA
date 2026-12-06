import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardList, Plus, Search, X, Loader2, CheckCircle2, XCircle,
  RefreshCw, Calendar, Building2, User, AlertTriangle, ChevronDown,
  Pencil, Eye, ThumbsUp, ThumbsDown,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { inspectionsApi, departmentsApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, delay: d } });

const STATUS_COLORS = {
  SCHEDULED:   "#6366F1",
  IN_PROGRESS: "#D97706",
  COMPLETED:   "#0D9488",
  APPROVED:    "#059669",
  REJECTED:    "#DC2626",
  CANCELLED:   "#64748B",
};
const SEVERITY_COLORS = {
  NONE:     "#64748B",
  MINOR:    "#D97706",
  MAJOR:    "#EA580C",
  CRITICAL: "#DC2626",
};
const TYPES = ["RADIATION","ELECTRICAL","CHEMICAL","MATERIAL","PLANT","GENERAL"];
const STATUSES = ["SCHEDULED","IN_PROGRESS","COMPLETED","APPROVED","REJECTED","CANCELLED"];

// ── Schedule Inspection Modal ──────────────────────────────────
function ScheduleModal({ am, departments, currentUser, onClose, onCreated }) {
  const [form, setForm] = useState({
    type: "RADIATION", targetType: "FACILITY", targetName: "",
    departmentId: "", scheduledDate: "", notes: "", inspectorId: currentUser?.id || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = {
        type: form.type, targetType: form.targetType,
        targetName: form.targetName,
        departmentId: form.departmentId || null,
        inspectorId: form.inspectorId || null,
        scheduledDate: form.scheduledDate ? new Date(form.scheduledDate).toISOString() : null,
        notes: form.notes || null,
      };
      const r = await inspectionsApi.create(payload);
      onCreated(r.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to schedule");
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0" style={{ backgroundColor: "#0F2A4A" }}>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-teal-300" />
            <h3 className="text-sm font-bold text-white">{am ? "ኢንስፔክሽን መርሐ" : "Schedule Inspection"}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "አይነት" : "Inspection type"}</label>
              <select value={form.type} onChange={(e) => set("type", e.target.value)} className={inp}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ዒላማ አይነት" : "Target type"}</label>
              <select value={form.targetType} onChange={(e) => set("targetType", e.target.value)} className={inp}>
                {["COMPANY","FACILITY","EQUIPMENT","SITE"].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ዒላማ ስም" : "Target name"}</label>
            <input type="text" required value={form.targetName} onChange={(e) => set("targetName", e.target.value)}
              placeholder={am ? "ሕንፃ ወይም ኩባንያ ስም" : "Facility or company name"} className={inp} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መምሪያ" : "Department"}</label>
              <select value={form.departmentId} onChange={(e) => set("departmentId", e.target.value)} className={inp}>
                <option value="">{am ? "— አልተወሰነ —" : "— Unassigned —"}</option>
                {departments.filter((d) => d.type === "TECHNICAL").map((d) => (
                  <option key={d.id} value={d.id}>{d.nameEn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የተቀጠሩ ቀን" : "Scheduled date"}</label>
              <input type="datetime-local" value={form.scheduledDate} onChange={(e) => set("scheduledDate", e.target.value)} className={inp} />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ማስታወሻ" : "Notes"}</label>
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2}
              className={`${inp} resize-none`} placeholder={am ? "ተጨማሪ መረጃ" : "Additional context"} />
          </div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#0D9488" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {am ? "መርሐ" : "Schedule"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Update Inspection Drawer ───────────────────────────────────
function UpdateDrawer({ inspection, am, canApprove, onClose, onUpdated }) {
  const [form, setForm] = useState({
    status: inspection.status,
    severity: inspection.severity || "NONE",
    followUpRequired: inspection.followUpRequired || false,
    findingsEn: inspection.findingsEn || "",
    recommendationEn: inspection.recommendationEn || "",
    notes: inspection.notes || "",
    completedDate: inspection.completedDate ? inspection.completedDate.slice(0, 16) : "",
  });
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";
  const statusColor = STATUS_COLORS[form.status] || "#64748B";

  const save = async () => {
    setError(""); setLoading(true);
    try {
      const r = await inspectionsApi.update(inspection.id, {
        ...form,
        completedDate: form.completedDate ? new Date(form.completedDate).toISOString() : null,
      });
      onUpdated(r.data, am ? "ተዘምኗል" : "Updated");
    } catch (err) { setError(err.response?.data?.error || "Save failed"); setLoading(false); }
  };

  const approve = async () => {
    setError(""); setLoading(true);
    try {
      const r = await inspectionsApi.approve(inspection.id);
      onUpdated(r.data, am ? "ጸድቋል" : "Approved");
    } catch (err) { setError(err.response?.data?.error || "Approve failed"); setLoading(false); }
  };

  const reject = async () => {
    if (!rejectReason.trim()) { setError(am ? "ምክንያት ያስፈልጋል" : "Rejection reason required"); return; }
    setError(""); setLoading(true);
    try {
      const r = await inspectionsApi.reject(inspection.id, rejectReason);
      onUpdated(r.data, am ? "ተቀደዶ" : "Rejected");
    } catch (err) { setError(err.response?.data?.error || "Reject failed"); setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0" style={{ backgroundColor: statusColor }}>
          <div>
            <p className="text-sm font-bold text-white font-mono">{inspection.code}</p>
            <p className="text-[11px] text-white/70">{inspection.type} · {inspection.targetName}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black px-2 py-1 rounded" style={{ backgroundColor: "rgba(255,255,255,0.2)", color: "white" }}>{form.status}</span>
            <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ሁኔታ" : "Status"}</label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]">
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ክብደት" : "Severity"}</label>
              <select value={form.severity} onChange={(e) => set("severity", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]"
                style={{ color: SEVERITY_COLORS[form.severity] }}>
                {["NONE","MINOR","MAJOR","CRITICAL"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ተጨማሪ ክትትል" : "Follow-up req."}</label>
              <select value={form.followUpRequired ? "YES" : "NO"} onChange={(e) => set("followUpRequired", e.target.value === "YES")}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]">
                <option value="NO">No</option>
                <option value="YES">Yes</option>
              </select>
            </div>
          </div>

          {form.status === "COMPLETED" && (
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የተጠናቀቀ ቀን" : "Completed date"}</label>
              <input type="datetime-local" value={form.completedDate} onChange={(e) => set("completedDate", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]" />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ግኝቶች" : "Findings"}</label>
            <textarea value={form.findingsEn} onChange={(e) => set("findingsEn", e.target.value)} rows={3}
              placeholder={am ? "ኢንስፔክሽን ወቅት የተገኙ ነገሮች..." : "What was found during inspection..."}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488] resize-none" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ምክረ ሃሳቦች" : "Recommendations"}</label>
            <textarea value={form.recommendationEn} onChange={(e) => set("recommendationEn", e.target.value)} rows={2}
              placeholder={am ? "ሊወሰዱ የሚገባቸው እርምጃዎች..." : "Actions to be taken..."}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488] resize-none" />
          </div>

          {/* Approve / Reject section */}
          {canApprove && form.status === "COMPLETED" && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
              <p className="text-[11px] font-bold text-slate-600">{am ? "ውሳኔ" : "Decision"}</p>
              <div className="flex gap-2">
                <button type="button" onClick={approve} disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                  style={{ backgroundColor: "#059669" }}>
                  <ThumbsUp className="h-4 w-4" /> {am ? "ፈቅድ" : "Approve"}
                </button>
                <div className="flex-1 flex gap-1">
                  <input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
                    placeholder={am ? "ምክንያት" : "Reason..."}
                    className="flex-1 px-2 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-red-400" />
                  <button type="button" onClick={reject} disabled={loading}
                    className="px-3 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                    style={{ backgroundColor: "#DC2626" }}>
                    <ThumbsDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex gap-2 shrink-0">
          <button onClick={save} disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#0D9488" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {am ? "አስቀምጥ" : "Save"}
          </button>
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200">
            {am ? "ዝጋ" : "Close"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function InspectionPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { user, hasRole } = useAuth();

  const canSchedule = hasRole("SUPER_ADMIN","SYSTEM_ADMINISTRATOR","INSPECTION_COORDINATOR","SENIOR_INSPECTOR","DEPARTMENT_HEAD","DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL");
  const canApprove  = hasRole("SUPER_ADMIN","SYSTEM_ADMINISTRATOR","INSPECTION_COORDINATOR","INSPECTION_QA_OFFICER","SENIOR_INSPECTOR","DEPARTMENT_HEAD","DIRECTOR_GENERAL");

  const [inspections, setInspections] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [mine, setMine] = useState(false);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [updateTarget, setUpdateTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (mine) params.mine = "true";
      const [ins, depts] = await Promise.all([inspectionsApi.list(params), departmentsApi.list()]);
      setInspections(ins.data);
      setDepartments(depts.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, [mine]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const filtered = useMemo(() => inspections.filter((ins) =>
    (statusFilter === "ALL" || ins.status === statusFilter) &&
    (typeFilter === "ALL" || ins.type === typeFilter) &&
    (!search || ins.code?.toLowerCase().includes(search.toLowerCase()) ||
      ins.targetName?.toLowerCase().includes(search.toLowerCase()))
  ), [inspections, statusFilter, typeFilter, search]);

  const stats = useMemo(() => ({
    total: inspections.length,
    scheduled: inspections.filter((i) => i.status === "SCHEDULED").length,
    inProgress: inspections.filter((i) => i.status === "IN_PROGRESS").length,
    completed: inspections.filter((i) => ["COMPLETED","APPROVED"].includes(i.status)).length,
    critical: inspections.filter((i) => i.severity === "CRITICAL").length,
  }), [inspections]);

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
                <ClipboardList className="h-3.5 w-3.5" />
                {am ? "ቴክኒካዊ ኢንስፔክሽን" : "Technical Inspections"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`}>
                {am ? "ኢንስፔክሽን ሥራ ፍሰት" : "Inspection Workflow"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "ሰሌዳ፣ ፈፀም፣ ፈቅድ — ሙሉ ኢንስፔክሽን ዑደት" : "Schedule · Execute · Approve — full inspection lifecycle"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-white/70 cursor-pointer">
                <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} className="accent-teal-400" />
                {am ? "የእኔ ብቻ" : "Mine only"}
              </label>
              <button onClick={load} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              {canSchedule && (
                <button onClick={() => setShowCreate(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white hover:scale-[1.02] transition-all"
                  style={{ backgroundColor: "#0D9488" }}>
                  <Plus className="h-4 w-4" /> {am ? "ኢንስፔክሽን" : "Schedule"}
                </button>
              )}
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-5 gap-2 mt-6">
            {[
              { label: am ? "ጠቅላላ" : "Total",      value: stats.total,      color: "#5EEAD4" },
              { label: am ? "ሰሌዳ" : "Scheduled",   value: stats.scheduled,  color: "#A5B4FC" },
              { label: am ? "በሂደት" : "In progress", value: stats.inProgress, color: "#FCD34D" },
              { label: am ? "ተጠናቀቀ" : "Completed",  value: stats.completed,  color: "#6EE7B7" },
              { label: am ? "ወሳኝ" : "Critical",     value: stats.critical,   color: "#FCA5A5" },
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
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={am ? "በኮድ ወይም ዒላማ ፈልግ..." : "Search by code or target..."}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]">
            <option value="ALL">{am ? "ሁሉም ሁኔታዎች" : "All statuses"}</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]">
            <option value="ALL">{am ? "ሁሉም አይነቶች" : "All types"}</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <span className="text-xs text-gray-400 ml-auto">{filtered.length} {am ? "ውጤቶች" : "results"}</span>
        </div>
      </div>

      {/* Inspection cards */}
      <div className="mx-auto max-w-screen-xl px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0D9488" }} />
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((ins, i) => {
              const statusColor = STATUS_COLORS[ins.status] || "#64748B";
              const sevColor = SEVERITY_COLORS[ins.severity] || "#64748B";
              return (
                <motion.div key={ins.id} {...fade(i * 0.02)}
                  className="bg-white rounded-xl p-4 hover:shadow-md transition-all cursor-pointer flex flex-col"
                  style={{ border: "1px solid #e2e8f0", borderLeft: `3px solid ${statusColor}` }}
                  onClick={() => setUpdateTarget(ins)}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold" style={{ color: statusColor }}>{ins.code}</p>
                      <p className="text-sm font-bold truncate" style={{ color: "#0F2A4A" }}>{ins.targetName}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: statusColor }}>{ins.status}</span>
                      {ins.severity !== "NONE" && (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: sevColor }}>{ins.severity}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-400 mb-2">
                    <span className="font-semibold" style={{ color: "#0D9488" }}>{ins.type}</span>
                    <span>· {ins.targetType}</span>
                    {ins.department && <span>· {ins.department.nameEn}</span>}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-auto pt-2 border-t border-slate-100">
                    {ins.inspector && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" /> {ins.inspector.nameEn.split(" ")[0]}
                      </span>
                    )}
                    {ins.scheduledDate && (
                      <span className="flex items-center gap-1 ml-auto">
                        <Calendar className="h-3 w-3" />
                        {new Date(ins.scheduledDate).toLocaleDateString()}
                      </span>
                    )}
                    {ins.followUpRequired && (
                      <AlertTriangle className="h-3 w-3 text-amber-500" title="Follow-up required" />
                    )}
                  </div>
                </motion.div>
              );
            })}
            {!filtered.length && (
              <div className="col-span-full text-center py-16 text-gray-400">
                <ClipboardList className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am ? "ኢንስፔክሽኖች አልተገኙም" : "No inspections found"}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreate && (
          <ScheduleModal am={am} departments={departments} currentUser={user}
            onClose={() => setShowCreate(false)}
            onCreated={(ins) => { setShowCreate(false); setToast(`${am ? "ተቀጠረ" : "Scheduled"} ${ins.code}`); load(); }} />
        )}
        {updateTarget && (
          <UpdateDrawer inspection={updateTarget} am={am} canApprove={canApprove}
            onClose={() => setUpdateTarget(null)}
            onUpdated={(ins, msg) => { setUpdateTarget(null); setToast(msg); load(); }} />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[130] flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white"
            style={{ backgroundColor: "#0D9488" }}>
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
