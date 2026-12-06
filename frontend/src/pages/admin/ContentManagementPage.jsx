import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper, Calendar, Briefcase, BookOpen, HelpCircle,
  Plus, Pencil, Trash2, Eye, EyeOff, X, Loader2, CheckCircle2,
  RefreshCw, Search, Globe,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { contentApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay: d } });

// ── Tab config ────────────────────────────────────────────────
const TABS = [
  { key: "news",         icon: Newspaper,  labelEn: "News",         labelAm: "ዜናዎች",          color: "#0D9488" },
  { key: "events",       icon: Calendar,   labelEn: "Events",        labelAm: "ዝግጅቶች",          color: "#6366F1" },
  { key: "vacancies",    icon: Briefcase,  labelEn: "Vacancies",     labelAm: "የሥራ ቦታዎች",      color: "#D97706" },
  { key: "publications", icon: BookOpen,   labelEn: "Publications",  labelAm: "ሕትመቶች",          color: "#059669" },
  { key: "faq",          icon: HelpCircle, labelEn: "FAQ",           labelAm: "ተደጋጋሚ ጥያቄዎች", color: "#0F2A4A" },
];

// ── Generic item form modal ────────────────────────────────────
function ItemFormModal({ tab, item, am, onClose, onSaved }) {
  const isEdit = !!item?.id;
  const [form, setForm] = useState(() => {
    const base = {
      titleEn: item?.titleEn || item?.questionEn || "",
      titleAm: item?.titleAm || item?.questionAm || "",
      bodyEn:  item?.bodyEn  || item?.descriptionEn || item?.answerEn || "",
      bodyAm:  item?.bodyAm  || item?.descriptionAm || item?.answerAm || "",
      isPublished: item?.isPublished ?? item?.isActive ?? true,
      category: item?.category || "",
      fileUrl: item?.fileUrl || "",
      startAt: item?.startAt ? item.startAt.slice(0, 16) : "",
      endAt:   item?.endAt   ? item.endAt.slice(0, 16)   : "",
      deadline: item?.deadline ? item.deadline.slice(0, 10) : "",
      positions: item?.positions ?? 1,
      sortOrder: item?.sortOrder ?? 0,
    };
    return base;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const buildPayload = () => {
    const p = { isPublished: form.isPublished };
    switch (tab.key) {
      case "news":
        return { ...p, titleEn: form.titleEn, titleAm: form.titleAm, bodyEn: form.bodyEn, bodyAm: form.bodyAm, category: form.category || "NEWS" };
      case "events":
        return { ...p, titleEn: form.titleEn, titleAm: form.titleAm, descriptionEn: form.bodyEn, descriptionAm: form.bodyAm,
                 category: form.category || "EVENT",
                 startAt: form.startAt ? new Date(form.startAt).toISOString() : new Date().toISOString(),
                 endAt: form.endAt ? new Date(form.endAt).toISOString() : null };
      case "vacancies":
        return { ...p, titleEn: form.titleEn, titleAm: form.titleAm, descriptionEn: form.bodyEn,
                 deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
                 positions: Number(form.positions) || 1 };
      case "publications":
        return { ...p, titleEn: form.titleEn, titleAm: form.titleAm, description: form.bodyEn,
                 category: form.category || "REGULATION", fileUrl: form.fileUrl || "#" };
      case "faq":
        return { isActive: form.isPublished, questionEn: form.titleEn, questionAm: form.titleAm,
                 answerEn: form.bodyEn, answerAm: form.bodyAm, category: form.category || "GENERAL",
                 sortOrder: Number(form.sortOrder) || 0 };
      default: return p;
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = buildPayload();
      if (isEdit) await contentApi[tab.key].update(item.id, payload);
      else        await contentApi[tab.key].create(payload);
      onSaved(isEdit ? (am ? "ተዘምኗል" : "Updated") : (am ? "ተፈጠረ" : "Created"));
    } catch (err) {
      const detail = err.response?.data?.issues?.map((i) => i.message).join("; ");
      setError(detail || err.response?.data?.error || "Save failed");
    } finally { setLoading(false); }
  };

  const color = tab.color;

  const NEWS_CATEGORIES    = ["NEWS","ANNOUNCEMENT","ACHIEVEMENT"];
  const EVENT_CATEGORIES   = ["EVENT","WORKSHOP","CONFERENCE","TRAINING"];
  const PUB_CATEGORIES     = ["REGULATION","GUIDELINE","REPORT","STANDARD","DIRECTIVE"];
  const FAQ_CATEGORIES     = ["GENERAL","SERVICES","CAREERS","TECHNICAL"];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0 text-white" style={{ backgroundColor: color }}>
          <div className="flex items-center gap-2">
            <tab.icon className="h-4 w-4" />
            <h3 className="text-sm font-bold">
              {isEdit ? (am ? "አስተካክር" : "Edit") : (am ? "አዲስ ፍጠር" : "Create")} — {am ? tab.labelAm : tab.labelEn}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20"><X className="h-4 w-4" /></button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-3.5 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (እንግሊዝኛ)" : "Title (English)"}</label>
              <input type="text" required value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} className={inp}
                placeholder={tab.key === "faq" ? "Question in English" : "Title in English"} />
            </div>
            <div className="col-span-2">
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (አማርኛ)" : "Title (Amharic)"}</label>
              <input type="text" value={form.titleAm} onChange={(e) => set("titleAm", e.target.value)} className={`${inp} font-ethiopic`}
                placeholder={tab.key === "faq" ? "ጥያቄ አማርኛ" : "ርዕስ አማርኛ"} />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">
              {tab.key === "faq" ? (am ? "መልስ (እንግሊዝኛ)" : "Answer (English)") : (am ? "ይዘት (እንግሊዝኛ)" : "Content (English)")}
            </label>
            <textarea required value={form.bodyEn} onChange={(e) => set("bodyEn", e.target.value)} rows={tab.key === "faq" ? 3 : 5}
              className={`${inp} resize-none`} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">
              {tab.key === "faq" ? (am ? "መልስ (አማርኛ)" : "Answer (Amharic)") : (am ? "ይዘት (አማርኛ)" : "Content (Amharic)")}
            </label>
            <textarea value={form.bodyAm} onChange={(e) => set("bodyAm", e.target.value)} rows={3}
              className={`${inp} resize-none font-ethiopic`} />
          </div>

          {/* Category */}
          {(tab.key === "news" || tab.key === "events" || tab.key === "publications" || tab.key === "faq") && (
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ምድብ" : "Category"}</label>
              <select value={form.category} onChange={(e) => set("category", e.target.value)} className={inp}>
                {(tab.key === "news" ? NEWS_CATEGORIES : tab.key === "events" ? EVENT_CATEGORIES :
                  tab.key === "publications" ? PUB_CATEGORIES : FAQ_CATEGORIES).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {/* Event dates */}
          {tab.key === "events" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ጅምር ቀን" : "Start date"}</label>
                <input type="datetime-local" required value={form.startAt} onChange={(e) => set("startAt", e.target.value)} className={inp} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መጨረሻ ቀን" : "End date"}</label>
                <input type="datetime-local" value={form.endAt} onChange={(e) => set("endAt", e.target.value)} className={inp} />
              </div>
            </div>
          )}

          {/* Vacancy deadline + positions */}
          {tab.key === "vacancies" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የቅጣሪ ቀን" : "Deadline"}</label>
                <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className={inp} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ቦታዎች" : "Positions"}</label>
                <input type="number" min="1" value={form.positions} onChange={(e) => set("positions", e.target.value)} className={inp} />
              </div>
            </div>
          )}

          {/* Publication file URL */}
          {tab.key === "publications" && (
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ፋይል URL" : "File URL"}</label>
              <input type="text" required value={form.fileUrl} onChange={(e) => set("fileUrl", e.target.value)}
                placeholder="https://eta.gov.et/files/document.pdf" className={inp} />
            </div>
          )}

          {/* FAQ sort order */}
          {tab.key === "faq" && (
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ቅደም ተከተል" : "Sort order"}</label>
              <input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={inp} />
            </div>
          )}

          {/* Published toggle */}
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 cursor-pointer">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => set("isPublished", e.target.checked)} className="accent-[#0D9488]" />
            <Globe className="h-3.5 w-3.5" style={{ color }} />
            {am ? "ሕዝብ ይታይ" : "Published (visible to public)"}
          </label>

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: color }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {am ? "አስቀምጥ" : "Save"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Main page ──────────────────────────────────────────────────
export default function ContentManagementPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { hasRole } = useAuth();
  const canManage = hasRole("SUPER_ADMIN","SYSTEM_ADMINISTRATOR","DIRECTOR_GENERAL","HR_OFFICER","RECORDS_OFFICER");

  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(true);
  const [formItem, setFormItem] = useState(null); // null | {} | item
  const [toast, setToast] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await contentApi[activeTab.key].list({ all: showAll ? "true" : undefined });
      setItems(r.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, [activeTab.key, showAll]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const filtered = useMemo(() => {
    if (!search) return items;
    const q = search.toLowerCase();
    return items.filter((it) =>
      (it.titleEn || it.questionEn || "").toLowerCase().includes(q) ||
      (it.titleAm || it.questionAm || "").includes(search)
    );
  }, [items, search]);

  const getTitle = (it) => it.titleEn || it.questionEn || "—";
  const getTitleAm = (it) => it.titleAm || it.questionAm || "";
  const isVisible = (it) => it.isPublished !== false && it.isActive !== false;

  const handleDelete = async (it) => {
    if (!window.confirm(`${am ? "ይሰርዛሉ?" : "Delete:"} ${getTitle(it)}`)) return;
    try {
      await contentApi[activeTab.key].delete(it.id);
      setToast(am ? "ተሰርዟል" : "Deleted");
      load();
    } catch (err) {
      setToast(err.response?.data?.error || "Delete failed");
    }
  };

  const togglePublish = async (it) => {
    try {
      const val = !isVisible(it);
      const field = activeTab.key === "faq" ? { isActive: val } : { isPublished: val };
      await contentApi[activeTab.key].update(it.id, field);
      setToast(val ? (am ? "ታተመ" : "Published") : (am ? "ተሰወረ" : "Unpublished"));
      load();
    } catch (err) { setToast(err.response?.data?.error || "Failed"); }
  };

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-10 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#0D9488,transparent 50%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-xl">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#5EEAD4", border: "1px solid rgba(13,148,136,0.35)" }}>
                <Globe className="h-3.5 w-3.5" />
                {am ? "ይዘት አስተዳደር" : "Content Management"}
              </div>
              <h1 className={`text-3xl font-bold mb-1 ${am ? "font-ethiopic" : ""}`}>
                {am ? "ዜናዎች፣ ዝግጅቶች፣ ቦታዎች፣ ሕትመቶች" : "News · Events · Vacancies · Publications · FAQ"}
              </h1>
              <p className="text-white/60 text-sm">{am ? "ሁሉም የድር ጣቢያ ይዘት ከዚህ ይተዳደራሉ" : "All public website content managed from here — no code changes needed"}</p>
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-white/70 cursor-pointer">
                <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} className="accent-teal-400" />
                {am ? "ሁሉም (ያልታተሙ ጨምሮ)" : "Show all (incl. unpublished)"}
              </label>
              <button onClick={load} className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              {canManage && (
                <button onClick={() => setFormItem({})}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white hover:scale-[1.02] transition-all"
                  style={{ backgroundColor: activeTab.color }}>
                  <Plus className="h-4 w-4" />
                  {am ? "አዲስ ፍጠር" : "New"}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Tabs + search */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-xl px-6 py-2.5 flex items-center gap-3">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((tab) => (
              <button key={tab.key} onClick={() => { setActiveTab(tab); setSearch(""); setItems([]); }}
                className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors",
                  activeTab.key === tab.key ? "text-white" : "text-slate-500 hover:bg-slate-100")}
                style={activeTab.key === tab.key ? { backgroundColor: tab.color } : undefined}>
                <tab.icon className="h-3.5 w-3.5" />
                {am ? tab.labelAm : tab.labelEn}
              </button>
            ))}
          </div>
          <div className="relative ml-auto min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={am ? "ፈልግ..." : "Search..."}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#0D9488]" />
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap">{filtered.length} {am ? "ውጤቶች" : "items"}</span>
        </div>
      </div>

      {/* Content list */}
      <div className="mx-auto max-w-screen-xl px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: activeTab.color }} />
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((it, i) => {
              const visible = isVisible(it);
              return (
                <motion.div key={it.id} {...fade(i * 0.02)}
                  className={cn("bg-white rounded-xl p-4 flex items-center gap-4 hover:shadow-sm transition-all border border-slate-200",
                    !visible && "opacity-60")}
                  style={{ borderLeft: `3px solid ${activeTab.color}` }}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#0F2A4A] truncate">{getTitle(it)}</p>
                      {!visible && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">DRAFT</span>}
                      {it.category && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: activeTab.color }}>{it.category}</span>}
                    </div>
                    {getTitleAm(it) && <p className="text-[11px] text-slate-400 font-ethiopic truncate">{getTitleAm(it)}</p>}
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {activeTab.key === "events" && it.startAt && `${new Date(it.startAt).toLocaleDateString()} · `}
                      {activeTab.key === "vacancies" && it.deadline && `Deadline: ${new Date(it.deadline).toLocaleDateString()} · `}
                      {activeTab.key === "publications" && it.fileUrl && `${it.fileUrl.slice(0, 60)} · `}
                      {new Date(it.createdAt || it.publishedAt).toLocaleDateString()}
                    </p>
                  </div>
                  {canManage && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => togglePublish(it)}
                        className={cn("p-2 rounded-lg transition-colors",
                          visible ? "text-green-600 hover:bg-green-50" : "text-slate-400 hover:bg-slate-100")}
                        title={visible ? (am ? "አትቸዋ" : "Unpublish") : (am ? "ታትም" : "Publish")}>
                        {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button onClick={() => setFormItem(it)}
                        className="p-2 rounded-lg text-slate-400 hover:text-[#0D9488] hover:bg-[#0D9488]/10 transition-colors" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(it)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
            {!filtered.length && (
              <div className="text-center py-16 text-gray-400">
                <activeTab.icon className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am ? "ምንም ይዘት አልተፈጠረም" : "No content yet"}</p>
                {canManage && (
                  <button onClick={() => setFormItem({})} className="mt-3 text-sm font-bold hover:underline" style={{ color: activeTab.color }}>
                    + {am ? "አዲስ ፍጠር" : "Create the first one"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form modal */}
      <AnimatePresence>
        {formItem !== null && (
          <ItemFormModal tab={activeTab} item={formItem.id ? formItem : null} am={am}
            onClose={() => setFormItem(null)}
            onSaved={(msg) => { setFormItem(null); setToast(msg); load(); }} />
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-[130] flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white"
            style={{ backgroundColor: activeTab.color }}>
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
