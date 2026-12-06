import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserPlus, Search, KeyRound, Trash2, Pencil, X, ShieldCheck,
  Loader2, CheckCircle2, Users as UsersIcon, RefreshCw,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi, orgApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial:{ opacity:0, y:14 }, animate:{ opacity:1, y:0 }, transition:{ duration:0.35, delay:d } });

const ROLES = [
  "SUPER_ADMIN","SYSTEM_ADMINISTRATOR","DIRECTOR_GENERAL","DEPUTY_DIRECTOR_GENERAL",
  "CHIEF_TECHNICAL_OFFICER","DEPARTMENT_HEAD","DEPUTY_DEPARTMENT_HEAD","SECTION_HEAD",
  "UNIT_COORDINATOR","TEAM_LEADER","SENIOR_INSPECTOR","INSPECTOR","TECHNICAL_EXPERT",
  "COMPLIANCE_OFFICER","HR_OFFICER","FINANCE_OFFICER","LEGAL_OFFICER","ICT_OFFICER",
  "PROCUREMENT_OFFICER","PLANNING_OFFICER","INTERNAL_AUDITOR","RECORDS_OFFICER",
  "PROJECT_MANAGER","QUALITY_MGMT_OFFICER","CUSTOMER_SERVICE_OFFICER","OHS_OFFICER","EMPLOYEE",
];

const ROLE_COLORS = {
  SUPER_ADMIN: "#DC2626",
  SYSTEM_ADMINISTRATOR: "#0F2A4A",
  ADMIN: "#0F2A4A",
  DIRECTOR_GENERAL: "#D97706",
  DEPUTY_DIRECTOR_GENERAL: "#0D9488",
  CHIEF_TECHNICAL_OFFICER: "#0D9488",
  DEPARTMENT_HEAD: "#0F2A4A",
  DEPUTY_DEPARTMENT_HEAD: "#0F2A4A",
  SECTION_HEAD: "#0D9488",
  UNIT_COORDINATOR: "#65A30D",
  UNIT_LEAD: "#64748b",
  TEAM_LEADER: "#64748b",
  SENIOR_INSPECTOR: "#166534",
  INSPECTOR: "#166534",
  HR_OFFICER: "#059669",
  EMPLOYEE: "#64748b",
  REGIONAL_OFFICER: "#64748b",
};

