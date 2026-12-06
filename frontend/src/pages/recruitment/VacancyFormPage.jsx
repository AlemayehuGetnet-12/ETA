/**
 * VacancyFormPage — Create or Edit a job vacancy.
 * HR Officer only.
 */
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Save, Loader2, ArrowLeft, Briefcase } from "lucide-react";
import { jobVacanciesApi, departmentsApi, usersApi } from "@/lib/api";

const LOC_TYPES = ["ON_SITE", "REMOTE", "HYBRID"];
const EMP_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"];

export default function VacancyFormPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [form, setForm] = useState({
    titleEn: "", titleAm: "", descriptionEn: "", responsibilitiesEn: "", requirementsEn: "",
    departmentId: "", managerId: "", locationType: "ON_SITE", employmentType: "FULL_TIME",
    openPositions: 1, salaryMin: "", salaryMax: "", showSalary: false, deadline: "",
  });
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers]       = useState([]);
  const [loading, setLoading]         = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [error, setError]             = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#D97706]";

  useEffect(() => {
    departmentsApi.list().then((r) => setDepartments(r.data)).catch(() => {});
    usersApi.list({ roleCode: "DEPARTMENT_HEAD" }).then((r) => setManagers(r.data)).catch(() => {});
    if (isEdit) {
      jobVacanciesApi.get(id).then((r) => {
        const v = r.data;
        setForm({
          titleEn: v.titleEn || "", titleAm: v.titleAm || "",
          descriptionEn: v.descriptionEn || "", responsibilitiesEn: v.responsibilitiesEn || "",
          requirementsEn: v.requirementsEn || "", departmentId: v.departmentId || "",
          managerId: v.managerId || "", locationType: v.locationType || "ON_SITE",
          employmentType: v.employmentType || "FULL_TIME", openPositions: v.openPositions || 1,
          salaryMin: v.salaryMin ?? "", salaryMax: v.salaryMax ?? "",
          showSalary: v.showSalary || false,
          deadline: v.deadline ? v.deadline.slice(0, 10) : "",
        });
        setFetchLoading(false);
      }).catch(() => setFetchLoading(false));
    }
  }, [id, isEdit]);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const payload = {
        ...form,
        openPositions: Number(form.openPositions) || 1,
        salaryMin: form.salaryMin !== "" ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax !== "" ? Number(form.salaryMax) : null,
        departmentId: form.departmentId || null,
        managerId: form.managerId || null,
        deadline: form.deadline ? new Date(form.deadline + "T23:59:59").toISOString() : null,
      };
      if (isEdit) await jobVacanciesApi.update(id, payload);
      else        await jobVacanciesApi.create(payload);
      navigate("/recruitment");
    } catch (err) {
      const detail = err.response?.data?.issues?.map((i) => i.message).join("; ");
      setError(detail || err.response?.data?.error || "Save failed");
    } finally { setLoading(false); }
  };

  if (fetchLoading) return <div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-[#D97706]" /></div>;

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Header */}
      <div className="px-6 py-10 text-white" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="mx-auto max-w-screen-lg flex items-center gap-3">
          <button onClick={() => navigate("/recruitment")} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className={`text-2xl font-bold ${am ? "font-ethiopic" : ""}`}>
              {isEdit ? (am ? "ቦታ አስተካክር" : "Edit Vacancy") : (am ? "አዲስ ቦታ ፍጠር" : "Create New Vacancy")}
            </h1>
            <p className="text-white/60 text-sm">{am ? "ሁሉም መስኮች ያስፈልጉ አይደሉም" : "Fill in the details — required fields are marked"}</p>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="mx-auto max-w-screen-lg px-6 py-8 space-y-6">
        {/* Basic info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#0F2A4A] flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#D97706]" />{am ? "መሠረታዊ መረጃ" : "Basic Information"}
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (እንግሊዝኛ) *" : "Job Title (English) *"}</label>
              <input type="text" required value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} className={inp} placeholder="Senior Radiation Safety Inspector" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (አማርኛ)" : "Job Title (Amharic)"}</label>
              <input type="text" value={form.titleAm} onChange={(e) => set("titleAm", e.target.value)} className={`${inp} font-ethiopic`} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መምሪያ" : "Department"}</label>
              <select value={form.departmentId} onChange={(e) => set("departmentId", e.target.value)} className={inp}>
                <option value="">{am ? "— ምረጥ —" : "— Select —"}</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የክፍል ኃላፊ (ጸዳቂ)" : "Department Manager (Approver)"}</label>
              <select value={form.managerId} onChange={(e) => set("managerId", e.target.value)} className={inp}>
                <option value="">{am ? "— ምረጥ —" : "— Select —"}</option>
                {managers.map((m) => <option key={m.id} value={m.id}>{m.nameEn}</option>)}
              </select>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ቦታ አይነት" : "Location Type"}</label>
              <select value={form.locationType} onChange={(e) => set("locationType", e.target.value)} className={inp}>
                {LOC_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የቅጥር አይነት" : "Employment Type"}</label>
              <select value={form.employmentType} onChange={(e) => set("employmentType", e.target.value)} className={inp}>
                {EMP_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ክፍት ቦታዎች" : "Open Positions"}</label>
              <input type="number" min="1" value={form.openPositions} onChange={(e) => set("openPositions", e.target.value)} className={inp} />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "የቅጣሪ ቀን" : "Application Deadline"}</label>
              <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className={inp} />
            </div>
            <div className="flex items-end gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer pb-2">
                <input type="checkbox" checked={form.showSalary} onChange={(e) => set("showSalary", e.target.checked)} className="accent-[#D97706]" />
                {am ? "ደሞዝ አሳይ" : "Show salary range"}
              </label>
            </div>
          </div>
          {form.showSalary && (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ዝቅ. ደሞዝ (ETB)" : "Min Salary (ETB)"}</label>
                <input type="number" value={form.salaryMin} onChange={(e) => set("salaryMin", e.target.value)} className={inp} placeholder="e.g. 15000" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ከፍ. ደሞዝ (ETB)" : "Max Salary (ETB)"}</label>
                <input type="number" value={form.salaryMax} onChange={(e) => set("salaryMax", e.target.value)} className={inp} placeholder="e.g. 25000" />
              </div>
            </div>
          )}
        </div>

        {/* Job details */}
        {[
          { key: "descriptionEn",       label: am ? "ስለ ሥራ" : "Job Description" },
          { key: "responsibilitiesEn",  label: am ? "ዋና ኃላፊነቶች" : "Key Responsibilities" },
          { key: "requirementsEn",      label: am ? "ብቃቶችና መስፈርቶች" : "Qualifications & Requirements" },
        ].map(({ key, label }) => (
          <div key={key} className="bg-white rounded-2xl border border-slate-200 p-5">
            <label className="block text-sm font-bold text-[#0F2A4A] mb-2">{label}</label>
            <textarea rows={6} value={form[key]} onChange={(e) => set(key, e.target.value)}
              placeholder={`${label}...`}
              className={`${inp} resize-none`} />
          </div>
        ))}

        {error && <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-xl">{error}</p>}

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate("/recruitment")}
            className="px-6 py-3 rounded-xl font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200">
            {am ? "ሰርዝ" : "Cancel"}
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#D97706" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {loading ? (am ? "በማስቀመጥ ላይ..." : "Saving...") : (am ? "አስቀምጥ" : "Save Vacancy")}
          </button>
        </div>
      </form>
    </div>
  );
}
