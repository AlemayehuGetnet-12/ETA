/**
 * VacancyDetailPage — full vacancy view with applicant list,
 * manager decision panel, and CV actions.
 */
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Briefcase, Users, Clock, CheckCircle, XCircle,
  Upload, Eye, Download, Send, Pencil, AlertCircle, Loader2,
  RefreshCw, FileText, Award, Video, MapPin, X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { jobVacanciesApi, applicantsApi, usersApi } from "@/lib/api";

const STATUS_COLORS = {
  PENDING_REVIEW:      { bg: "#F1F5F9", text: "#64748B" },
  SHORTLISTED:         { bg: "#EEF2FF", text: "#4F46E5" },
  INTERVIEW_SCHEDULED: { bg: "#FEF9C3", text: "#854D0E" },
  APPROVED:            { bg: "#DCFCE7", text: "#15803D" },
  REJECTED:            { bg: "#FEE2E2", text: "#DC2626" },
};
function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.PENDING_REVIEW;
  return <span className="text-[9px] font-black px-2 py-0.5 rounded-full" style={{ backgroundColor: s.bg, color: s.text }}>{status.replace("_", " ")}</span>;
}

// ── Manual Add Applicant Modal ─────────────────────────────────
function AddApplicantModal({ am, vacancyId, onClose, onAdded }) {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", skills: "", notes: "" });
  const [file, setFile]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#D97706]";

  const submit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      if (file) fd.append("cv", file);
      await applicantsApi.addManual(vacancyId, fd);
      onAdded();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add applicant");
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl bg-white">
        <div className="px-5 py-4 flex items-center justify-between" style={{ backgroundColor: "#0F2A4A" }}>
          <div className="flex items-center gap-2"><Upload className="h-4 w-4 text-teal-300" /><h3 className="text-sm font-bold text-white">{am ? "አመልካች ጨምር" : "Add Applicant Manually"}</h3></div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          {[
            { k: "fullName", label: am ? "ሙሉ ስም *" : "Full Name *", required: true, type: "text" },
            { k: "email",    label: am ? "ኢሜይል *"   : "Email *",     required: true, type: "email" },
            { k: "phone",    label: am ? "ስልክ"       : "Phone",       required: false, type: "tel" },
            { k: "skills",   label: am ? "ክህሎቶች"    : "Skills (comma-separated)", required: false, type: "text" },
          ].map(({ k, label, required, type }) => (
            <div key={k}>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{label}</label>
              <input type={type} required={required} value={form[k]} onChange={(e) => set(k, e.target.value)} className={inp} />
            </div>
          ))}
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ማስታወሻ" : "HR Notes"}</label>
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} className={`${inp} resize-none`} />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "CV/Resume (PDF, DOCX max 5MB)" : "CV / Resume (PDF, DOCX, max 5MB)"}</label>
            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 file:font-bold file:cursor-pointer" />
          </div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#D97706" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {am ? "ጨምር" : "Add Applicant"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Interview Schedule Modal ───────────────────────────────────
