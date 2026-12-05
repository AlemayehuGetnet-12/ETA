import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Layers, Plus, Pencil, X, Loader2, CheckCircle2, Power,
  RefreshCw, Users as UsersIcon, Network, MapPin, ChevronRight, ChevronDown,
  ShieldCheck, Eye, EyeOff,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { departmentsApi, employeesApi, orgApi } from "@/lib/api";import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, delay: d } });

const MAX_SLOTS = 24;
const TYPE_COLORS = { TECHNICAL: "#0D9488", SUPPORT: "#0F2A4A" };

// ── Create / Edit Department Modal ─────────────────────────────
function DeptFormModal({ am, dept, employees, orgUnits, onClose, onSaved }) {
  const isEdit = !!dept;
  const [form, setForm] = useState({
    code: dept?.code || "",
    nameEn: dept?.nameEn || "",
    nameAm: dept?.nameAm || "",
    type: dept?.type || "SUPPORT",
    description: dept?.description || "",
    sortOrder: dept?.sortOrder ?? 99,
    legacyOrgUnitSlug: dept?.legacyOrgUnitSlug || "",
    headEmployeeId: dept?.headId || "",
    isActive: dept?.isActive ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const input = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = {
        nameEn: form.nameEn, nameAm: form.nameAm, type: form.type,
        description: form.description || null, sortOrder: Number(form.sortOrder) || 0,
        legacyOrgUnitSlug: form.legacyOrgUnitSlug || null,
        headEmployeeId: form.headEmployeeId || null,
        isActive: form.isActive,
      };
      if (isEdit) {
        await departmentsApi.update(dept.id, payload);
      } else {
        await departmentsApi.create({ ...payload, code: form.code });
      }
      onSaved(isEdit ? (am ? "መምሪያ ተዘመነ" : "Department updated") : (am ? "መምሪያ ተፈጠረ" : "Department created"));
    } catch (err) {
      const detail = err.response?.data?.issues?.map((i) => i.message).join("; ");
      setError(detail || err.response?.data?.error || "Save failed");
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
            <Building2 className="h-4 w-4" style={{ color: "#5EEAD4" }} />
            <h3 className={`text-sm font-bold text-white ${am ? "font-ethiopic" : ""}`}>
              {isEdit ? (am ? "መምሪያ አስተካክር" : "Edit Department") : (am ? "አዲስ መምሪያ" : "New Department")}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ኮድ" : "Code"}</label>
              <input type="text" required disabled={isEdit} value={form.code}
                onChange={(e) => set("code", e.target.value.toUpperCase())} placeholder="e.g. ELECT"
                className={`${input} disabled:bg-slate-50 disabled:text-slate-400`} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "አይነት" : "Type"}</label>
              <select value={form.type} onChange={(e) => set("type", e.target.value)} className={input}>
                <option value="TECHNICAL">TECHNICAL</option>
                <option value="SUPPORT">SUPPORT</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (እንግሊዝኛ)" : "Name (English)"}</label>
              <input type="text" required value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} className={input} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (አማርኛ)" : "Name (Amharic)"}</label>
              <input type="text" required value={form.nameAm} onChange={(e) => set("nameAm", e.target.value)} className={`${input} font-ethiopic`} />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መግለጫ" : "Description"}</label>
            <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2}
              className={`${input} resize-none`} placeholder={am ? "አጭር መግለጫ" : "Short description"} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ተከታት ቅደም ተከተል" : "Sort order"}</label>
              <input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={input} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ኃላፊ" : "Department head"}</label>
              <select value={form.headEmployeeId} onChange={(e) => set("headEmployeeId", e.target.value)} className={input}>
                <option value="">{am ? "— የለም —" : "— None —"}</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.user?.nameEn} ({emp.employeeId})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {am ? "ወደ የተቋም ዩኒት አገናኝ (OrgUnit)" : "OrgUnit mapping (legacy unit page)"}
            </label>
            <select value={form.legacyOrgUnitSlug} onChange={(e) => set("legacyOrgUnitSlug", e.target.value)} className={input}>
              <option value="">{am ? "— አልተገናኘም —" : "— Not mapped —"}</option>
              {orgUnits.map((u) => (
                <option key={u.id} value={u.slug}>{u.nameEn} (/{u.slug})</option>
              ))}
            </select>
            <p className="text-[10px] text-slate-400 mt-1">
              {am ? "የሕዝብ ዩኒት ገጹ ከዚህ መምሪያ ጋር ይገናኛል" : "Maps the public unit workspace page to this department"}
            </p>
          </div>

          {isEdit && (
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="accent-[#0D9488]" />
              {am ? "ንቁ" : "Active"}
            </label>
          )}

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

