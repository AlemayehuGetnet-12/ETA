/**
 * PublicApplicationPage — public-facing job application form.
 * Accessible without login via /apply/:link
 */
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, Upload, CheckCircle, Loader2, AlertCircle, MapPin, Clock, Users } from "lucide-react";
import { jobVacanciesApi, applicantsApi } from "@/lib/api";
import ETALogo from "@/components/brand/ETALogo";

export default function PublicApplicationPage() {
  const { link } = useParams();
  const [vacancy, setVacancy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", coverLetter: "", skills: "" });
  const [file, setFile] = useState(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#D97706]";

  useEffect(() => {
    jobVacanciesApi.getByLink(link)
      .then((r) => setVacancy(r.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [link]);

  const submit = async (e) => {
    e.preventDefault(); setError(""); setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      if (file) fd.append("cv", file);
      await applicantsApi.apply(link, fd);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || "Submission failed. Please try again.");
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[#D97706]" /></div>;

  if (notFound) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center bg-slate-50">
      <AlertCircle className="h-12 w-12 text-slate-300" />
      <h1 className="text-xl font-bold text-slate-700">Vacancy Not Found</h1>
      <p className="text-slate-500 max-w-md">This vacancy link is invalid, the posting has closed, or the deadline has passed.</p>
      <a href="/" className="text-sm font-bold text-[#D97706] hover:underline">← Back to ETA Website</a>
    </div>
  );

  if (submitted) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8 text-center" style={{ backgroundColor: "#F8FAFC" }}>
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
        <CheckCircle className="h-10 w-10 text-green-600" />
      </div>
      <div>
        <h1 className="text-2xl font-bold text-[#0F2A4A] mb-2">Application Submitted!</h1>
        <p className="text-slate-500 max-w-md">Thank you for applying for <strong>{vacancy.titleEn}</strong>. We will review your application and contact you regarding the next steps.</p>
      </div>
      <a href="/" className="text-sm font-bold text-[#D97706] hover:underline">← Visit ETA Website</a>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top bar */}
      <div className="px-6 py-4 shadow-sm flex items-center justify-between" style={{ backgroundColor: "#0F2A4A" }}>
        <ETALogo size="sm" showText />
        <span className="text-white/60 text-xs">Careers Portal</span>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Vacancy header */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-6">
          <div className="p-6" style={{ backgroundColor: "#0F2A4A" }}>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold mb-3 bg-green-500/20 text-green-300">
              <Briefcase className="h-3 w-3" /> Now Hiring
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">{vacancy.titleEn}</h1>
            <div className="flex flex-wrap gap-3 text-white/60 text-xs">
              {vacancy.department && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{vacancy.department.nameEn}</span>}
              <span>{vacancy.locationType} · {vacancy.employmentType}</span>
              {vacancy.deadline && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />Deadline: {new Date(vacancy.deadline).toLocaleDateString()}</span>}
              {vacancy.openPositions > 1 && <span className="flex items-center gap-1"><Users className="h-3 w-3" />{vacancy.openPositions} open positions</span>}
            </div>
          </div>
          {(vacancy.descriptionEn || vacancy.requirementsEn) && (
            <div className="p-6 space-y-4 text-sm text-slate-600">
              {vacancy.descriptionEn && <div><p className="font-bold text-slate-800 mb-1">About the Role</p><p className="whitespace-pre-line">{vacancy.descriptionEn}</p></div>}
              {vacancy.requirementsEn && <div><p className="font-bold text-slate-800 mb-1">Requirements</p><p className="whitespace-pre-line">{vacancy.requirementsEn}</p></div>}
            </div>
          )}
        </motion.div>

        {/* Application form */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-[#0F2A4A] mb-5">Apply for this Position</h2>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-600">Full Name *</label>
                <input type="text" required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className={inp} placeholder="Abebe Kebede" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-600">Email Address *</label>
                <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className={inp} placeholder="abebe@example.com" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-600">Phone Number</label>
                <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inp} placeholder="+251..." />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-600">Key Skills</label>
                <input type="text" value={form.skills} onChange={(e) => set("skills", e.target.value)} className={inp} placeholder="e.g. Radiation Safety, ISO 9001" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600">Cover Letter</label>
              <textarea rows={4} value={form.coverLetter} onChange={(e) => set("coverLetter", e.target.value)}
                placeholder="Briefly describe why you're a great fit for this role..."
                className={`${inp} resize-none`} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600">CV / Resume <span className="text-slate-400 font-normal">(PDF, DOC, DOCX — max 5MB)</span></label>
              <div className="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#D97706] transition-colors cursor-pointer"
                onClick={() => document.getElementById("cv-input").click()}>
                <Upload className="h-5 w-5 text-slate-400 shrink-0" />
                <div className="text-sm text-slate-500">
                  {file ? <span className="font-semibold text-[#D97706]">{file.name}</span> : "Click to upload your CV"}
                </div>
              </div>
              <input id="cv-input" type="file" accept=".pdf,.doc,.docx" className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <button type="submit" disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white disabled:opacity-60"
              style={{ backgroundColor: "#D97706" }}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Briefcase className="h-4 w-4" />}
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
