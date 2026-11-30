import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users as UsersIcon, UserPlus, Search, Trash2, Pencil, X, Loader2,
  CheckCircle2, BadgeCheck, Building2, Phone, Award, ArrowLeftRight,
  Briefcase, RefreshCw, GraduationCap, FileBadge, UserCircle2,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { employeesApi, departmentsApi, rolesApi, competenciesApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial:{ opacity:0, y:14 }, animate:{ opacity:1, y:0 }, transition:{ duration:0.35, delay:d } });

const STATUS_COLORS = {
  ACTIVE: "#0D9488", ON_LEAVE: "#D97706", TRANSFERRED: "#6366F1",
  RETIRED: "#64748B", TERMINATED: "#DC2626",
};
const LEVEL_COLORS = {
  BASIC: "#94A3B8", INTERMEDIATE: "#0D9488", ADVANCED: "#059669", EXPERT: "#D97706",
};

const employmentTypes = ["PERMANENT", "CONTRACT", "TEMPORARY"];
const statuses = ["ACTIVE", "ON_LEAVE", "TRANSFERRED", "RETIRED", "TERMINATED"];

// ── Create Employee Modal ──────────────────────────────────────
function CreateEmployeeModal({ am, departments, roles, onClose, onCreated }) {
  const [mode, setMode] = useState("new"); // new | link
  const [userId, setUserId] = useState("");
  const [form, setForm] = useState({
    email: "", password: "", nameEn: "", nameAm: "", roleCode: "EMPLOYEE",
    employeeId: "", titleEn: "", phoneNumber: "", employmentType: "PERMANENT",
    departmentId: "", hireDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      let payload;
      if (mode === "link") {
        payload = { userId, titleEn: form.titleEn, phoneNumber: form.phoneNumber, employmentType: form.employmentType, departmentId: form.departmentId || null };
      } else {
        const { roleCode, employeeId, hireDate, ...common } = form;
        payload = {
          ...common,
          newAccount: { email: form.email, password: form.password, nameEn: form.nameEn, nameAm: form.nameAm, roleCodes: [roleCode] },
          employeeId: employeeId || undefined,
          hireDate: hireDate ? new Date(hireDate).toISOString() : null,
          departmentId: form.departmentId || null,
        };
      }
      const r = await employeesApi.create(payload);
      onCreated(r.data);
    } catch (err) {
      const detail = err.response?.data?.issues?.map((i) => i.message).join("; ");
      setError(detail || err.response?.data?.error || "Failed to create employee");
    } finally { setLoading(false); }
  };

  const input = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0"
          style={{ backgroundColor: "#0F2A4A", borderBottom: "1px solid rgba(13,148,136,0.2)" }}>
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" style={{ color: "#5EEAD4" }} />
            <h3 className={`text-sm font-bold text-white ${am ? "font-ethiopic" : ""}`}>
              {am ? "አዲስ ሠራተኛ መዝገብ" : "Register Employee"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-3.5 overflow-y-auto">
          {/* Mode switch */}
          <div className="flex rounded-xl overflow-hidden border border-slate-200 text-[11px] font-bold">
            <button type="button" onClick={() => setMode("new")}
              className={cn("flex-1 py-2 transition-colors", mode === "new" ? "bg-[#0D9488] text-white" : "bg-white text-slate-500")}>
              {am ? "አዲስ መለያ + ሠራተኛ" : "New account + employee"}
            </button>
            <button type="button" onClick={() => setMode("link")}
              className={cn("flex-1 py-2 transition-colors", mode === "link" ? "bg-[#0D9488] text-white" : "bg-white text-slate-500")}>
              {am ? "ያለውን ተጠቃሚ አገናኝ" : "Link existing user"}
            </button>
          </div>

          {mode === "link" ? (
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">
                {am ? "የተጠቃሚ መለያ (ID)" : "User ID (userId)"}
              </label>
              <input type="text" required value={userId} onChange={(e) => setUserId(e.target.value)}
                placeholder="cuid from /admin/users"
                className={input} />
              <p className="text-[10px] text-slate-400 mt-1">
                {am ? "የተጠቃሚው መለያ ከአንድ ሠራተኛ ጋር አልተያያዙም መሆን አለበት" : "The user must not already be linked to an employee record"}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (እንግሊዝኛ)" : "Name (English)"}</label>
                  <input type="text" required value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} className={input} placeholder="Abebe Kebede" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (አማርኛ)" : "Name (Amharic)"}</label>
                  <input type="text" required value={form.nameAm} onChange={(e) => set("nameAm", e.target.value)} className={`${input} ${am ? "font-ethiopic" : ""}`} placeholder="አበበ ከበደ" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ኢሜይል" : "Email"}</label>
                  <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className={input} placeholder="user@eta.gov.et" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የመግቢያ ቃል (ቢያንስ 8)" : "Password (min 8)"}</label>
                  <input type="password" required minLength={8} value={form.password} onChange={(e) => set("password", e.target.value)} className={input} placeholder="••••••••" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ሚና" : "Role"}</label>
                  <select value={form.roleCode} onChange={(e) => set("roleCode", e.target.value)} className={input}>
                    {roles.filter((r) => r.code !== "SUPER_ADMIN").map((r) => (
                      <option key={r.id} value={r.code}>{r.nameEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የቀጥሮ ቀን" : "Hire date"}</label>
                  <input type="date" value={form.hireDate} onChange={(e) => set("hireDate", e.target.value)} className={input} />
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የሥራ ርዕስ" : "Job title"}</label>
              <input type="text" value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} className={input} placeholder="Senior Inspector" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስልክ ቁጥር" : "Phone"}</label>
              <input type="tel" value={form.phoneNumber} onChange={(e) => set("phoneNumber", e.target.value)} className={input} placeholder="+251..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የቅጥር ዓይነት" : "Employment type"}</label>
              <select value={form.employmentType} onChange={(e) => set("employmentType", e.target.value)} className={input}>
                {employmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መምሪያ" : "Department"}</label>
              <select value={form.departmentId} onChange={(e) => set("departmentId", e.target.value)} className={input}>
                <option value="">{am ? "— አልተመደበም —" : "— Not assigned —"}</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
              </select>
            </div>
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#0D9488" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            {am ? "መዝገብ" : "Register"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Edit Employee Modal ───────────────────────────────────────
function EditEmployeeModal({ employee, am, departments, employees, onClose, onSaved }) {
  const [form, setForm] = useState({
    titleEn: employee.titleEn || "",
    phoneNumber: employee.phoneNumber || "",
    employmentType: employee.employmentType || "PERMANENT",
    status: employee.status || "ACTIVE",
    departmentId: employee.departmentId || "",
    supervisorId: employee.supervisorId || "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const input = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await employeesApi.update(employee.id, {
        ...form,
        departmentId: form.departmentId || null,
        supervisorId: form.supervisorId || null,
      });
      onSaved(am ? "ተዘመነ" : "Employee updated");
    } catch (err) {
      const detail = err.response?.data?.issues?.map((i) => i.message).join("; ");
      setError(detail || err.response?.data?.error || "Update failed");
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0"
          style={{ backgroundColor: "#0F2A4A" }}>
          <div className="flex items-center gap-2">
            <Pencil className="h-4 w-4" style={{ color: "#5EEAD4" }} />
            <h3 className="text-sm font-bold text-white">
              {employee.user?.nameEn} <span className="text-white/50 text-[11px] font-mono">{employee.employeeId}</span>
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የሥራ ርዕስ" : "Job title"}</label>
              <input type="text" value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} className={input} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስልክ" : "Phone"}</label>
              <input type="tel" value={form.phoneNumber} onChange={(e) => set("phoneNumber", e.target.value)} className={input} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የቅጥር ዓይነት" : "Employment"}</label>
              <select value={form.employmentType} onChange={(e) => set("employmentType", e.target.value)} className={input}>
                {employmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ሁኔታ" : "Status"}</label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className={input}>
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መምሪያ" : "Department"}</label>
            <select value={form.departmentId} onChange={(e) => set("departmentId", e.target.value)} className={input}>
              <option value="">{am ? "— አልተመደበም —" : "— Not assigned —"}</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
            </select>
            {form.departmentId !== (employee.departmentId || "") && (
              <p className="text-[10px] text-amber-600 mt-1">
                {am ? "የመምሪያ ለውጥ የሽግግር ታሪክ ይመዘግባል" : "Department change will be recorded in the transfer history"}
              </p>
            )}
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ቆጣሪ" : "Supervisor"}</label>
            <select value={form.supervisorId} onChange={(e) => set("supervisorId", e.target.value)} className={input}>
              <option value="">{am ? "— የለም —" : "— None —"}</option>
              {employees.filter((e2) => e2.id !== employee.id).map((e2) => (
                <option key={e2.id} value={e2.id}>
                  {e2.user?.nameEn} ({e2.employeeId})
                </option>
              ))}
            </select>
          </div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#0D9488" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {am ? "አስቀምጥ" : "Save"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Add Competency form ───────────────────────────────────────
function AddCompetencyForm({ employeeId, am, onAdded }) {
  const [form, setForm] = useState({ competencyName: "", domain: "", level: "BASIC" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await competenciesApi.create({ ...form, employeeId, assessedDate: new Date().toISOString() });
      setForm({ competencyName: "", domain: "", level: "BASIC" });
      onAdded();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add");
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2 items-end">
      <div className="flex-1 min-w-[140px]">
        <input type="text" required value={form.competencyName} onChange={(e) => setForm({ ...form, competencyName: e.target.value })}
          placeholder={am ? "የክህሎት ስም" : "Competency name"}
          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0D9488]" />
      </div>
      <div className="min-w-[110px]">
        <input type="text" required value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })}
          placeholder={am ? "ዘርፍ" : "Domain"}
          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0D9488]" />
      </div>
      <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}
        className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0D9488]">
        {["BASIC", "INTERMEDIATE", "ADVANCED", "EXPERT"].map((l) => <option key={l}>{l}</option>)}
      </select>
      <button type="submit" disabled={loading}
        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white disabled:opacity-60"
        style={{ backgroundColor: "#0D9488" }}>
        {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Award className="h-3 w-3" />}
        {am ? "ጨምር" : "Add"}
      </button>
      {error && <p className="text-[10px] text-red-600 w-full">{error}</p>}
    </form>
  );
}

// ── Employee Detail Drawer ────────────────────────────────────
function EmployeeDetailDrawer({ employee, am, onClose, onEdit }) {
  const [detail, setDetail] = useState(null);
  const [comps, setComps] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    employeesApi.get(employee.id).then((r) => setDetail(r.data)).catch(() => {});
    competenciesApi.list(employee.id).then((r) => { setComps(r.data.competencies); setSpecs(r.data.specializations); }).catch(() => {});
  }, [employee.id, reloadKey]);

  const statusColor = STATUS_COLORS[detail?.status || employee.status] || "#64748B";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0 text-white"
          style={{ backgroundColor: "#0F2A4A" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-black shrink-0"
              style={{ backgroundColor: statusColor }}>
              {(detail?.user?.nameEn || employee.user?.nameEn || "E")[0]}
            </div>
            <div>
              <p className="text-sm font-bold">{detail?.user?.nameEn || employee.user?.nameEn}</p>
              <p className={`text-[11px] text-white/60 ${am ? "font-ethiopic" : ""}`}>
                {detail?.user?.nameAm} · <span className="font-mono">{employee.employeeId}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {!detail ? (
            <Loader2 className="h-8 w-8 animate-spin mx-auto my-10 text-[#0D9488]" />
          ) : (
            <>
              {/* Facts grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { icon: Briefcase, label: am ? "የሥራ ርዕስ" : "Title", value: detail.titleEn || "—" },
                  { icon: Building2, label: am ? "መምሪያ" : "Department", value: detail.department?.nameEn || "—" },
                  { icon: Phone, label: am ? "ስልክ" : "Phone", value: detail.phoneNumber || "—" },
                  { icon: BadgeCheck, label: am ? "የቅጥር ዓይነት" : "Employment", value: detail.employmentType },
                  { icon: UserCircle2, label: am ? "ቆጣሪ" : "Supervisor", value: detail.supervisor?.user?.nameEn || "—" },
                  { icon: CheckCircle2, label: am ? "ሁኔታ" : "Status", value: detail.status, color: statusColor },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-slate-400">
                      <Icon className="h-3 w-3" /> {label}
                    </p>
                    <p className="text-xs font-semibold mt-1 truncate" style={{ color: color || "#0F2A4A" }}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Subordinates */}
              {detail.subordinates?.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-slate-600 mb-1.5">{am ? "የታች ሠራተኞች" : "Reports to this employee"}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {detail.subordinates.map((s) => (
                      <span key={s.id} className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-slate-100 text-slate-600">
                        {s.user?.nameEn} ({s.employeeId})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Transfer history */}
              {detail.transferHistory?.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                    <ArrowLeftRight className="h-3.5 w-3.5" style={{ color: "#0D9488" }} />
                    {am ? "የሽግግር ታሪክ" : "Transfer history"}
                  </p>
                  <div className="space-y-1.5">
                    {detail.transferHistory.map((t) => (
                      <div key={t.id} className="text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-600">
                        {new Date(t.transferDate).toLocaleDateString()} — {am ? "የመምሪያ ለውጥ" : "department change"}
                        (ID: {(t.fromDepartmentId || "—").slice(-6)} → {(t.toDepartmentId || "—").slice(-6)})
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Competencies */}
              <div>
                <p className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5" style={{ color: "#0D9488" }} />
                  {am ? "ክህሎቶች" : "Competencies"}
                  {comps && <span className="text-slate-400 font-normal">({comps.length})</span>}
                </p>
                {comps === null ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                  <>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {comps.map((c) => (
                        <span key={c.id} className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-1 rounded-lg border"
                          style={{ borderColor: LEVEL_COLORS[c.level], color: LEVEL_COLORS[c.level], backgroundColor: `${LEVEL_COLORS[c.level]}11` }}>
                          {c.competencyName} · {c.domain} · {c.level}
                        </span>
                      ))}
                      {!comps.length && <p className="text-xs text-slate-400">{am ? "አልተመዘገበም" : "None recorded"}</p>}
                    </div>
                    <AddCompetencyForm employeeId={employee.id} am={am}
                      onAdded={() => setReloadKey((k) => k + 1)} />
                  </>
                )}
              </div>

              {/* Specializations */}
              {specs?.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                    <FileBadge className="h-3.5 w-3.5" style={{ color: "#0D9488" }} />
                    {am ? "ቴክኒካዊ ስፔሻላይዜሽን" : "Technical specializations"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {specs.map((s) => (
                      <span key={s.id} className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-[#0D9488]/10 text-[#0F766E] border border-[#0D9488]/20">
                        {s.specialization?.nameEn} · {s.level}
                        {s.expiryDate && <span className="text-slate-400"> · exp {new Date(s.expiryDate).toLocaleDateString()}</span>}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex gap-2 shrink-0">
          <button onClick={() => onEdit(employee)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white"
            style={{ backgroundColor: "#0D9488" }}>
            <Pencil className="h-4 w-4" /> {am ? "አስተካክር" : "Edit"}
          </button>
          <button onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200">
            {am ? "ዝጋ" : "Close"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Page ──────────────────────────────────────────────
export default function EmployeeManagementPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { hasRole } = useAuth();
  const canManage = hasRole("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "HR_OFFICER", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPUTY_DIRECTOR_GENERAL");

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [e, d, r] = await Promise.all([
        employeesApi.list(),
        departmentsApi.list(),
        rolesApi.list(),
      ]);
      setEmployees(e.data);
      setDepartments(d.data);
      setRoles(r.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const filtered = useMemo(() => employees.filter((e) =>
    (!deptFilter || e.departmentId === deptFilter) &&
    (!statusFilter || e.status === statusFilter) &&
    (!search ||
      e.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
      e.user?.nameEn?.toLowerCase().includes(search.toLowerCase()) ||
      e.user?.nameAm?.includes(search) ||
      e.titleEn?.toLowerCase().includes(search.toLowerCase()))
  ), [employees, deptFilter, statusFilter, search]);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter((e) => e.status === "ACTIVE").length,
    onLeave: employees.filter((e) => e.status === "ON_LEAVE").length,
    byDept: deptFilter ? employees.filter((e) => e.departmentId === deptFilter).length : null,
  }), [employees, deptFilter]);

  const handleDeactivate = async (e) => {
    if (!window.confirm(`${am ? "ይህ ሠራተኛ ይቋረጣል (መዝገቡ ይቆያል)?" : "Deactivate this employee? (record is kept)"} ${e.user?.nameEn}`)) return;
    try {
      await employeesApi.delete(e.id);
      setToast(am ? "ሠራተኛ ተቋርጧል" : "Employee deactivated");
      load();
    } catch (err) {
      setToast(err.response?.data?.error || "Failed");
    }
  };

  const selectCls = "px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]";

  return (
    <div className="min-h-full bg-[#F8FAFC]">

      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#059669,transparent 50%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(5,150,105,0.2)", color: "#6EE7B7", border: "1px solid rgba(5,150,105,0.35)" }}>
                <UsersIcon className="h-3.5 w-3.5" />
                {am ? "የሰው ሀብት" : "Human Resources"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`}>
                {am ? "የሠራተኞች አስተዳደር" : "Employee Management"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "ተጠቃሚ መለያዎችን ሳይነኩ የተቋም ሠራተኞችን ይያዙ" : "Institutional staff records, separate from login accounts"}
              </p>
            </div>
            {canManage && (
              <div className="flex items-center gap-2">
                <button onClick={load} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }} title="Refresh">
                  <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                </button>
                <button onClick={() => setShowCreate(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: "#059669" }}>
                  <UserPlus className="h-4 w-4" />
                  {am ? "አዲስ ሠራተኛ" : "New Employee"}
                </button>
              </div>
            )}
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6 max-w-md">
            {[
              { label: am ? "ጠቅላላ" : "Total", value: stats.total, color: "#5EEAD4" },
              { label: am ? "ንቁ" : "Active", value: stats.active, color: "#6EE7B7" },
              { label: am ? "በእረፍት" : "On leave", value: stats.onLeave, color: "#FCD34D" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl px-3 py-2.5" style={{ backgroundColor: "rgba(255,255,255,0.08)" }}>
                <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[10px] text-white/60 uppercase tracking-wide">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-lg px-6 py-2.5 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={am ? "በመለያ፣ ስም ወይም ርዕስ ይፈልጉ..." : "Search by ID, name or title..."}
              className={`w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488] ${am ? "font-ethiopic" : ""}`} />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className={selectCls}>
            <option value="">{am ? "ሁሉም መምሪያዎች" : "All departments"}</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectCls}>
            <option value="">{am ? "ሁሉም ሁኔታዎች" : "All statuses"}</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <span className="text-xs text-gray-400 whitespace-nowrap">{filtered.length} {am ? "ተጠቃሚዎች" : "records"}</span>
        </div>
      </div>

      {/* Employee rows */}
      <div className="mx-auto max-w-screen-lg px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0D9488" }} />
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((e, i) => {
              const color = STATUS_COLORS[e.status] || "#64748B";
              return (
                <motion.div key={e.id} {...fade(i * 0.02)}
                  onClick={() => setDetailTarget(e)}
                  className="bg-white rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-all cursor-pointer"
                  style={{ border: "1px solid #e2e8f0", borderLeft: `3px solid ${color}` }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black text-white shrink-0"
                    style={{ backgroundColor: color }}>
                    {(e.user?.nameEn || "E")[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold truncate" style={{ color: "#0F2A4A" }}>{e.user?.nameEn}</p>
                      <span className="text-[9px] font-mono text-slate-400">{e.employeeId}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {e.titleEn || "—"}{e.department ? ` · ${e.department.nameEn}` : ""}
                      {e._count?.competencies ? ` · ${e._count.competencies} ${am ? "ክህሎቶች" : "competencies"}` : ""}
                    </p>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-1 rounded-full text-white whitespace-nowrap shrink-0" style={{ backgroundColor: color }}>
                    {e.status}
                  </span>
                  {canManage && (
                    <div className="flex items-center gap-1 shrink-0" onClick={(ev) => ev.stopPropagation()}>
                      <button onClick={() => setEditTarget(e)}
                        className="p-2 rounded-lg text-slate-400 hover:text-[#0D9488] hover:bg-[#0D9488]/10 transition-colors"
                        title={am ? "አስተካክር" : "Edit"}>
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {e.status !== "TERMINATED" && (
                        <button onClick={() => handleDeactivate(e)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                          title={am ? "አቋርጥ" : "Deactivate"}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
            {!filtered.length && (
              <div className="text-center py-16 text-gray-400">
                <UsersIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am ? "ሠራተኞች አልተገኙም" : "No employees found"}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreate && (
          <CreateEmployeeModal am={am} departments={departments} roles={roles}
            onClose={() => setShowCreate(false)}
            onCreated={(e) => { setShowCreate(false); setToast(`${am ? "ተመዝግቧል" : "Registered"} ${e.employeeId}`); load(); }} />
        )}
        {editTarget && (
          <EditEmployeeModal employee={editTarget} am={am} departments={departments} employees={employees}
            onClose={() => setEditTarget(null)}
            onSaved={(msg) => { setEditTarget(null); setToast(msg); load(); }} />
        )}
        {detailTarget && (
          <EmployeeDetailDrawer employee={detailTarget} am={am}
            onClose={() => setDetailTarget(null)}
            onEdit={(e) => { setDetailTarget(null); setEditTarget(e); }} />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[130] flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white"
            style={{ backgroundColor: "#059669" }}>
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