// ── Structure node (recursive section/unit/team) ──────────────
function StructureNode({ node, kind, am, onAddChild, depth = 0 }) {
  const [open, setOpen] = useState(depth < 1);
  const childKind = { section: "unit", unit: "team", team: null }[kind];
  const label = { section: am ? "ሴክሽን" : "Section", unit: am ? "ዩኒት" : "Unit", team: am ? "ቡድን" : "Team" }[kind];

  return (
    <div className="border-l-2 border-slate-200 pl-3 ml-1">
      <div className="flex items-center gap-2 py-1.5">
        <button onClick={() => setOpen((o) => !o)} disabled={!node.children?.length && !childKind}
          className="flex items-center gap-1.5 text-xs font-bold" style={{ color: "#0F2A4A" }}>
          {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          <Layers className="h-3.5 w-3.5" style={{ color: TYPE_COLORS.TECHNICAL }} />
          {node.nameEn}
        </button>
        <span className="text-[9px] font-mono text-slate-400">{node.code}</span>
        <span className="text-[9px] text-slate-400">{label}</span>
        {childKind && (
          <button onClick={() => onAddChild(kind, node)}
            className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#0D9488]/10 text-[#0F766E] hover:bg-[#0D9488]/20">
            + {childKind}
          </button>
        )}
      </div>
      {open && node.children?.map((c) => (
        <StructureNode key={c.id} node={c} kind={childKind} am={am} onAddChild={onAddChild} depth={depth + 1} />
      ))}
    </div>
  );
}

// ── Add sub-structure modal ───────────────────────────────────
function AddNodeModal({ am, parentKind, parentNode, onClose, onAdded }) {
  const childKind = { department: "section", section: "unit", unit: "team" }[parentKind];
  const childLabel = { section: am ? "ሴክሽን" : "section", unit: am ? "ዩኒት" : "unit", team: am ? "ቡድን" : "team" }[childKind];
  const [form, setForm] = useState({ code: "", nameEn: "", nameAm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const input = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const childKind = { department: "section", section: "unit", unit: "team" }[parentKind];
      const parentField = { section: "departmentId", unit: "sectionId", team: "unitId" }[childKind];
      await departmentsApi.createSub(childKind + "s", { ...form, [parentField]: parentNode.id });
      onAdded();
    } catch (err) {
      setError(err.response?.data?.error || "Failed");
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl bg-white">
        <div className="px-5 py-4 flex items-center justify-between" style={{ backgroundColor: "#0F2A4A" }}>
          <h3 className="text-sm font-bold text-white">{am ? `አዲስ ${childLabel} ጨምር` : `Add ${childLabel}`}</h3>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <p className="text-[11px] text-slate-500">Under: <span className="font-bold">{parentNode.nameEn}</span></p>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">Code</label>
            <input type="text" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={input} placeholder="e.g. SEC-01" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (እንግሊዝኛ)" : "Name (English)"}</label>
            <input type="text" required value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className={input} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (አማርኛ)" : "Name (Amharic)"}</label>
            <input type="text" required value={form.nameAm} onChange={(e) => setForm({ ...form, nameAm: e.target.value })} className={`${input} font-ethiopic`} />
          </div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60" style={{ backgroundColor: "#0D9488" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {am ? "ጨምር" : "Add"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Department detail drawer with structure ───────────────────
function DeptDetailDrawer({ dept, am, onClose, onEdit, onAddSub, onStructureChanged }) {
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => {
    departmentsApi.get(dept.id).then((r) => setDetail(r.data)).catch(() => {});
  }, [dept.id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { onStructureChanged && load(); }, [onStructureChanged]);

  const color = TYPE_COLORS[dept.type] || "#0F2A4A";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0 text-white" style={{ backgroundColor: color }}>
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4" style={{ color: "#5EEAD4" }} />
              <p className="text-sm font-bold">{dept.nameEn}</p>
              <span className="text-[9px] font-black px-1.5 py-0.5 rounded" style={{ backgroundColor: "rgba(255,255,255,0.2)" }}>{dept.type}</span>
            </div>
            <p className={`text-[11px] text-white/70 mt-0.5 ${am ? "font-ethiopic" : ""}`}>
              {dept.nameAm} · <span className="font-mono">{dept.code}</span>
              {dept.legacyOrgUnitSlug && <span className="ml-1">· → /units/{dept.legacyOrgUnitSlug}</span>}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {!detail ? <Loader2 className="h-8 w-8 animate-spin mx-auto my-10 text-[#0D9488]" /> : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: am ? "ሴክሽኖች" : "Sections", value: detail._count?.sections ?? 0 },
                  { label: am ? "ሠራተኞች" : "Employees", value: detail._count?.employees ?? 0 },
                  { label: am ? "ሥራዎች" : "Workflows", value: detail._count?.workflows ?? 0 },
                  { label: am ? "ባዕላት" : "Vacancies", value: detail._count?.vacancies ?? 0 },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-center">
                    <p className="text-lg font-black" style={{ color: "#0F2A4A" }}>{s.value}</p>
                    <p className="text-[9px] text-slate-500 uppercase tracking-wide">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Head */}
              {dept.head?.user && (
                <p className="text-xs flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                  <ShieldCheck className="h-4 w-4 shrink-0" style={{ color }} />
                  <span className="font-bold" style={{ color: "#0F2A4A" }}>{dept.head.user.nameEn}</span>
                  <span className="text-slate-400">— {am ? "የመምሪያ ኃላፊ" : "department head"} ({dept.head.employeeId})</span>
                </p>
              )}

              {/* Structure tree */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                    <Network className="h-3.5 w-3.5" style={{ color }} />
                    {am ? "የተቋም መዋቅር" : "Structure"}
                  </p>
                  <button onClick={() => onAddSub("department", dept)}
                    className="text-[10px] font-bold px-2.5 py-1 rounded-lg text-white" style={{ backgroundColor: "#0D9488" }}>
                    + {am ? "ሴክሽን" : "section"}
                  </button>
                </div>
                {detail.sections?.length ? (
                  <div className="space-y-1">
                    {detail.sections.map((s) => (
                      <StructureNode key={s.id} node={s} kind="section" am={am}
                        onAddChild={(kind, node) => onAddSub(kind, node)} />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">{am ? "እስካሁን ሴክሽኖች አልተዘጋጁም" : "No sections configured yet"}</p>
                )}
              </div>

              {/* Employees preview */}
              {detail.employees?.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                    <UsersIcon className="h-3.5 w-3.5" style={{ color }} /> {am ? "ሠራተኞች" : "Employees"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {detail.employees.slice(0, 12).map((e2) => (
                      <span key={e2.id} className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-slate-100 text-slate-600">
                        {e2.employeeId}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex gap-2 shrink-0">
          <button onClick={() => onEdit(dept)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white" style={{ backgroundColor: "#0D9488" }}>
            <Pencil className="h-4 w-4" /> {am ? "አስተካክር" : "Edit"}
          </button>
          <button onClick={onClose} className="px-5 py-2.5 rounded-xl font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200">
            {am ? "ዝጋ" : "Close"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Page ──────────────────────────────────────────────
export default function DepartmentConfigPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { hasRole } = useAuth();
  const canManage = hasRole("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPUTY_DIRECTOR_GENERAL");

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [orgUnits, setOrgUnits] = useState([]);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [formDept, setFormDept] = useState(null);   // null | {} | dept
  const [detailDept, setDetailDept] = useState(null);
  const [addNode, setAddNode] = useState(null);     // { parentKind, parentNode }
  const [structureBump, setStructureBump] = useState(0);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, e, u] = await Promise.all([departmentsApi.list(), employeesApi.list(), orgApi.list()]);
      setDepartments(d.data);
      setEmployees(e.data);
      setOrgUnits(u.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const activeDepts = departments.filter((d) => d.isActive);
  const slotsUsed = activeDepts.length;
  const canCreate = canManage && slotsUsed < MAX_SLOTS;

  const filtered = useMemo(() => departments.filter((d) => typeFilter === "ALL" || d.type === typeFilter), [departments, typeFilter]);

  const handleAddNode = async (kind, node) => {
    // kind is the PARENT kind
    setDetailDept(null);
    setAddNode({ parentKind: kind, parentNode: node });
  };

  return (
    <div className="min-h-full bg-[#F8FAFC]">

      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#0D9488,transparent 50%),radial-gradient(ellipse at 80% 20%,#0F766E,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#5EEAD4", border: "1px solid rgba(13,148,136,0.35)" }}>
                <Building2 className="h-3.5 w-3.5" />
                {am ? "የመምሪያ ውቅር" : "Department Configuration"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`}>
                {am ? "24 መምሪያዎች" : "24-Department Structure"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "5 ቴክኒካዊ + 19 የድጋፍ መምሪያዎች — ሴክሽን፣ ዩኒትና ቡድን መዋቅር" : "5 technical + 19 support departments with section/unit/team structure"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Slot meter */}
              <div className="text-right">
                <p className="text-2xl font-black" style={{ color: slotsUsed >= MAX_SLOTS ? "#fca5a5" : "#5EEAD4" }}>
                  {slotsUsed}/{MAX_SLOTS}
                </p>
                <p className="text-[10px] text-white/50 uppercase tracking-wide">{am ? "የተያዙ ቦታዎች" : "slots used"}</p>
              </div>
              <button onClick={load} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }} title="Refresh">
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              {canCreate ? (
                <button onClick={() => setFormDept({})}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02]" style={{ backgroundColor: "#0D9488" }}>
                  <Plus className="h-4 w-4" /> {am ? "መምሪያ" : "Department"}
                </button>
              ) : canManage ? (
                <span className="text-[10px] text-white/40 max-w-[140px] text-right">
                  {am ? "ሁሉም 24 ቦታዎች ተያዋቸዋል — አንድን ማጥፋት ያስፈልጋል" : "All 24 slots used — deactivate one to add"}
                </span>
              ) : null}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Type filter */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-lg px-6 py-2.5 flex items-center gap-2">
          {["ALL", "TECHNICAL", "SUPPORT"].map((t) => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={cn("px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors",
                typeFilter === t ? "text-white" : "text-slate-500 hover:bg-slate-100")}
              style={typeFilter === t ? { backgroundColor: TYPE_COLORS[t] || "#0F2A4A" } : undefined}>
              {t === "ALL" ? (am ? "ሁሉም" : "All") : t}
            </button>
          ))}
          <span className="ml-auto text-xs text-gray-400">{filtered.length} {am ? "መዝገቦች" : "records"}</span>
        </div>
      </div>

      {/* 24-slot grid */}
      <div className="mx-auto max-w-screen-lg px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0D9488" }} />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((d, i) => {
              const color = TYPE_COLORS[d.type] || "#64748B";
              const mapped = !!d.legacyOrgUnitSlug;
              return (
                <motion.div key={d.id} {...fade(i * 0.02)}
                  onClick={() => setDetailDept(d)}
                  className={cn("bg-white rounded-xl p-4 hover:shadow-md transition-all cursor-pointer flex flex-col",
                    !d.isActive && "opacity-50")}
                  style={{ border: "1px solid #e2e8f0", borderTop: `3px solid ${color}` }}>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: "#0F2A4A" }}>{d.nameEn}</p>
                      <p className={`text-[11px] text-slate-500 truncate ${am ? "font-ethiopic" : ""}`}>{d.nameAm}</p>
                    </div>
                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded text-white shrink-0" style={{ backgroundColor: color }}>
                      {d.type === "TECHNICAL" ? "TECH" : "SUP"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-2.5">
                    <span className="font-mono font-semibold" style={{ color }}>{d.code}</span>
                    <span>·</span>
                    <span>{d._count?.sections ?? 0} {am ? "ሴክሽኖች" : "sections"}</span>
                    <span>·</span>
                    <span>{d._count?.employees ?? 0} {am ? "ሠራተኞች" : "staff"}</span>
                  </div>
                  <div className="mt-auto flex items-center gap-1.5">
                    {mapped && (
                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#0D9488]/10 text-[#0F766E] truncate">
                        /{d.legacyOrgUnitSlug}
                      </span>
                    )}
                    {d.head?.user && (
                      <span className="text-[9px] text-slate-400 truncate ml-auto">👤 {d.head.user.nameEn.split(" ")[0]}</span>
                    )}
                    {canManage && (
                      <div className="flex gap-0.5 ml-auto shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setFormDept(d)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#0D9488] hover:bg-[#0D9488]/10 transition-colors" title={am ? "አስተካክር" : "Edit"}>
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={async () => {
                          if (!window.confirm(am ? "ይህ መምሪያ ይጠፋል?" : `Deactivate ${d.code}?`)) return;
                          try {
                            await departmentsApi.delete(d.id);
                            setToast(am ? "ተጥፏል" : "Deactivated");
                            load();
                          } catch (err) { setToast(err.response?.data?.error || "Failed"); }
                        }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors" title={am ? "አጥፋ" : "Deactivate"}>
                          <Power className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {formDept !== null && (
          <DeptFormModal am={am} dept={formDept.code ? formDept : null} employees={employees} orgUnits={orgUnits}
            onClose={() => setFormDept(null)}
            onSaved={(msg) => { setFormDept(null); setToast(msg); load(); }} />
        )}
        {detailDept && (
          <DeptDetailDrawer dept={detailDept} am={am}
            onClose={() => setDetailDept(null)}
            onEdit={(d) => { setDetailDept(null); setFormDept(d); }}
            onAddSub={(kind, node) => { setDetailDept(null); setAddNode({ parentKind: kind, parentNode: node }); }}
            onStructureChanged={structureBump} />
        )}
        {addNode && (
          <AddNodeModal am={am} parentKind={addNode.parentKind} parentNode={addNode.parentNode}
            onClose={() => setAddNode(null)}
            onAdded={() => { setAddNode(null); setToast(am ? "ታከለ" : "Added"); setStructureBump((b) => b + 1); load(); }} />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[130] flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white"
            style={{ backgroundColor: "#0D9488" }}>
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
