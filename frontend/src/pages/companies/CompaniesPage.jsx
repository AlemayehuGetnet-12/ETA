import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building, Plus, Search, X, Loader2, CheckCircle2, Pencil,
  Power, RefreshCw, FileText, Send, Eye, Mail, Phone,
  ChevronRight, Package, AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { companiesApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay: d } });

const REQUEST_TYPES = ["INSPECTION","CERTIFICATION","CONSULTATION","COMPLAINT"];
const REQUEST_STATUSES = ["SUBMITTED","UNDER_REVIEW","IN_PROGRESS","COMPLETED","REJECTED"];
const STATUS_STYLES = {
  SUBMITTED:    { bg: "#EEF2FF", text: "#4F46E5" },
  UNDER_REVIEW: { bg: "#FEF9C3", text: "#854D0E" },
  IN_PROGRESS:  { bg: "#CCFBF1", text: "#0F766E" },
  COMPLETED:    { bg: "#DCFCE7", text: "#15803D" },
  REJECTED:     { bg: "#FEE2E2", text: "#DC2626" },
};
function StatusPill({ status }) {
  const s = STATUS_STYLES[status] || { bg: "#F1F5F9", text: "#64748B" };
  return <span className="text-[9px] font-black px-2 py-0.5 rounded-full" style={{ backgroundColor: s.bg, color: s.text }}>{status}</span>;
}

// ── Register Company Modal ─────────────────────────────────────
function CompanyFormModal({ am, company, onClose, onSaved }) {
  const isEdit = !!company?.id;
  const [form, setForm] = useState({
    nameEn: company?.nameEn || "",
    nameAm: company?.nameAm || "",
    registrationNo: company?.registrationNo || "",
    sector: company?.sector || "",
    contactEmail: company?.contactEmail || "",
    contactPhone: company?.contactPhone || "",
    address: company?.address || "",
    isActive: company?.isActive ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (isEdit) await companiesApi.update(company.id, form);
      else        await companiesApi.create(form);
      onSaved(isEdit ? (am ? "ኩባንያ ተዘምኗል" : "Company updated") : (am ? "ኩባንያ ተመዝግቧል" : "Company registered"));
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
        <div className="px-5 py-4 flex items-center justify-between shrink-0 text-white" style={{ backgroundColor: "#0F2A4A" }}>
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-teal-300" />
            <h3 className="text-sm font-bold">{isEdit ? (am ? "ኩባንያ አስተካክር" : "Edit Company") : (am ? "ኩባንያ መዝግብ" : "Register Company")}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (እንግሊዝኛ)" : "Company name (English)"}</label>
              <input type="text" required value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} className={inp} placeholder="Ethio Industrial PLC" />
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (አማርኛ)" : "Company name (Amharic)"}</label>
              <input type="text" value={form.nameAm} onChange={(e) => set("nameAm", e.target.value)} className={`${inp} font-ethiopic`} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የምዝገባ ቁጥር" : "Registration No."}</label>
              <input type="text" value={form.registrationNo} onChange={(e) => set("registrationNo", e.target.value)} className={inp} placeholder="ETB/2024/0001" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ዘርፍ" : "Sector"}</label>
              <input type="text" value={form.sector} onChange={(e) => set("sector", e.target.value)} className={inp} placeholder="MANUFACTURING" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ኢሜይል" : "Contact email"}</label>
              <input type="email" value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} className={inp} placeholder="info@company.et" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስልክ" : "Phone"}</label>
              <input type="tel" value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} className={inp} placeholder="+251..." />
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "አድራሻ" : "Address"}</label>
              <input type="text" value={form.address} onChange={(e) => set("address", e.target.value)} className={inp} placeholder="Addis Ababa, Ethiopia" />
            </div>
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

