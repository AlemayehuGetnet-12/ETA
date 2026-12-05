import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap, Award, FileBadge, Search, Loader2, CheckCircle2,
  Plus, X, RefreshCw, ChevronDown, AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { employeesApi, competenciesApi, departmentsApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, delay: d } });

const LEVEL_ORDER = ["BASIC", "INTERMEDIATE", "ADVANCED", "EXPERT"];
const LEVEL_COLORS = {
  BASIC:        { bg: "#F1F5F9", text: "#64748B", border: "#CBD5E1" },
  INTERMEDIATE: { bg: "#CCFBF1", text: "#0F766E", border: "#5EEAD4" },
  ADVANCED:     { bg: "#D1FAE5", text: "#065F46", border: "#6EE7B7" },
  EXPERT:       { bg: "#FEF3C7", text: "#92400E", border: "#FCD34D" },
};

// ── Add competency panel ───────────────────────────────────────
function AddCompetencyPanel({ employeeId, am, specializations, onAdded }) {
  const [tab, setTab] = useState("custom"); // custom | spec
  const [form, setForm] = useState({ competencyName: "", domain: "", level: "BASIC" });
  const [specForm, setSpecForm] = useState({ specializationId: "", level: "BASIC", certificationNumber: "", certifiedDate: "", expiryDate: "", issuingBody: "ETA" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submitCustom = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await competenciesApi.create({ ...form, employeeId, assessedDate: new Date().toISOString() });
      setForm({ competencyName: "", domain: "", level: "BASIC" });
      onAdded("custom");
    } catch (err) { setError(err.response?.data?.error || "Failed"); }
    finally { setLoading(false); }
  };

  const submitSpec = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await competenciesApi.assignSpecialization({
        ...specForm, employeeId,
        certifiedDate: specForm.certifiedDate ? new Date(specForm.certifiedDate).toISOString() : null,
        expiryDate: specForm.expiryDate ? new Date(specForm.expiryDate).toISOString() : null,
      });
      setSpecForm({ specializationId: "", level: "BASIC", certificationNumber: "", certifiedDate: "", expiryDate: "", issuingBody: "ETA" });
      onAdded("spec");
    } catch (err) { setError(err.response?.data?.error || "Failed"); }
    finally { setLoading(false); }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2.5">
      <div className="flex gap-1 text-[11px] font-bold">
        {[["custom", am ? "የተለየ ክህሎት" : "Custom competency"], ["spec", am ? "ስፔሻላይዜሽን" : "Specialization"]].map(([key, label]) => (
          <button key={key} type="button" onClick={() => { setTab(key); setError(""); }}
            className={cn("px-3 py-1 rounded-lg transition-colors", tab === key ? "bg-[#0D9488] text-white" : "bg-white text-slate-500 border border-slate-200")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "custom" ? (
        <form onSubmit={submitCustom} className="flex flex-wrap gap-2 items-end">
          <div className="flex-1 min-w-[150px]">
            <input type="text" required value={form.competencyName} onChange={(e) => setForm({ ...form, competencyName: e.target.value })}
              placeholder={am ? "ክህሎት ስም" : "Competency name"}
              className={inp + " text-xs py-1.5"} />
          </div>
          <div className="min-w-[110px]">
            <input type="text" required value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })}
              placeholder={am ? "ዘርፍ" : "Domain"}
              className={inp + " text-xs py-1.5"} />
          </div>
          <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}
            className={inp + " text-xs py-1.5 w-auto"}>
            {LEVEL_ORDER.map((l) => <option key={l}>{l}</option>)}
          </select>
          <button type="submit" disabled={loading}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: "#0D9488" }}>
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            {am ? "ጨምር" : "Add"}
          </button>
        </form>
      ) : (
        <form onSubmit={submitSpec} className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <select required value={specForm.specializationId} onChange={(e) => setSpecForm({ ...specForm, specializationId: e.target.value })}
              className={inp + " text-xs py-1.5 flex-1 min-w-[180px]"}>
              <option value="">{am ? "— ስፔሻላይዜሽን ምረጥ —" : "— Select specialization —"}</option>
              {specializations.map((s) => <option key={s.id} value={s.id}>{s.nameEn} ({s.domain})</option>)}
            </select>
            <select value={specForm.level} onChange={(e) => setSpecForm({ ...specForm, level: e.target.value })}
              className={inp + " text-xs py-1.5 w-auto"}>
              {LEVEL_ORDER.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <input type="text" value={specForm.certificationNumber} onChange={(e) => setSpecForm({ ...specForm, certificationNumber: e.target.value })}
              placeholder={am ? "የምስክርነት ቁጥር" : "Cert number"}
              className={inp + " text-xs py-1.5 flex-1 min-w-[120px]"} />
            <input type="date" value={specForm.certifiedDate} onChange={(e) => setSpecForm({ ...specForm, certifiedDate: e.target.value })}
              className={inp + " text-xs py-1.5 w-auto"} title="Certified date" />
            <input type="date" value={specForm.expiryDate} onChange={(e) => setSpecForm({ ...specForm, expiryDate: e.target.value })}
              className={inp + " text-xs py-1.5 w-auto"} title="Expiry date" />
          </div>
          <button type="submit" disabled={loading || !specForm.specializationId}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: "#0D9488" }}>
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileBadge className="h-3 w-3" />}
            {am ? "ሰጥ" : "Assign"}
          </button>
        </form>
      )}
      {error && <p className="text-[10px] text-red-600">{error}</p>}
    </div>
  );
}