// ── Create User Modal ──────────────────────────────────────
function CreateUserModal({ am, units, onClose, onCreated }) {
  const [form, setForm] = useState({ email:"", password:"", nameEn:"", nameAm:"", role:"EMPLOYEE", unitId:"" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const { unitId, role, ...rest } = form;
      await usersApi.create({ ...rest, roleCodes: [role], unitId: unitId || null });
      onCreated();
    } catch (err) {
      const detail = err.response?.data?.issues?.map((i) => i.message).join("; ");
      setError(detail || err.response?.data?.error || "Failed to create user");
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor:"rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{scale:0.95, y:12}} animate={{scale:1, y:0}} exit={{scale:0.95, y:12}}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl"
        style={{ backgroundColor:"#fff", border:"1px solid rgba(13,148,136,0.25)" }}>
        <div className="px-5 py-4 flex items-center justify-between"
          style={{ backgroundColor:"#0F2A4A", borderBottom:"1px solid rgba(13,148,136,0.2)" }}>
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" style={{ color:"#5EEAD4" }} />
            <h3 className={`text-sm font-bold text-white ${am?"font-ethiopic":""}`}>
              {am?"አዲስ ተጠቃሚ ፍጠር":"Create New User"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3.5">
          {[
            { key:"nameEn", labelEn:"Name (English)",  labelAm:"ስም (እንግሊዝኛ)", ph:"Alemayehu Getachew", type:"text", required:true },
            { key:"nameAm", labelEn:"Name (Amharic)",   labelAm:"ስም (አማርኛ)",    ph:"አለማየሁ ጌታቸው",       type:"text", required:true },
            { key:"email",  labelEn:"Email",           labelAm:"ኢሜይል",          ph:"user@eta.gov.et",  type:"email", required:true },
            { key:"password",labelEn:"Password (min 8)",labelAm:"የመግቢያ ቃል",      ph:"••••••",           type:"password", required:true, minLength:8 },
          ].map(({ key, labelEn, labelAm, ph, type, required, minLength }) => (
            <div key={key}>
              <label className="block text-[11px] font-semibold mb-1" style={{ color:"#374151" }}>
                {am?labelAm:labelEn}
              </label>
              <input type={type} required={required} minLength={minLength}
                value={form[key]} onChange={e => setForm({ ...form, [key]:e.target.value })}
                placeholder={ph}
                className={`w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488] ${am?"font-ethiopic":""}`} />
            </div>
          ))}
          <div>
            <label className="block text-[11px] font-semibold mb-1" style={{ color:"#374151" }}>
              {am?"ሚና":"Role"}
            </label>
            <select value={form.role} onChange={e => setForm({ ...form, role:e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]">
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1" style={{ color:"#374151" }}>
              {am?"ክፍል (በምርጫ)":"Unit (optional)"}
            </label>
            <select value={form.unitId} onChange={e => setForm({ ...form, unitId:e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]">
              <option value="">{am?"— መደበኛ አልተመደበም —":"— Not assigned —"}</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.nameEn}</option>)}
            </select>
          </div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white transition-all disabled:opacity-60"
            style={{ backgroundColor:"#0D9488" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            {am?"ፍጠር":"Create User"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Reset Password Modal ───────────────────────────────────
function ResetPasswordModal({ user, am, onClose, onDone }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) { setError(am?"የመግቢያ ቃሎቹ አይመሳሰሉም":"Passwords do not match"); return; }
    setError(""); setLoading(true);
    try {
      await usersApi.resetPassword(user.id, newPassword);
      onDone(am?`የ${user.email} የመግቢያ ቃል ተቀይሯል`:`Password reset for ${user.email}`);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reset password");
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor:"rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{scale:0.95, y:12}} animate={{scale:1, y:0}} exit={{scale:0.95, y:12}}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl bg-white"
        style={{ border:"1px solid rgba(217,119,6,0.25)" }}>
        <div className="px-5 py-4 flex items-center justify-between"
          style={{ backgroundColor:"#0F2A4A", borderBottom:"1px solid rgba(217,119,6,0.2)" }}>
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" style={{ color:"#D97706" }} />
            <h3 className={`text-sm font-bold text-white ${am?"font-ethiopic":""}`}>
              {am?"የመግቢያ ቃል እንደገና አስጀምር":"Reset Password"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">
          <p className="text-xs mb-4" style={{ color:"#64748b" }}>
            {am?"ለ":"Set a new password for"} <span className="font-semibold" style={{ color:"#0F2A4A" }}>{user.email}</span>
          </p>
          <form onSubmit={submit} className="space-y-3">
            <input type="password" required minLength={8} value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder={am?"አዲስ የመግቢያ ቃል (ቢያንስ 8)":"New password (min 8)"}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706]" />
            <input type="password" required minLength={8} value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder={am?"ድጋሚ":"Confirm password"}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706]" />
            {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
              style={{ backgroundColor:"#D97706" }}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              {am?"ቀይር":"Reset Password"}
            </button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Page ──────────────────────────────────────────────
export default function UserManagementPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { user: me, isAdmin, hasRole } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [units, setUnits] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const isSuper = hasRole("SUPER_ADMIN");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [u, org] = await Promise.all([ usersApi.list(), orgApi.list() ]);
      setUsers(u.data);
      setUnits(org.data);
    } catch { /* 403 handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const filtered = users.filter(u =>
    !search || u.email?.toLowerCase().includes(search.toLowerCase())
            || u.nameEn?.toLowerCase().includes(search.toLowerCase())
            || u.nameAm?.includes(search)
  );

  const handleDelete = async (u) => {
    if (!window.confirm(`${am?"እርግጠኛ ነዎት? ይህን ለመሰረዝ":"Are you sure? This will delete"} ${u.email}?`)) return;
    try {
      await usersApi.delete(u.id);
      setToast(`Deleted ${u.email}`);
      load();
    } catch (err) {
      setToast(err.response?.data?.error || "Delete failed");
    }
  };

  return (
    <div className="min-h-full bg-[#F8FAFC]">

      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor:"#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background:"radial-gradient(ellipse at 20% 60%,#DC2626,transparent 50%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor:"#DC2626" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor:"rgba(220,38,38,0.2)", color:"#fca5a5", border:"1px solid rgba(220,38,38,0.35)" }}>
                <ShieldCheck className="h-3.5 w-3.5" />
                {isSuper ? (am?"ሱፐር አስተዳዳሪ":"Super Admin") : (am?"አስተዳዳሪ":"Admin")}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am?"font-ethiopic":""}`}>
                {am?"የተጠቃሚዎች አስተዳደር":"User Management"}
              </h1>
              <p className={`text-white/60 text-sm ${am?"font-ethiopic":""}`}>
                {am?"ተጠቃሚዎችን ይፍጠሩ፣ የመግቢያ ቃሎችን ይቀይሩ፣ መገለጫዎችን ያስተካክሉ":"Create users, reset passwords, and manage access"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={load}
                className="p-2.5 rounded-xl transition-colors"
                style={{ backgroundColor:"rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.2)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.1)"}
                title="Refresh">
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              <button onClick={() => setShowCreate(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02]"
                style={{ backgroundColor:"#D97706" }}>
                <UserPlus className="h-4 w-4" />
                {am?"አዲስ ተጠቃሚ":"New User"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Search bar */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-lg px-6 py-2.5 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={am?"በኢሜይል ወይም ስም ይፈልጉ...":"Search by email or name..."}
              className={`w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488] ${am?"font-ethiopic":""}`} />
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap">
            {filtered.length} {am?"ተጠቃሚዎች":"users"}
          </span>
        </div>
      </div>

      {/* Users table */}
      <div className="mx-auto max-w-screen-lg px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color:"#0D9488" }} />
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((u, i) => {
              const color = ROLE_COLORS[u.role] || "#64748b";
              const isMe = u.id === me?.id;
              return (
                <motion.div key={u.id} {...fade(i*0.03)}
                  className="bg-white rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-all"
                  style={{ border:"1px solid #e2e8f0", borderLeft:`3px solid ${color}` }}>
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black text-white shrink-0"
                    style={{ backgroundColor:color }}>
                    {(u.nameEn||"U")[0]}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold truncate" style={{ color:"#0F2A4A" }}>{u.nameEn}</p>
                      {isMe && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor:"#0D9488" }}>YOU</span>}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{u.email}</p>
                    {u.unit && <p className="text-[10px] text-gray-400 truncate">{u.unit.nameEn}</p>}
                  </div>
                  {/* Role badge */}
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full text-white whitespace-nowrap shrink-0"
                    style={{ backgroundColor:color }}>
                    {u.role}
                  </span>
                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => navigate(`/profile`)}
                      className="p-2 rounded-lg text-gray-400 hover:text-[#0D9488] hover:bg-[#0D9488]/10 transition-colors"
                      title={am?"መገለጫ":"Profile"}>
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setResetTarget(u)}
                      disabled={isMe}
                      className="p-2 rounded-lg text-gray-400 hover:text-[#D97706] hover:bg-[#D97706]/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title={am?"የመግቢያ ቃል ቀይር":"Reset password"}>
                      <KeyRound className="h-3.5 w-3.5" />
                    </button>
                    {isSuper && (
                      <button onClick={() => handleDelete(u)}
                        disabled={isMe}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title={am?"ሰርዝ":"Delete"}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {!filtered.length && (
              <div className="text-center py-16 text-gray-400">
                <UsersIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am?"ተጠቃሚዎች አልተገኙም":"No users found"}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreate && (
          <CreateUserModal am={am} units={units}
            onClose={() => setShowCreate(false)}
            onCreated={() => { setShowCreate(false); setToast(am?"ተጠቃሚ ተፈጥሯል":"User created"); load(); }} />
        )}
        {resetTarget && (
          <ResetPasswordModal user={resetTarget} am={am}
            onClose={() => setResetTarget(null)}
            onDone={msg => { setResetTarget(null); setToast(msg); }} />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:20}}
            className="fixed bottom-6 right-6 z-[130] flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white"
            style={{ backgroundColor:"#0D9488" }}>
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