// ── Submit Service Request Modal ───────────────────────────────
function RequestModal({ am, company, onClose, onSubmitted }) {
  const [form, setForm] = useState({ type: "INSPECTION", titleEn: "", titleAm: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const r = await companiesApi.createRequest({
        companyId: company.id,
        type: form.type,
        titleEn: form.titleEn,
        titleAm: form.titleAm || undefined,
        description: form.description || undefined,
      });
      onSubmitted(r.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit");
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl bg-white">
        <div className="px-5 py-4 flex items-center justify-between" style={{ backgroundColor: "#6366F1" }}>
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-indigo-100" />
            <h3 className="text-sm font-bold text-white">{am ? "የአገልግሎት ጥያቄ አስገባ" : "Submit Service Request"}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3.5">
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            {am ? "ኩባንያ:" : "Company:"} <span className="font-bold text-slate-800">{company.nameEn}</span>
            <span className="text-slate-400"> · {company.code}</span>
          </p>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "አይነት" : "Request type"}</label>
            <select value={form.type} onChange={(e) => set("type", e.target.value)} className={inp}>
              {REQUEST_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (እንግሊዝኛ)" : "Title (English)"}</label>
            <input type="text" required value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)}
              placeholder={am ? "ጥያቄ ርዕስ" : "Request title"} className={inp} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (አማርኛ)" : "Title (Amharic)"}</label>
            <input type="text" value={form.titleAm} onChange={(e) => set("titleAm", e.target.value)} className={`${inp} font-ethiopic`} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መግለጫ" : "Description"}</label>
            <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3}
              placeholder={am ? "ተጨማሪ ዝርዝር..." : "Additional details..."} className={`${inp} resize-none`} />
          </div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#6366F1" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {am ? "አስገባ" : "Submit Request"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Company Detail Drawer ──────────────────────────────────────
function CompanyDrawer({ company: initComp, am, canManage, requests, onClose, onEdit, onNewRequest }) {
  const [company, setCompany] = useState(initComp);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    companiesApi.get(initComp.id)
      .then((r) => setCompany(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [initComp.id]);

  const compRequests = requests.filter((r) => r.companyId === company.id);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[88vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0 text-white" style={{ backgroundColor: "#0F2A4A" }}>
          <div>
            <p className="text-sm font-bold">{company.nameEn}</p>
            <p className={`text-[11px] text-white/60 ${am ? "font-ethiopic" : ""}`}>
              {company.nameAm} · <span className="font-mono">{company.code}</span>
              {company.sector && ` · ${company.sector}`}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {loading ? <Loader2 className="h-8 w-8 animate-spin text-[#0D9488] mx-auto my-10" /> : (
            <>
              {/* Contact info */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Mail,  label: am ? "ኢሜይል" : "Email",           value: company.contactEmail || "—" },
                  { icon: Phone, label: am ? "ስልክ"  : "Phone",           value: company.contactPhone || "—" },
                  { icon: Building, label: am ? "ምዝገባ ቁጥር" : "Reg. No.", value: company.registrationNo || "—" },
                  { icon: Package,  label: am ? "ዘርፍ" : "Sector",         value: company.sector || "—" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-slate-400 mb-1">
                      <Icon className="h-3 w-3" /> {label}
                    </p>
                    <p className="text-xs font-semibold text-[#0F2A4A] truncate">{value}</p>
                  </div>
                ))}
              </div>

              {/* Stats row */}
              <div className="flex gap-3">
                <div className="flex-1 rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
                  <p className="text-2xl font-black text-[#0D9488]">{company._count?.serviceRequests ?? compRequests.length}</p>
                  <p className="text-[9px] text-slate-500 uppercase tracking-wide">{am ? "ጥያቄዎች" : "Requests"}</p>
                </div>
                <div className="flex-1 rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
                  <p className="text-2xl font-black" style={{ color: company.isActive ? "#059669" : "#DC2626" }}>
                    {company.isActive ? (am ? "ንቁ" : "Active") : (am ? "ተዘጋ" : "Inactive")}
                  </p>
                  <p className="text-[9px] text-slate-500 uppercase tracking-wide">{am ? "ሁኔታ" : "Status"}</p>
                </div>
              </div>

              {/* Service requests */}
              <div>
                <p className="text-[11px] font-bold text-slate-600 mb-2 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#6366F1]" />
                  {am ? "የአገልግሎት ጥያቄዎች" : "Service Requests"} ({compRequests.length})
                </p>
                {compRequests.length ? (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {compRequests.map((req) => (
                      <div key={req.id} className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate text-slate-800">{req.titleEn}</p>
                          <p className="text-[10px] text-slate-400">{req.type} · {req.referenceNo}</p>
                        </div>
                        <StatusPill status={req.status} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">{am ? "ጥያቄዎች አልቀረቡም" : "No requests submitted yet"}</p>
                )}
              </div>
            </>
          )}
        </div>

        <div className="px-5 py-4 border-t border-slate-100 flex gap-2 shrink-0">
          <button onClick={() => onNewRequest(company)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white"
            style={{ backgroundColor: "#6366F1" }}>
            <Send className="h-4 w-4" /> {am ? "ጥያቄ አስገባ" : "Submit Request"}
          </button>
          {canManage && (
            <button onClick={() => onEdit(company)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white"
              style={{ backgroundColor: "#0D9488" }}>
              <Pencil className="h-4 w-4" /> {am ? "አስተካክር" : "Edit"}
            </button>
          )}
          <button onClick={onClose} className="px-4 py-2.5 rounded-xl font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200">
            {am ? "ዝጋ" : "Close"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Requests list panel ────────────────────────────────────────
function RequestsPanel({ am, requests, companies, canManage, onUpdateStatus }) {
  const [filter, setFilter] = useState("ALL");
  const [updating, setUpdating] = useState(null);

  const filtered = filter === "ALL" ? requests : requests.filter((r) => r.status === filter);
  const compMap = useMemo(() => Object.fromEntries(companies.map((c) => [c.id, c])), [companies]);

  const setStatus = async (req, status) => {
    setUpdating(req.id);
    try {
      await companiesApi.updateRequest(req.id, { status });
      onUpdateStatus();
    } catch { /* handled globally */ }
    finally { setUpdating(null); }
  };

  return (
    <div className="space-y-4">
      {/* Status filter chips */}
      <div className="flex flex-wrap gap-1.5">
        {["ALL", ...REQUEST_STATUSES].map((s) => {
          const count = s === "ALL" ? requests.length : requests.filter((r) => r.status === s).length;
          const style = s !== "ALL" && STATUS_STYLES[s];
          return (
            <button key={s} onClick={() => setFilter(s)}
              className={cn("text-[11px] font-bold px-3 py-1 rounded-full border transition-colors",
                filter === s ? "text-white border-transparent" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}
              style={filter === s ? { backgroundColor: style ? style.text : "#0F2A4A" } : undefined}>
              {s} {count > 0 && `(${count})`}
            </button>
          );
        })}
      </div>

      {/* Request rows */}
      <div className="space-y-2">
        {filtered.map((req, i) => {
          const comp = compMap[req.companyId];
          return (
            <motion.div key={req.id} {...fade(i * 0.02)}
              className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 hover:shadow-sm transition-all"
              style={{ borderLeft: "3px solid #6366F1" }}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-bold truncate text-[#0F2A4A]">{req.titleEn}</p>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#6366F1]/10 text-[#4F46E5]">{req.type}</span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {comp?.nameEn || req.companyId} · {req.referenceNo}
                </p>
              </div>
              <StatusPill status={req.status} />
              {canManage && req.status !== "COMPLETED" && req.status !== "REJECTED" && (
                <div className="flex gap-1 shrink-0">
                  {req.status === "SUBMITTED" && (
                    <button onClick={() => setStatus(req, "UNDER_REVIEW")} disabled={updating === req.id}
                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 disabled:opacity-50">
                      {updating === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : (am ? "ይፋርስ" : "Review")}
                    </button>
                  )}
                  {req.status === "UNDER_REVIEW" && (
                    <button onClick={() => setStatus(req, "IN_PROGRESS")} disabled={updating === req.id}
                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 disabled:opacity-50">
                      {updating === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : (am ? "ይጀምር" : "Start")}
                    </button>
                  )}
                  {req.status === "IN_PROGRESS" && (
                    <button onClick={() => setStatus(req, "COMPLETED")} disabled={updating === req.id}
                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 disabled:opacity-50">
                      {updating === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : (am ? "ጨርስ" : "Complete")}
                    </button>
                  )}
                  <button onClick={() => setStatus(req, "REJECTED")} disabled={updating === req.id}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 disabled:opacity-50">
                    {am ? "ቀዳድ" : "Reject"}
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
        {!filtered.length && (
          <div className="text-center py-12 text-gray-400">
            <FileText className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">{am ? "ጥያቄዎች አልተገኙም" : "No requests found"}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function CompaniesPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { hasRole } = useAuth();

  const canManage = hasRole(
    "SUPER_ADMIN","SYSTEM_ADMINISTRATOR","CUSTOMER_SERVICE_OFFICER",
    "COMPLIANCE_OFFICER","INSPECTION_COORDINATOR","DEPARTMENT_HEAD",
    "DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL"
  );

  const [view, setView] = useState("companies"); // companies | requests
  const [companies, setCompanies] = useState([]);
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [formCompany, setFormCompany] = useState(null);
  const [detailCompany, setDetailCompany] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [comps, reqs] = await Promise.all([
        companiesApi.list(),
        companiesApi.listRequests(),
      ]);
      setCompanies(comps.data);
      setRequests(reqs.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const filteredCompanies = useMemo(() => {
    if (!search) return companies;
    const q = search.toLowerCase();
    return companies.filter((c) =>
      c.nameEn?.toLowerCase().includes(q) ||
      c.code?.toLowerCase().includes(q) ||
      c.registrationNo?.toLowerCase().includes(q) ||
      c.sector?.toLowerCase().includes(q)
    );
  }, [companies, search]);

  const stats = useMemo(() => ({
    total: companies.length,
    active: companies.filter((c) => c.isActive).length,
    pending: requests.filter((r) => ["SUBMITTED","UNDER_REVIEW"].includes(r.status)).length,
    completed: requests.filter((r) => r.status === "COMPLETED").length,
  }), [companies, requests]);

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#6366F1,transparent 50%),radial-gradient(ellipse at 80% 20%,#0D9488,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-xl">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(99,102,241,0.2)", color: "#A5B4FC", border: "1px solid rgba(99,102,241,0.35)" }}>
                <Building className="h-3.5 w-3.5" />
                {am ? "የኩባንያ አገልግሎቶች" : "Company Services Portal"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`}>
                {am ? "ውጭ ኩባንያዎች" : "External Companies"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "ምዝገባ፣ የኢንስፔክሽን ጥያቄዎች፣ ምስክርነቶች" : "Company registration · Service requests · Inspection certifications"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 text-center">
                {[
                  { label: am?"ኩባንያዎች":"Companies", value: stats.total, color: "#A5B4FC" },
                  { label: am?"ወደ ሂደት":"Pending",   value: stats.pending, color: "#FCD34D" },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl px-3 py-2" style={{ backgroundColor: "rgba(255,255,255,0.08)" }}>
                    <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-[9px] text-white/50 uppercase">{s.label}</p>
                  </div>
                ))}
              </div>
              <button onClick={load} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              {canManage && view === "companies" && (
                <button onClick={() => setFormCompany({})}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white hover:scale-[1.02] transition-all"
                  style={{ backgroundColor: "#0D9488" }}>
                  <Plus className="h-4 w-4" /> {am ? "ኩባንያ ምዝግብ" : "Register"}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tabs + search */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-xl px-6 py-2.5 flex items-center gap-3 flex-wrap">
          <div className="flex gap-1">
            {[
              { key: "companies", icon: Building,  labelEn: `Companies (${stats.total})`,        labelAm: `ኩባንያዎች (${stats.total})` },
              { key: "requests",  icon: FileText,   labelEn: `Service Requests (${requests.length})`, labelAm: `ጥያቄዎች (${requests.length})` },
            ].map(({ key, icon: Icon, labelEn, labelAm }) => (
              <button key={key} onClick={() => setView(key)}
                className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap",
                  view === key ? "bg-[#6366F1] text-white" : "text-slate-500 hover:bg-slate-100")}>
                <Icon className="h-3.5 w-3.5" />
                {am ? labelAm : labelEn}
              </button>
            ))}
          </div>
          {view === "companies" && (
            <div className="relative flex-1 min-w-[200px] ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder={am ? "ስም፣ ኮድ ወይም ዘርፍ ፈልግ..." : "Search by name, code or sector..."}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]" />
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-screen-xl px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
          </div>
        ) : view === "companies" ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCompanies.map((company, i) => {
              const compReqs = requests.filter((r) => r.companyId === company.id);
              const pending  = compReqs.filter((r) => ["SUBMITTED","UNDER_REVIEW"].includes(r.status)).length;
              return (
                <motion.div key={company.id} {...fade(i * 0.03)}
                  onClick={() => setDetailCompany(company)}
                  className={cn("bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-all cursor-pointer", !company.isActive && "opacity-60")}
                  style={{ borderTop: "3px solid #6366F1" }}>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F2A4A] truncate">{company.nameEn}</p>
                        <p className="text-[11px] text-slate-400 truncate font-ethiopic">{company.nameAm}</p>
                      </div>
                      <span className="text-[9px] font-mono font-black text-[#6366F1] bg-[#6366F1]/10 px-2 py-0.5 rounded shrink-0">{company.code}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
                      {company.sector && <span className="bg-slate-100 px-2 py-0.5 rounded-full">{company.sector}</span>}
                      {company.registrationNo && <span className="font-mono">{company.registrationNo}</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-3 text-[10px] text-slate-400">
                      {company.contactEmail && <span className="flex items-center gap-1 truncate"><Mail className="h-3 w-3 shrink-0" />{company.contactEmail}</span>}
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-slate-100 flex items-center gap-2 text-[10px]"
                    onClick={(e) => e.stopPropagation()}>
                    <span className="text-slate-400">{compReqs.length} {am ? "ጥያቄዎች" : "requests"}</span>
                    {pending > 0 && (
                      <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                        <AlertCircle className="h-3 w-3" />{pending} {am ? "አስቸኳይ" : "pending"}
                      </span>
                    )}
                    <div className="flex gap-1 ml-auto">
                      <button onClick={() => setRequestTarget(company)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-white font-bold text-[10px]"
                        style={{ backgroundColor: "#6366F1" }}>
                        <Send className="h-3 w-3" /> {am ? "ጥያቄ" : "Request"}
                      </button>
                      {canManage && (
                        <button onClick={() => setFormCompany(company)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#0D9488] hover:bg-[#0D9488]/10 transition-colors">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {!filteredCompanies.length && (
              <div className="col-span-full text-center py-16 text-gray-400">
                <Building className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am ? "ኩባንያዎች አልተገኙም" : "No companies found"}</p>
                {canManage && (
                  <button onClick={() => setFormCompany({})} className="mt-3 text-sm font-bold text-[#6366F1] hover:underline">
                    + {am ? "ኩባንያ ምዝግብ" : "Register the first company"}
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <RequestsPanel am={am} requests={requests} companies={companies} canManage={canManage} onUpdateStatus={load} />
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {formCompany !== null && (
          <CompanyFormModal am={am} company={formCompany.id ? formCompany : null}
            onClose={() => setFormCompany(null)}
            onSaved={(msg) => { setFormCompany(null); setToast(msg); load(); }} />
        )}
        {detailCompany && (
          <CompanyDrawer company={detailCompany} am={am} canManage={canManage} requests={requests}
            onClose={() => setDetailCompany(null)}
            onEdit={(c) => { setDetailCompany(null); setFormCompany(c); }}
            onNewRequest={(c) => { setDetailCompany(null); setRequestTarget(c); }} />
        )}
        {requestTarget && (
          <RequestModal am={am} company={requestTarget}
            onClose={() => setRequestTarget(null)}
            onSubmitted={(req) => { setRequestTarget(null); setToast(`${am ? "ተቀበለ" : "Submitted"} ${req.referenceNo}`); load(); }} />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[130] flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white"
            style={{ backgroundColor: "#6366F1" }}>
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