function InterviewModal({ am, applicant, onClose, onScheduled }) {
  const [form, setForm] = useState({
    scheduledAt: "", interviewType: "IN_PERSON", locationOrLink: "", interviewerId: "", notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#D97706]";

  const submit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await applicantsApi.scheduleInterview(applicant.id, {
        ...form,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        interviewerId: form.interviewerId || null,
        locationOrLink: form.locationOrLink || null,
        notes: form.notes || null,
      });
      onScheduled();
    } catch (err) { setError(err.response?.data?.error || "Failed"); } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl bg-white">
        <div className="px-5 py-4 flex items-center justify-between" style={{ backgroundColor: "#6366F1" }}>
          <div className="flex items-center gap-2"><Video className="h-4 w-4 text-indigo-100" /><h3 className="text-sm font-bold text-white">{am ? "ቃለ-ምልልስ ቅጠሰ" : "Schedule Interview"} — {applicant.fullName}</h3></div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          <div><label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ቀን እና ሰዓት *" : "Date & Time *"}</label>
            <input type="datetime-local" required value={form.scheduledAt} onChange={(e) => set("scheduledAt", e.target.value)} className={inp} /></div>
          <div><label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "አይነት" : "Interview Type"}</label>
            <select value={form.interviewType} onChange={(e) => set("interviewType", e.target.value)} className={inp}>
              <option value="IN_PERSON">In Person</option><option value="ONLINE">Online</option>
            </select></div>
          <div><label className="block text-[11px] font-semibold mb-1 text-slate-600">{form.interviewType === "ONLINE" ? "Meeting Link" : (am ? "ቦታ" : "Location")}</label>
            <input type="text" value={form.locationOrLink} onChange={(e) => set("locationOrLink", e.target.value)} className={inp} /></div>
          <div><label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ማስታወሻ" : "Notes"}</label>
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} className={`${inp} resize-none`} /></div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#6366F1" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
            {am ? "ቅጠሰ" : "Schedule"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function VacancyDetailPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();

  const isHR  = hasRole("SUPER_ADMIN","SYSTEM_ADMINISTRATOR","HR_OFFICER","DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL");
  const isMgr = hasRole("DEPARTMENT_HEAD","DEPUTY_DEPARTMENT_HEAD","SUPER_ADMIN","DIRECTOR_GENERAL");

  const [vacancy, setVacancy]           = useState(null);
  const [applicants, setApplicants]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch]             = useState("");
  const [showAdd, setShowAdd]           = useState(false);
  const [interviewTarget, setInterviewTarget] = useState(null);
  const [toast, setToast]               = useState(null);
  const [decisionComment, setDecisionComment] = useState("");
  const [deciding, setDeciding]         = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [v, a] = await Promise.all([jobVacanciesApi.get(id), applicantsApi.listByVacancy(id)]);
      setVacancy(v.data); setApplicants(a.data);
    } catch { navigate("/recruitment"); }
    finally { setLoading(false); }
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const changeStatus = async (applicantId, status) => {
    try {
      await applicantsApi.updateStatus(applicantId, { status });
      setToast(am ? "ተዘምኗል" : `Status → ${status}`); load();
    } catch (err) { setToast(err.response?.data?.error || "Failed"); }
  };

  const convertToEmployee = async (applicantId) => {
    if (!window.confirm(am ? "ይህን አመልካች ሠራተኛ ያደርጉ?" : "Convert this applicant to an Employee record?")) return;
    try {
      const r = await applicantsApi.convert(applicantId);
      setToast(`${am ? "ሠራተኛ ተፈጠረ" : "Employee created"}: ${r.data.employee.employeeId}`); load();
    } catch (err) { setToast(err.response?.data?.error || "Conversion failed"); }
  };

  const decide = async (action) => {
    setDeciding(true);
    try {
      await jobVacanciesApi.decide(id, { action, comment: decisionComment || null });
      setToast(`${action} — ${am ? "ተፈጽሟል" : "done"}`); load();
    } catch (err) { setToast(err.response?.data?.error || "Decision failed"); }
    finally { setDeciding(false); }
  };

  const filtered = applicants.filter((a) =>
    (statusFilter === "ALL" || a.status === statusFilter) &&
    (!search || a.fullName.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      (a.skills || "").toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-[#D97706]" /></div>;
  if (!vacancy) return null;

  const canApprove = isMgr && vacancy.status === "PENDING_APPROVAL" && (vacancy.managerId === user?.id || hasRole("SUPER_ADMIN"));

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Header */}
      <div className="px-6 py-10 text-white" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="mx-auto max-w-screen-xl">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate("/recruitment")} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 shrink-0"><ArrowLeft className="h-4 w-4" /></button>
              <div>
                <p className="text-xs text-white/50 font-mono mb-0.5">{vacancy.referenceCode}</p>
                <h1 className={`text-2xl font-bold ${am ? "font-ethiopic" : ""}`}>{vacancy.titleEn}</h1>
                <p className="text-white/60 text-sm mt-0.5">
                  {vacancy.locationType} · {vacancy.employmentType}
                  {vacancy.department && ` · ${vacancy.department.nameEn}`}
                  {vacancy.deadline && ` · Deadline: ${new Date(vacancy.deadline).toLocaleDateString()}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isHR && (
                <>
                  <Link to={`/recruitment/${id}/edit`}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white">
                    <Pencil className="h-3.5 w-3.5" />{am ? "አስተካክር" : "Edit"}
                  </Link>
                  {vacancy.status === "DRAFT" && (
                    <button onClick={async () => { await jobVacanciesApi.submit(id); setToast(am?"ቀረበ":"Submitted for approval"); load(); }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700">
                      <Send className="h-3.5 w-3.5" />{am ? "ለጸድቅ ላክ" : "Submit for Approval"}
                    </button>
                  )}
                  {vacancy.status === "APPROVED" && (
                    <button onClick={async () => { await jobVacanciesApi.publish(id); setToast(am?"ታተመ":"Published!"); load(); }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-xs text-white bg-green-600 hover:bg-green-700">
                      <CheckCircle className="h-3.5 w-3.5" />{am ? "አሳትም" : "Publish"}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Manager decision panel */}
          {canApprove && (
            <div className="mt-5 bg-amber-900/30 border border-amber-500/40 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-300 shrink-0" />
              <p className="text-amber-200 text-sm flex-1">{am ? "ይህ ቦታ ጸድቅዎን ይጠብቃል" : "This vacancy awaits your approval"}</p>
              <input value={decisionComment} onChange={(e) => setDecisionComment(e.target.value)}
                placeholder={am ? "አስተያየት (በምርጫ)" : "Comment (optional)"}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-800 bg-white border-0 outline-none flex-1 min-w-[180px]" />
              <div className="flex gap-2 shrink-0">
                <button disabled={deciding} onClick={() => decide("APPROVED")}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-green-600 hover:bg-green-700 disabled:opacity-50">
                  <CheckCircle className="h-3.5 w-3.5" />{am?"ፈቅድ":"Approve"}
                </button>
                <button disabled={deciding} onClick={() => decide("CHANGES_REQUESTED")}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50">
                  {am?"ቀይሩ":"Request Changes"}
                </button>
                <button disabled={deciding} onClick={() => decide("REJECTED")}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50">
                  <XCircle className="h-3.5 w-3.5" />{am?"ቀዳድ":"Reject"}
                </button>
              </div>
            </div>
          )}

          {/* Published link */}
          {vacancy.status === "PUBLISHED" && vacancy.applicationLink && (
            <div className="mt-4 flex items-center gap-3 bg-green-900/20 border border-green-500/30 rounded-xl px-4 py-2.5">
              <CheckCircle className="h-4 w-4 text-green-400 shrink-0" />
              <span className="text-green-200 text-xs">
                {am ? "አመልካቾች አገናኝ:" : "Application link:"} <span className="font-mono font-bold">/apply/{vacancy.applicationLink}</span>
              </span>
              <button onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/apply/${vacancy.applicationLink}`).then(() => setToast("Link copied!"))}
                className="ml-auto text-[10px] font-bold text-green-200 hover:text-white px-2 py-0.5 rounded bg-green-900/30 hover:bg-green-900/50">
                Copy Link
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Applicants section */}
      <div className="mx-auto max-w-screen-xl px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className={`text-lg font-bold text-[#0F2A4A] ${am?"font-ethiopic":""}`}>
            {am?"አመልካቾች":"Applicants"} ({applicants.length})
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={am?"ፈልግ...":"Search by name, email, skills..."}
              className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706] min-w-[200px]" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#D97706]">
              <option value="ALL">{am?"ሁሉም":"All statuses"}</option>
              {Object.keys(STATUS_COLORS).map((s) => <option key={s}>{s}</option>)}
            </select>
            {isHR && (
              <button onClick={() => setShowAdd(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl font-bold text-sm text-white"
                style={{ backgroundColor: "#D97706" }}>
                <Upload className="h-4 w-4" />{am?"ጨምር":"Add Manually"}
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {filtered.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-full bg-[#D97706] flex items-center justify-center text-white font-black text-sm shrink-0">
                  {a.fullName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-[#0F2A4A]">{a.fullName}</p>
                    <StatusBadge status={a.status} />
                    {a.source === "MANUAL" && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">HR ENTRY</span>}
                  </div>
                  <p className="text-xs text-slate-500">{a.email}{a.phone && ` · ${a.phone}`}</p>
                  {a.skills && <p className="text-[10px] text-[#D97706] mt-0.5">{a.skills}</p>}
                  {a.interview && (
                    <p className="text-[10px] text-indigo-600 mt-0.5 flex items-center gap-1">
                      <Video className="h-3 w-3" />
                      {new Date(a.interview.scheduledAt).toLocaleString()} · {a.interview.interviewType}
                      {a.interview.locationOrLink && ` · ${a.interview.locationOrLink}`}
                    </p>
                  )}
                  {a.hrNotes && <p className="text-[10px] text-slate-400 italic mt-0.5">{a.hrNotes}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0 flex-wrap justify-end">
                  {/* CV actions */}
                  {a.cvUrl && (
                    <>
                      <a href={a.cvUrl} target="_blank" rel="noopener noreferrer"
                        className="p-2 rounded-lg text-slate-400 hover:text-[#D97706] hover:bg-amber-50 transition-colors" title="View CV">
                        <Eye className="h-3.5 w-3.5" />
                      </a>
                      <a href={a.cvUrl} download={a.cvFilename || "CV.pdf"}
                        className="p-2 rounded-lg text-slate-400 hover:text-[#0D9488] hover:bg-teal-50 transition-colors" title="Download CV">
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </>
                  )}
                  {/* Status actions */}
                  {isHR && a.status === "PENDING_REVIEW" && (
                    <button onClick={() => changeStatus(a.id, "SHORTLISTED")}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100">
                      {am?"ሸጥ":"Shortlist"}
                    </button>
                  )}
                  {isHR && a.status === "SHORTLISTED" && (
                    <button onClick={() => setInterviewTarget(a)}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100">
                      {am?"ቃለ-ምልልስ":"Interview"}
                    </button>
                  )}
                  {isHR && ["SHORTLISTED","INTERVIEW_SCHEDULED"].includes(a.status) && (
                    <>
                      <button onClick={() => changeStatus(a.id, "APPROVED")}
                        className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-green-50 text-green-700 hover:bg-green-100">
                        {am?"ፈቅድ":"Approve"}
                      </button>
                      <button onClick={() => changeStatus(a.id, "REJECTED")}
                        className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100">
                        {am?"ቀዳድ":"Reject"}
                      </button>
                    </>
                  )}
                  {isHR && a.status === "APPROVED" && !a.onboarding?.employeeId && (
                    <button onClick={() => convertToEmployee(a.id)}
                      className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg text-white bg-[#0D9488] hover:bg-[#0F766E]">
                      <Award className="h-3 w-3" />{am?"ሠራተኛ አድርግ":"Onboard"}
                    </button>
                  )}
                  {a.onboarding?.employeeId && (
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-green-100 text-green-700">ONBOARDED</span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!filtered.length && (
            <div className="text-center py-12 text-gray-400">
              <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">{am?"አመልካቾች አልተገኙም":"No applicants found"}</p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showAdd && (
          <AddApplicantModal am={am} vacancyId={id}
            onClose={() => setShowAdd(false)}
            onAdded={() => { setShowAdd(false); setToast(am?"ታከለ":"Applicant added"); load(); }} />
        )}
        {interviewTarget && (
          <InterviewModal am={am} applicant={interviewTarget}
            onClose={() => setInterviewTarget(null)}
            onScheduled={() => { setInterviewTarget(null); setToast(am?"ቃለ-ምልልስ ቀጥሯል":"Interview scheduled"); load(); }} />
        )}
      </AnimatePresence>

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
