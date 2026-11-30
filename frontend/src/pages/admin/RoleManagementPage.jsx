import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, ShieldCheck, Plus, Search, Trash2, Pencil, X, Loader2,
  CheckCircle2, KeyRound, Lock, RefreshCw, ChevronDown, Users as UsersIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { rolesApi, permissionsApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial:{ opacity:0, y:14 }, animate:{ opacity:1, y:0 }, transition:{ duration:0.35, delay:d } });

const CATEGORY_COLORS = {
  SYSTEM_ADMIN:   "#DC2626",
  EXECUTIVE:      "#D97706",
  DEPT_MGMT:      "#0F2A4A",
  TECHNICAL:      "#0D9488",
  SUPPORT_OFFICER:"#059669",
  ADMIN_SUPPORT:  "#65A30D",
  SPECIALIZED:   "#6366F1",
  GENERAL:        "#64748B",
  EXTERNAL:       "#9333EA",
  CUSTOM:         "#0891B2",
};

// ── Permission matrix picker ─────────────────────────────────
function PermissionPicker({ matrix, selected, onToggle, onResourceAll }) {
  const resources = Object.keys(matrix || {}).sort();
  if (!resources.length) return <Loader2 className="h-6 w-6 animate-spin mx-auto my-8 text-[#0D9488]" />;

  return (
    <div className="space-y-4 max-h-[52vh] overflow-y-auto pr-1">
      {/* Select-all bar */}
      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
        <span className="text-xs font-semibold text-slate-600">
          {selected.length} permission(s) selected
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={() => onResourceAll(null, true)}
            className="text-[11px] font-bold px-2 py-1 rounded-lg bg-[#0D9488] text-white hover:bg-[#0F766E]">
            Select all
          </button>
          <button type="button" onClick={() => onResourceAll(null, false)}
            className="text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300">
            Clear
          </button>
        </div>
      </div>

      {resources.map((resource) => {
        const allSelected = matrix[resource].every((p) => selected.includes(p.code));
        const someSelected = matrix[resource].some((p) => selected.includes(p.code));
        return (
          <div key={resource} className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 bg-slate-50">
              <span className="text-[11px] font-black tracking-wide text-slate-700">{resource}</span>
              <button type="button"
                onClick={() => onResourceAll(resource, !allSelected)}
                className={cn("text-[10px] font-bold px-2 py-0.5 rounded-md transition-colors",
                  allSelected ? "bg-[#0D9488] text-white" : someSelected ? "bg-amber-100 text-amber-700" : "bg-slate-200 text-slate-600")}>
                {allSelected ? "ALL" : someSelected ? `${matrix[resource].filter((p) => selected.includes(p.code)).length}/${matrix[resource].length}` : "none"}
              </button>
            </div>
            <div className="p-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5">
              {matrix[resource].map((p) => {
                const on = selected.includes(p.code);
                return (
                  <button type="button" key={p.code}
                    onClick={() => onToggle(p.code)}
                    className={cn("flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[10px] font-semibold border transition-all text-left",
                      on ? "border-[#0D9488] bg-[#0D9488]/10 text-[#0F766E]" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300")}>
                    <span className={cn("w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 border",
                      on ? "bg-[#0D9488] border-[#0D9488]" : "border-slate-300 bg-white")}>
                      {on && <CheckCircle2 className="h-3 w-3 text-white" />}
                    </span>
                    <span className="truncate">{p.action}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Create / Edit role modal ──────────────────────────────────
function RoleFormModal({ am, matrix, role, onClose, onSaved }) {
  const isEdit = !!role;
  const [form, setForm] = useState({
    code: role?.code || "",
    nameEn: role?.nameEn || "",
    nameAm: role?.nameAm || "",
    description: role?.description || "",
  });
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingPerms, setLoadingPerms] = useState(isEdit);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    rolesApi.permissions(role.id)
      .then((r) => setSelected(r.data.map((p) => p.code)))
      .catch(() => {})
      .finally(() => setLoadingPerms(false));
  }, [role?.id]);

  const toggle = (code) =>
    setSelected((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));

  const resourceAll = (resource, on) => {
    if (resource) {
      const codes = matrix[resource].map((p) => p.code);
      setSelected((s) => (on ? [...new Set([...s, ...codes])] : s.filter((c) => !codes.includes(c))));
    } else {
      setSelected(on ? Object.values(matrix).flat().map((p) => p.code) : []);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (isEdit) {
        await rolesApi.update(role.id, {
          nameEn: form.nameEn, nameAm: form.nameAm, description: form.description || null,
          permissionCodes: selected,
        });
      } else {
        await rolesApi.create({ ...form, permissionCodes: selected });
      }
      onSaved(isEdit ? (am ? "ሚና ተዘመነ" : "Role updated") : (am ? "ሚና ተፈጠረ" : "Role created"));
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
        className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0"
          style={{ backgroundColor: "#0F2A4A", borderBottom: "1px solid rgba(13,148,136,0.2)" }}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" style={{ color: "#5EEAD4" }} />
            <h3 className={`text-sm font-bold text-white ${am ? "font-ethiopic" : ""}`}>
              {isEdit ? (am ? "ሚና አስተካክር" : "Edit Role") : (am ? "የተለየ ሚና ፍጠር" : "Create Custom Role")}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">
                {am ? "ኮድ (UPPER_SNAKE_CASE)" : "Code (UPPER_SNAKE_CASE)"}
              </label>
              <input type="text" required disabled={isEdit} value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. SAFETY_AUDITOR"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488] disabled:bg-slate-50 disabled:text-slate-400" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">
                {am ? "መግለጫ" : "Description"}
              </label>
              <input type="text" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder={am ? "አጭር መግለጫ" : "Short description"}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">
                {am ? "ስም (እንግሊዝኛ)" : "Name (English)"}
              </label>
              <input type="text" required value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                placeholder="e.g. Safety Auditor"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">
                {am ? "ስም (አማርኛ)" : "Name (Amharic)"}
              </label>
              <input type="text" required value={form.nameAm}
                onChange={(e) => setForm({ ...form, nameAm: e.target.value })}
                placeholder="ለምሳሌ፡ የደህንነት ኦዲተር"
                className={`w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488] ${am ? "font-ethiopic" : ""}`} />
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold text-slate-600 mb-2 flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" style={{ color: "#0D9488" }} />
              {am ? "ፈቃዶች" : "Permissions"}
              {isEdit && role?.code === "SUPER_ADMIN" && (
                <span className="text-[10px] font-normal text-amber-600">— {am ? "ሊስተካከል አይችልም" : "cannot be modified"}</span>
              )}
            </p>
            {loadingPerms ? (
              <Loader2 className="h-6 w-6 animate-spin mx-auto my-8 text-[#0D9488]" />
            ) : isEdit && role?.code === "SUPER_ADMIN" ? (
              <p className="text-xs text-slate-400 bg-slate-50 border border-slate-200 rounded-xl px-3 py-3">
                {selected.length} permissions · {am ? "ሱፐር አድሚን ሁሉንም ፈቃዶች ይዟል (ቋሚ)" : "Super Admin implicitly holds every permission (fixed)"}
              </p>
            ) : (
              <PermissionPicker matrix={matrix} selected={selected} onToggle={toggle} onResourceAll={resourceAll} />
            )}
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200">
              {am ? "ተወው" : "Cancel"}
            </button>
            <button type="submit" disabled={loading || (isEdit && role?.code === "SUPER_ADMIN" && false)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
              style={{ backgroundColor: "#0D9488" }}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {isEdit ? (am ? "አስቀምጥ" : "Save") : (am ? "ፍጠር" : "Create Role")}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Role detail drawer (users holding the role) ──────────────
function RoleDetailDrawer({ role, am, onClose, onEditPermissions }) {
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    rolesApi.get(role.id).then((r) => setDetail(r.data)).catch(() => {});
  }, [role.id]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[85vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0"
          style={{ backgroundColor: CATEGORY_COLORS[role.category] || "#0F2A4A" }}>
          <div>
            <h3 className="text-sm font-bold text-white">{role.nameEn}</h3>
            <p className="text-[11px] text-white/70">{role.nameAm}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-lg font-black" style={{ color: "#0F2A4A" }}>{detail?.rolePermissions?.length ?? "—"}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide">Permissions</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-lg font-black" style={{ color: "#0F2A4A" }}>{detail?._count?.userRoles ?? "—"}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide">{am ? "ተጠቃሚዎች" : "Users"}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-lg font-black" style={{ color: "#0F2A4A" }}>{role.isSystem ? "SYS" : "CST"}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide">{am ? "አይነት" : "Type"}</p>
            </div>
          </div>

          {detail?.rolePermissions?.length ? (
            <div>
              <p className="text-[11px] font-bold text-slate-600 mb-2">{am ? "የተሰጡ ፈቃዶች" : "Assigned permissions"}</p>
              <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto">
                {detail.rolePermissions.map((rp) => (
                  <span key={rp.permission.id} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#0D9488]/10 text-[#0F766E] border border-[#0D9488]/20">
                    {rp.permission.code}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">{am ? "ፈቃዶች አልተሰጡም" : "No permissions assigned"}</p>
          )}

          {detail?._count?.userRoles > 0 && (
            <p className="text-xs flex items-center gap-1.5 text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <UsersIcon className="h-3.5 w-3.5" />
              {am ? `${detail._count.userRoles} ተጠቃሚዎች ይህን ሚና ይዘዋል` : `Held by ${detail._count.userRoles} user(s)`}
            </p>
          )}
        </div>
        <div className="px-5 py-4 border-t border-slate-100 flex gap-2">
          <button onClick={() => onEditPermissions(role)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white"
            style={{ backgroundColor: "#0D9488" }}>
            <KeyRound className="h-4 w-4" /> {am ? "ፈቃዶችን አስተካክር" : "Edit Permissions"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Page ──────────────────────────────────────────────
export default function RoleManagementPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { hasRole } = useAuth();

  const [roles, setRoles] = useState([]);
  const [matrix, setMatrix] = useState(null);
  const [category, setCategory] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [formRole, setFormRole] = useState(null);   // null closed; {} new; role = edit
  const [detailRole, setDetailRole] = useState(null);
  const [toast, setToast] = useState(null);

  const isSuper = hasRole("SUPER_ADMIN");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, m] = await Promise.all([rolesApi.list(), permissionsApi.matrix()]);
      setRoles(r.data);
      setMatrix(m.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const categories = useMemo(
    () => ["ALL", ...new Set(roles.map((r) => r.category))].filter(Boolean),
    [roles]
  );

  const filtered = roles.filter((r) =>
    (category === "ALL" || r.category === category) &&
    (!search || r.code?.toLowerCase().includes(search.toLowerCase())
            || r.nameEn?.toLowerCase().includes(search.toLowerCase())
            || r.nameAm?.includes(search))
  );

  const handleDelete = async (r) => {
    if (!window.confirm(`${am ? "ይህን ሚና መሰረዝ ትፈልጋሉ?" : "Delete this custom role?"} ${r.code}`)) return;
    try {
      await rolesApi.delete(r.id);
      setToast(am ? "ሚና ተሰረዘ" : `Deleted ${r.code}`);
      load();
    } catch (err) {
      setToast(err.response?.data?.error || "Delete failed");
    }
  };

  const handleSaved = (msg) => {
    setFormRole(null);
    setToast(msg);
    load();
  };

  return (
    <div className="min-h-full bg-[#F8FAFC]">

      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#0D9488,transparent 50%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#5EEAD4", border: "1px solid rgba(13,148,136,0.35)" }}>
                <Shield className="h-3.5 w-3.5" />
                {am ? "የሚናና ፈቃድ አስተዳደር" : "Role & Permission Management"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`}>
                {am ? "ሚናዎች እና ፈቃዶች" : "Roles & Permissions"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "35 ቅድመ-ተነግዱ ሚናዎች + ያልተገደቡ የተለያዩ ሚናዎች" : "35 predefined roles + unlimited custom roles with granular permissions"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={load}
                className="p-2.5 rounded-xl transition-colors"
                style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}
                title="Refresh">
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              {isSuper && (
                <button onClick={() => setFormRole({})}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02]"
                  style={{ backgroundColor: "#0D9488" }}>
                  <Plus className="h-4 w-4" />
                  {am ? "የተለየ ሚና" : "Custom Role"}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Category tabs + search */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-lg px-6 py-2.5 flex flex-wrap items-center gap-2">
          <div className="flex gap-1 overflow-x-auto">
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(c)}
                className={cn("px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors",
                  category === c ? "text-white" : "text-slate-500 hover:bg-slate-100")}
                style={category === c ? { backgroundColor: CATEGORY_COLORS[c] || "#0F2A4A" } : undefined}>
                {c === "ALL" ? (am ? "ሁሉም" : "All") : c}
              </button>
            ))}
          </div>
          <div className="relative flex-1 min-w-[180px] ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={am ? "በኮድ ወይም ስም ይፈልጉ..." : "Search by code or name..."}
              className={`w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488] ${am ? "font-ethiopic" : ""}`} />
          </div>
        </div>
      </div>

      {/* Roles grid */}
      <div className="mx-auto max-w-screen-lg px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#0D9488" }} />
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r, i) => {
              const color = CATEGORY_COLORS[r.category] || "#64748B";
              return (
                <motion.div key={r.id} {...fade(i * 0.02)}
                  className="bg-white rounded-xl p-4 hover:shadow-md transition-all cursor-pointer flex flex-col"
                  style={{ border: "1px solid #e2e8f0", borderTop: `3px solid ${color}` }}
                  onClick={() => setDetailRole(r)}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: "#0F2A4A" }}>{r.nameEn}</p>
                      <p className={`text-[11px] text-slate-500 truncate ${am ? "font-ethiopic" : ""}`}>{r.nameAm}</p>
                    </div>
                    {r.isSystem ? (
                      <Lock className="h-3.5 w-3.5 text-slate-300 shrink-0" title="System role" />
                    ) : (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded text-white shrink-0" style={{ backgroundColor: "#0891B2" }}>CUSTOM</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-3">
                    <span className="font-mono font-semibold" style={{ color }}>{r.code}</span>
                    <span>·</span>
                    <span>{r._count?.rolePermissions ?? 0} perms</span>
                    <span>·</span>
                    <span>{r._count?.userRoles ?? 0} users</span>
                  </div>
                  <div className="mt-auto flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full text-white mr-auto" style={{ backgroundColor: color }}>
                      {r.category}
                    </span>
                    <button onClick={() => setFormRole(r)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#0D9488] hover:bg-[#0D9488]/10 transition-colors"
                      title={am ? "አስተካክር" : "Edit / permissions"}>
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {isSuper && !r.isSystem && (
                      <button onClick={() => handleDelete(r)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        title={am ? "ሰርዝ" : "Delete"}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {!filtered.length && (
              <div className="col-span-full text-center py-16 text-gray-400">
                <Shield className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am ? "ሚናዎች አልተገኙም" : "No roles found"}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {formRole !== null && (
          <RoleFormModal am={am} matrix={matrix} role={formRole.code ? formRole : null}
            onClose={() => setFormRole(null)} onSaved={handleSaved} />
        )}
        {detailRole && (
          <RoleDetailDrawer role={detailRole} am={am}
            onClose={() => setDetailRole(null)}
            onEditPermissions={(r) => { setDetailRole(null); setFormRole(r); }} />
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