// ── Employee competency row ────────────────────────────────────
function EmployeeRow({ employee, am, specializations, canManage, onReload }) {
  const [expanded, setExpanded] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!expanded) return;
    setLoading(true);
    try {
      const r = await competenciesApi.list(employee.id);
      setData(r.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, [employee.id, expanded]);

  useEffect(() => { load(); }, [load]);

  const expiring = data?.specializations?.filter((s) => {
    if (!s.expiryDate) return false;
    const diff = new Date(s.expiryDate) - Date.now();
    return diff > 0 && diff < 90 * 24 * 60 * 60 * 1000; // within 90 days
  });

  const totalComps = employee._count?.competencies || 0;
  const totalSpecs = data?.specializations?.length ?? 0;

  return (
    <div className="bg-white rounded-xl overflow-hidden border border-slate-200">
      <button onClick={() => setExpanded((o) => !o)}
        className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 transition-colors text-left">
        <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-white shrink-0 text-sm"
          style={{ backgroundColor: "#0D9488" }}>
          {(employee.user?.nameEn || "E")[0]}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate" style={{ color: "#0F2A4A" }}>{employee.user?.nameEn}</p>
          <p className="text-[11px] text-slate-400 truncate">{employee.titleEn || "—"} · {employee.department?.nameEn || "—"}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {expiring?.length > 0 && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 flex items-center gap-0.5">
              <AlertCircle className="h-2.5 w-2.5" /> exp soon
            </span>
          )}
          <span className="text-[10px] text-slate-500">
            {totalComps} {am ? "ክህሎቶች" : "competencies"}
          </span>
          <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", expanded && "rotate-180")} />
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-100">
            <div className="p-4 space-y-4">
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#0D9488] mx-auto" />
              ) : (
                <>
                  {/* Custom competencies */}
                  <div>
                    <p className="text-[11px] font-bold text-slate-600 mb-2 flex items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5" style={{ color: "#0D9488" }} />
                      {am ? "ክህሎቶች" : "Competencies"}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data?.competencies?.length ? data.competencies.map((c) => {
                        const lc = LEVEL_COLORS[c.level] || LEVEL_COLORS.BASIC;
                        return (
                          <span key={c.id} className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg border"
                            style={{ backgroundColor: lc.bg, color: lc.text, borderColor: lc.border }}>
                            {c.competencyName}
                            <span className="opacity-60">· {c.domain}</span>
                            <span className="font-black ml-0.5">· {c.level.slice(0, 3)}</span>
                          </span>
                        );
                      }) : <p className="text-xs text-slate-400">{am ? "ምንም ክህሎቶች የሉም" : "None recorded"}</p>}
                    </div>
                  </div>

                  {/* Specializations */}
                  <div>
                    <p className="text-[11px] font-bold text-slate-600 mb-2 flex items-center gap-1.5">
                      <FileBadge className="h-3.5 w-3.5" style={{ color: "#0D9488" }} />
                      {am ? "ቴክኒካዊ ስፔሻላይዜሽን" : "Technical specializations"} ({totalSpecs})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {data?.specializations?.length ? data.specializations.map((s) => {
                        const isExpiring = expiring?.some((e) => e.id === s.id);
                        const isExpired = s.expiryDate && new Date(s.expiryDate) < new Date();
                        return (
                          <span key={s.id} className={cn(
                            "inline-flex flex-col text-[10px] font-semibold px-2.5 py-1.5 rounded-xl border",
                            isExpired ? "bg-red-50 border-red-200 text-red-700" :
                            isExpiring ? "bg-amber-50 border-amber-200 text-amber-700" :
                            "bg-[#0D9488]/10 border-[#0D9488]/20 text-[#0F766E]"
                          )}>
                            <span>{s.specialization?.nameEn} · {s.level}</span>
                            {s.expiryDate && (
                              <span className="text-[9px] opacity-70">
                                exp {new Date(s.expiryDate).toLocaleDateString()}
                                {isExpired ? " ⚠ EXPIRED" : isExpiring ? " ⚠ soon" : ""}
                              </span>
                            )}
                          </span>
                        );
                      }) : <p className="text-xs text-slate-400">{am ? "ምንም ስፔሻላይዜሽን የሉም" : "None assigned"}</p>}
                    </div>
                  </div>

                  {/* Add panel */}
                  {canManage && (
                    <AddCompetencyPanel employeeId={employee.id} am={am} specializations={specializations}
                      onAdded={() => load()} />
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function CompetencyMatrixPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { hasRole } = useAuth();
  const canManage = hasRole("SUPER_ADMIN","SYSTEM_ADMINISTRATOR","HR_OFFICER","DEPARTMENT_HEAD","SECTION_HEAD","UNIT_COORDINATOR","DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL");

  const [employees, setEmployees] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [deptFilter, setDeptFilter] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [e, s, d] = await Promise.all([
        employeesApi.list({ status: "ACTIVE" }),
        competenciesApi.specializations(),
        departmentsApi.list(),
      ]);
      setEmployees(e.data);
      setSpecializations(s.data);
      setDepartments(d.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const domains = useMemo(() => ["", ...new Set(specializations.map((s) => s.domain))], [specializations]);

  const filtered = useMemo(() => employees.filter((e) =>
    (!deptFilter || e.departmentId === deptFilter) &&
    (!search || e.user?.nameEn?.toLowerCase().includes(search.toLowerCase()) ||
      e.employeeId?.toLowerCase().includes(search.toLowerCase()) ||
      e.titleEn?.toLowerCase().includes(search.toLowerCase()))
  ), [employees, deptFilter, search]);

  const filteredSpecs = useMemo(() =>
    domainFilter ? specializations.filter((s) => s.domain === domainFilter) : specializations,
  [specializations, domainFilter]);

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#D97706,transparent 50%),radial-gradient(ellipse at 80% 20%,#6366F1,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-xl">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(99,102,241,0.2)", color: "#A5B4FC", border: "1px solid rgba(99,102,241,0.35)" }}>
                <GraduationCap className="h-3.5 w-3.5" />
                {am ? "የክህሎት ማትሪክስ" : "Competency Matrix"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`}>
                {am ? "ክህሎቶች እና ምስክርነቶች" : "Competencies & Certifications"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "ሠራተኛ-ደረጃ ክህሎቶች፣ ቴክኒካዊ ስፔሻላይዜሽን፣ ምስክርነቶች" : "Per-employee skills, technical specializations, expiring certifications"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={load} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
            </div>
          </motion.div>

          {/* Specialization catalogue summary */}
          <div className="mt-5 flex flex-wrap gap-2">
            {domains.filter(Boolean).map((d) => {
              const count = specializations.filter((s) => s.domain === d).length;
              return (
                <button key={d} onClick={() => setDomainFilter((f) => f === d ? "" : d)}
                  className={cn("text-[10px] font-bold px-3 py-1 rounded-full border transition-colors",
                    domainFilter === d ? "bg-white text-[#0F2A4A] border-white" : "bg-white/10 text-white/70 border-white/20 hover:bg-white/20")}>
                  {d} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-xl px-6 py-2.5 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={am ? "ሠራተኛ ፈልግ..." : "Search employees..."}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]" />
          </div>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]">
            <option value="">{am ? "ሁሉም መምሪያዎች" : "All departments"}</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
          </select>
          <span className="text-xs text-gray-400 ml-auto">{filtered.length} {am ? "ሠራተኞች" : "employees"}</span>
        </div>
      </div>

      {/* Employee rows */}
      <div className="mx-auto max-w-screen-xl px-6 py-8 space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0D9488" }} />
          </div>
        ) : filtered.length ? (
          filtered.map((emp, i) => (
            <motion.div key={emp.id} {...fade(i * 0.015)}>
              <EmployeeRow employee={emp} am={am} specializations={filteredSpecs} canManage={canManage} onReload={load} />
            </motion.div>
          ))
        ) : (
          <div className="text-center py-16 text-gray-400">
            <GraduationCap className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">{am ? "ሠራተኞች አልተገኙም" : "No employees found"}</p>
          </div>
        )}
      </div>
    </div>
  );
}
