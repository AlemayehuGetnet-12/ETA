import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitBranch, Plus, Play, CheckCircle2, XCircle, ArrowLeft,
  X, Loader2, Pencil, Trash2, ChevronDown, ChevronRight,
  RefreshCw, Clock, CheckSquare, FileText, AlertCircle, Eye,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { workflowsApi, departmentsApi, rolesApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay: d } });

const WF_TYPES = ["INSPECTION","REPORT","DOCUMENT","LEAVE","HR","PROCUREMENT","FINANCIAL","PROJECT","CORRECTIVE","COMPLIANCE"];
const SUBJECT_TYPES = ["TASK","REPORT","DOCUMENT","LEAVE","INSPECTION","PROCUREMENT","OTHER"];
const STATUS_STYLES = {
  PENDING:     { bg: "#F1F5F9", text: "#64748B" },
  IN_PROGRESS: { bg: "#FEF9C3", text: "#854D0E" },
  APPROVED:    { bg: "#DCFCE7", text: "#15803D" },
  REJECTED:    { bg: "#FEE2E2", text: "#DC2626" },
  CANCELLED:   { bg: "#F1F5F9", text: "#64748B" },
  RETURNED:    { bg: "#FEF3C7", text: "#92400E" },
  ESCALATED:   { bg: "#EEF2FF", text: "#4F46E5" },
};
function StatusPill({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
  return <span className="text-[9px] font-black px-2 py-0.5 rounded-full whitespace-nowrap" style={{ backgroundColor: s.bg, color: s.text }}>{status}</span>;
}

// ── Step builder ───────────────────────────────────────────────
function StepBuilder({ steps, setSteps, roles }) {
  const addStep = () => setSteps((s) => [...s, { stepNumber: s.length + 1, name: "", approverRoleCode: "" }]);
  const removeStep = (i) => setSteps((s) => s.filter((_, idx) => idx !== i).map((st, idx) => ({ ...st, stepNumber: idx + 1 })));
  const update = (i, field, val) => setSteps((s) => s.map((st, idx) => idx === i ? { ...st, [field]: val } : st));
  const inp = "px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0D9488]";

  return (
    <div className="space-y-2">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
          <span className="w-6 h-6 rounded-full text-[10px] font-black flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: "#0D9488" }}>{step.stepNumber}</span>
          <input value={step.name} onChange={(e) => update(i, "name", e.target.value)}
            placeholder="Step name" required className={`${inp} flex-1 min-w-[120px]`} />
          <select value={step.approverRoleCode} onChange={(e) => update(i, "approverRoleCode", e.target.value)} className={`${inp} flex-1`}>
            <option value="">— Role (optional) —</option>
            {roles.map((r) => <option key={r.id} value={r.code}>{r.nameEn}</option>)}
          </select>
          <button type="button" onClick={() => removeStep(i)}
            className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 shrink-0">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <button type="button" onClick={addStep}
        className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-[#0D9488]/10 text-[#0F766E] hover:bg-[#0D9488]/20 transition-colors">
        <Plus className="h-3.5 w-3.5" /> Add step
      </button>
    </div>
  );
}

// ── Create / Edit Workflow modal ───────────────────────────────
function WorkflowFormModal({ am, workflow, departments, roles, onClose, onSaved }) {
  const isEdit = !!workflow?.id;
  const [form, setForm] = useState({
    code: workflow?.code || "",
    nameEn: workflow?.nameEn || "",
    nameAm: workflow?.nameAm || "",
    type: workflow?.type || "REPORT",
    departmentId: workflow?.departmentId || "",
    isActive: workflow?.isActive ?? true,
  });
  const [steps, setSteps] = useState(() => workflow?.steps || [{ stepNumber: 1, name: "", approverRoleCode: "" }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    if (!steps.length || steps.some((s) => !s.name)) { setError("All steps need a name"); return; }
    setError(""); setLoading(true);
    try {
      const payload = { ...form, departmentId: form.departmentId || null, steps };
      if (isEdit) await workflowsApi.update(workflow.id, payload);
      else        await workflowsApi.create(payload);
      onSaved(isEdit ? (am ? "ተዘምኗል" : "Updated") : (am ? "ተፈጠረ" : "Created"));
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
        <div className="px-5 py-4 flex items-center justify-between shrink-0 text-white" style={{ backgroundColor: "#0F2A4A" }}>
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-teal-300" />
            <h3 className="text-sm font-bold">{isEdit ? (am ? "ሥራ ፍሰት አስተካክር" : "Edit Workflow") : (am ? "አዲስ ሥራ ፍሰት" : "New Workflow")}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ኮድ" : "Code (UPPER_SNAKE)"}</label>
              <input type="text" required disabled={isEdit} value={form.code}
                onChange={(e) => set("code", e.target.value.toUpperCase())}
                className={`${inp} disabled:bg-slate-50 disabled:text-slate-400`} placeholder="REPORT_APPROVAL" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "አይነት" : "Type"}</label>
              <select value={form.type} onChange={(e) => set("type", e.target.value)} className={inp}>
                {WF_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (እንግሊዝኛ)" : "Name (English)"}</label>
              <input type="text" required value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} className={inp} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ስም (አማርኛ)" : "Name (Amharic)"}</label>
              <input type="text" required value={form.nameAm} onChange={(e) => set("nameAm", e.target.value)} className={`${inp} font-ethiopic`} />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "መምሪያ (በምርጫ)" : "Department (optional)"}</label>
            <select value={form.departmentId} onChange={(e) => set("departmentId", e.target.value)} className={inp}>
              <option value="">{am ? "— ሁሉም መምሪያዎች —" : "— All departments —"}</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
            </select>
          </div>

          <div>
            <p className="text-[11px] font-bold text-slate-600 mb-2 flex items-center gap-1.5">
              <GitBranch className="h-3.5 w-3.5 text-[#0D9488]" />
              {am ? "የጸድቅ ደረጃዎች" : "Approval steps"}
              <span className="text-slate-400 font-normal">({steps.length})</span>
            </p>
            <StepBuilder steps={steps} setSteps={setSteps} roles={roles} />
          </div>

          {isEdit && (
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="accent-[#0D9488]" />
              {am ? "ንቁ" : "Active"}
            </label>
          )}

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200">
              {am ? "ተወው" : "Cancel"}
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
              style={{ backgroundColor: "#0D9488" }}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {am ? "አስቀምጥ" : "Save"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Start Instance modal ───────────────────────────────────────
function StartInstanceModal({ am, workflow, onClose, onStarted }) {
  const [form, setForm] = useState({ titleEn: "", titleAm: "", subjectType: "REPORT", subjectId: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]";

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const r = await workflowsApi.startInstance({
        workflowId: workflow.id,
        subjectType: form.subjectType,
        subjectId: form.subjectId || null,
        titleEn: form.titleEn,
        titleAm: form.titleAm || undefined,
      });
      onStarted(r.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to start");
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl bg-white">
        <div className="px-5 py-4 flex items-center justify-between" style={{ backgroundColor: "#059669" }}>
          <div className="flex items-center gap-2">
            <Play className="h-4 w-4 text-green-100" />
            <h3 className="text-sm font-bold text-white">{am ? "ሂደት ጀምር" : "Start Workflow"}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3.5">
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <span className="font-bold text-slate-700">{workflow.nameEn}</span> · {workflow.type} · {(workflow.steps?.length || 0)} {am ? "ደረጃዎች" : "steps"}
          </p>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (እንግሊዝኛ)" : "Title (English)"}</label>
            <input type="text" required value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} className={inp} placeholder="e.g. Q4 Compliance Report" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ርዕስ (አማርኛ)" : "Title (Amharic)"}</label>
            <input type="text" value={form.titleAm} onChange={(e) => set("titleAm", e.target.value)} className={`${inp} font-ethiopic`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ዓይነት" : "Subject type"}</label>
              <select value={form.subjectType} onChange={(e) => set("subjectType", e.target.value)} className={inp}>
                {SUBJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-slate-600">{am ? "ዓይነት ID (በምርጫ)" : "Subject ID (optional)"}</label>
              <input type="text" value={form.subjectId} onChange={(e) => set("subjectId", e.target.value)} className={inp} placeholder="linked record ID" />
            </div>
          </div>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
            style={{ backgroundColor: "#059669" }}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {am ? "ጀምር" : "Start"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Instance detail / Act drawer ───────────────────────────────
function InstanceDrawer({ instance: initInst, am, canAct, onClose, onActed }) {
  const [instance, setInstance] = useState(initInst);
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState("APPROVED");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try { const r = await workflowsApi.getInstance(instance.id); setInstance(r.data); } catch { /* ignore */ }
    finally { setRefreshing(false); }
  };

  const act = async () => {
    if (!comment.trim() && action === "REJECTED") { setError(am ? "ምክንያት ያስፈልጋል" : "Rejection reason required"); return; }
    setError(""); setLoading(true);
    try {
      const r = await workflowsApi.act(instance.id, { action, comment: comment || undefined });
      setInstance({ ...instance, status: r.data.status, currentStep: r.data.currentStep });
      onActed(am ? "ተፈጽሟል" : `Step ${action.toLowerCase()}`);
    } catch (err) {
      setError(err.response?.data?.error || "Action failed");
    } finally { setLoading(false); }
  };

  const steps = instance.workflow?.steps || [];
  const isActive = instance.status === "IN_PROGRESS";
  const isFinal = ["APPROVED","REJECTED","CANCELLED","RETURNED"].includes(instance.status);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,22,40,0.75)" }} onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl bg-white max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 flex items-center justify-between shrink-0 text-white"
          style={{ backgroundColor: STATUS_STYLES[instance.status]?.text ? "#0F2A4A" : "#0F2A4A" }}>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{instance.titleEn}</p>
            <p className="text-[11px] text-white/60">{instance.workflow?.nameEn} · {instance.subjectType}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-3">
            <StatusPill status={instance.status} />
            <button onClick={refresh} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
              <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            </button>
            <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10"><X className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Step tracker */}
          {steps.length > 0 && (
            <div>
              <p className="text-[11px] font-bold text-slate-600 mb-3">{am ? "ሂደት ደረጃዎች" : "Approval chain"}</p>
              <div className="flex items-start gap-0">
                {steps.map((step, i) => {
                  const stepNum = step.stepNumber || i + 1;
                  const approval = instance.approvals?.find((a) => a.stepNumber === stepNum);
                  const isCurrent = isActive && instance.currentStep === stepNum;
                  const isDone = approval?.action;
                  const color = isDone
                    ? (approval.action === "APPROVED" ? "#059669" : approval.action === "REJECTED" ? "#DC2626" : "#D97706")
                    : isCurrent ? "#0D9488" : "#CBD5E1";
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center">
                      <div className="relative flex items-center w-full">
                        {i > 0 && <div className="flex-1 h-0.5 -mr-1" style={{ backgroundColor: isDone ? color : "#E2E8F0" }} />}
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center font-black text-xs text-white z-10 shrink-0 border-2",
                          isCurrent && "ring-2 ring-offset-2 ring-[#0D9488]")}
                          style={{ backgroundColor: color, borderColor: color }}>
                          {isDone ? (approval.action === "APPROVED" ? "✓" : "✗") : stepNum}
                        </div>
                        {i < steps.length - 1 && <div className="flex-1 h-0.5 -ml-1" style={{ backgroundColor: isDone ? "#E2E8F0" : "#E2E8F0" }} />}
                      </div>
                      <p className="text-[9px] font-bold text-center mt-1.5 px-1 max-w-[80px] truncate" style={{ color }}>
                        {step.name}
                      </p>
                      {step.approverRoleCode && (
                        <p className="text-[8px] text-slate-400 text-center truncate max-w-[80px]">{step.approverRoleCode}</p>
                      )}
                      {approval && (
                        <p className="text-[8px] text-slate-400 text-center mt-0.5">{approval.approver?.nameEn?.split(" ")[0]}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Approval trail */}
          {instance.approvals?.length > 0 && (
            <div>
              <p className="text-[11px] font-bold text-slate-600 mb-2">{am ? "የጸድቅ ዱካ" : "Approval trail"}</p>
              <div className="space-y-2">
                {instance.approvals.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <span className="w-5 h-5 rounded-full text-[9px] font-black flex items-center justify-center text-white shrink-0 mt-0.5"
                      style={{ backgroundColor: a.action === "APPROVED" ? "#059669" : a.action === "REJECTED" ? "#DC2626" : "#D97706" }}>
                      {a.stepNumber}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800">
                        {a.approver?.nameEn} <span className="font-normal text-slate-400">· {a.action}</span>
                      </p>
                      {a.comment && <p className="text-[10px] text-slate-500 mt-0.5 italic">"{a.comment}"</p>}
                      <p className="text-[9px] text-slate-400">{a.decidedAt ? new Date(a.decidedAt).toLocaleString() : "—"}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Act panel */}
          {canAct && isActive && (
            <div className="bg-[#0D9488]/5 border border-[#0D9488]/20 rounded-xl p-4 space-y-3">
              <p className="text-[11px] font-bold text-[#0F766E]">
                {am ? `ደረጃ ${instance.currentStep}: ውሳኔ ይስጡ` : `Step ${instance.currentStep}: Your decision`}
              </p>
              <div className="flex gap-2">
                {["APPROVED","REJECTED","RETURNED","DELEGATED"].map((a) => (
                  <button key={a} type="button" onClick={() => setAction(a)}
                    className={cn("text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-colors",
                      action === a ? "text-white border-transparent" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}
                    style={action === a ? { backgroundColor: a === "APPROVED" ? "#059669" : a === "REJECTED" ? "#DC2626" : "#D97706" } : undefined}>
                    {a}
                  </button>
                ))}
              </div>
              <input value={comment} onChange={(e) => setComment(e.target.value)}
                placeholder={am ? "አስተያየት (ምክንያት ለሚቀደዱ አስፈላጊ)" : "Comment (required for REJECTED/RETURNED)"}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D9488]" />
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button onClick={act} disabled={loading}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-60 w-full"
                style={{ backgroundColor: action === "APPROVED" ? "#059669" : action === "REJECTED" ? "#DC2626" : "#D97706" }}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : action === "APPROVED" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                {action}
              </button>
            </div>
          )}

          {isFinal && (
            <div className="text-center py-4">
              <p className="text-sm font-bold" style={{ color: STATUS_STYLES[instance.status]?.text || "#0F2A4A" }}>
                {am ? `ሂደቱ ${instance.status} ሆኗል` : `Workflow ${instance.status}`}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main page ──────────────────────────────────────────────────
export default function WorkflowPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const { hasRole } = useAuth();

  const canDefine = hasRole("SUPER_ADMIN","SYSTEM_ADMINISTRATOR","DIRECTOR_GENERAL","DEPUTY_DG","DEPUTY_DIRECTOR_GENERAL");
  const canStart  = true; // any authenticated user can start an instance
  const canAct    = true; // instance drawer checks approver match server-side

  const [view, setView] = useState("definitions"); // definitions | instances
  const [workflows, setWorkflows] = useState([]);
  const [instances, setInstances] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formWf, setFormWf] = useState(null);
  const [startWf, setStartWf] = useState(null);
  const [detailInst, setDetailInst] = useState(null);
  const [toast, setToast] = useState(null);

  const loadDefinitions = useCallback(async () => {
    setLoading(true);
    try {
      const [wf, depts, r] = await Promise.all([workflowsApi.list(), departmentsApi.list(), rolesApi.list()]);
      setWorkflows(wf.data);
      setDepartments(depts.data);
      setRoles(r.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  const loadInstances = useCallback(async () => {
    setLoading(true);
    try {
      const r = await workflowsApi.myInstances();
      setInstances(r.data);
    } catch { /* handled globally */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (view === "definitions") loadDefinitions();
    else loadInstances();
  }, [view, loadDefinitions, loadInstances]);

  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3000); return () => clearTimeout(id); }, [toast]);

  const handleDelete = async (wf) => {
    if (!window.confirm(`${am ? "ሥራ ፍሰቱን ይሰርዙ?" : "Delete workflow:"} ${wf.code}`)) return;
    try {
      await workflowsApi.delete(wf.id);
      setToast(am ? "ተሰርዟል" : "Deleted");
      loadDefinitions();
    } catch (err) { setToast(err.response?.data?.error || "Delete failed"); }
  };

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-12 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 60%,#6366F1,transparent 50%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#DC2626" }} />
        <div className="relative mx-auto max-w-screen-xl">
          <motion.div {...fade(0)} className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-3"
                style={{ backgroundColor: "rgba(99,102,241,0.2)", color: "#A5B4FC", border: "1px solid rgba(99,102,241,0.35)" }}>
                <GitBranch className="h-3.5 w-3.5" />
                {am ? "ሥራ ፍሰት ሞተር" : "Workflow Engine"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`}>
                {am ? "አወቃቀሩ ሥራ ፍሰቶች" : "Approval Workflows"}
              </h1>
              <p className={`text-white/60 text-sm ${am ? "font-ethiopic" : ""}`}>
                {am ? "ብዙ-ደረጃ የጸድቅ ሰንሰለቶች — ፍጠር፣ ጀምር፣ ፈቅድ ወይም ቀዳድ" : "Multi-step approval chains — define, start, approve or reject"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => view === "definitions" ? loadDefinitions() : loadInstances()}
                className="p-2.5 rounded-xl" style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
              </button>
              {canDefine && view === "definitions" && (
                <button onClick={() => setFormWf({})}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm text-white hover:scale-[1.02] transition-all"
                  style={{ backgroundColor: "#6366F1" }}>
                  <Plus className="h-4 w-4" /> {am ? "አዲስ ሥራ ፍሰት" : "New Workflow"}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* View tabs */}
      <div className="sticky top-11 z-20 border-b bg-white shadow-sm">
        <div className="mx-auto max-w-screen-xl px-6 py-2.5 flex items-center gap-3">
          <div className="flex gap-1">
            {[
              { key: "definitions", icon: GitBranch, labelEn: "Definitions", labelAm: "ፍቺዎች" },
              { key: "instances",   icon: Play,       labelEn: "My Instances", labelAm: "የእኔ ሂደቶች" },
            ].map(({ key, icon: Icon, labelEn, labelAm }) => (
              <button key={key} onClick={() => setView(key)}
                className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors",
                  view === key ? "bg-[#6366F1] text-white" : "text-slate-500 hover:bg-slate-100")}>
                <Icon className="h-3.5 w-3.5" />
                {am ? labelAm : labelEn}
              </button>
            ))}
          </div>
          <span className="ml-auto text-xs text-gray-400">
            {view === "definitions" ? `${workflows.length} ${am ? "ሥራ ፍሰቶች" : "workflows"}` : `${instances.length} ${am ? "ሂደቶች" : "instances"}`}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-screen-xl px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
          </div>
        ) : view === "definitions" ? (
          // ── DEFINITIONS ────────────────────────────────────────
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {workflows.map((wf, i) => (
              <motion.div key={wf.id} {...fade(i * 0.03)}
                className={cn("bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-all", !wf.isActive && "opacity-60")}
                style={{ borderTop: "3px solid #6366F1" }}>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F2A4A] truncate">{wf.nameEn}</p>
                      <p className="text-[11px] text-slate-400 truncate font-ethiopic">{wf.nameAm}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#6366F1]/10 text-[#4F46E5]">{wf.type}</span>
                      {!wf.isActive && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">INACTIVE</span>}
                    </div>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400 mb-2">{wf.code}</p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <GitBranch className="h-3 w-3" />
                    <span>{wf.steps?.length || 0} {am ? "ደረጃዎች" : "steps"}</span>
                    {wf.department && <><span>·</span><span>{wf.department.nameEn}</span></>}
                    {wf._count?.instances != null && <><span>·</span><span>{wf._count.instances} {am ? "ሂደቶች" : "runs"}</span></>}
                  </div>
                  {/* Step preview */}
                  {wf.steps?.length > 0 && (
                    <div className="flex items-center gap-1 mt-3 overflow-x-auto">
                      {wf.steps.map((s, si) => (
                        <span key={si} className="flex items-center gap-0.5 shrink-0">
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#6366F1]/10 text-[#4F46E5] whitespace-nowrap">{s.name}</span>
                          {si < wf.steps.length - 1 && <ChevronRight className="h-3 w-3 text-slate-300 shrink-0" />}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="px-4 py-3 border-t border-slate-100 flex items-center gap-1">
                  {canStart && wf.isActive && (
                    <button onClick={() => setStartWf(wf)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white mr-auto"
                      style={{ backgroundColor: "#059669" }}>
                      <Play className="h-3 w-3" /> {am ? "ጀምር" : "Start"}
                    </button>
                  )}
                  {canDefine && (
                    <>
                      <button onClick={() => setFormWf(wf)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#6366F1] hover:bg-[#6366F1]/10 transition-colors" title="Edit">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(wf)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
            {!workflows.length && (
              <div className="col-span-full text-center py-16 text-gray-400">
                <GitBranch className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am ? "ሥራ ፍሰቶች የሉም" : "No workflows defined yet"}</p>
                {canDefine && (
                  <button onClick={() => setFormWf({})} className="mt-3 text-sm font-bold text-[#6366F1] hover:underline">
                    + {am ? "ፍጠር" : "Create the first one"}
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          // ── INSTANCES ──────────────────────────────────────────
          <div className="space-y-3">
            {instances.map((inst, i) => (
              <motion.div key={inst.id} {...fade(i * 0.03)}
                onClick={() => setDetailInst(inst)}
                className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 hover:shadow-md transition-all cursor-pointer"
                style={{ borderLeft: "3px solid #6366F1" }}>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate text-[#0F2A4A]">{inst.titleEn}</p>
                  <p className="text-[11px] text-slate-400 truncate">{inst.workflow?.nameEn} · step {inst.currentStep}/{inst.workflow?.steps?.length || "?"}</p>
                </div>
                <StatusPill status={inst.status} />
                <span className="text-[10px] text-slate-400 shrink-0">
                  {new Date(inst.createdAt).toLocaleDateString()}
                </span>
                <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />
              </motion.div>
            ))}
            {!instances.length && (
              <div className="text-center py-16 text-gray-400">
                <Play className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{am ? "ሂደቶች የሉም" : "No workflow instances yet"}</p>
                <button onClick={() => setView("definitions")} className="mt-2 text-xs font-bold text-[#6366F1] hover:underline">
                  {am ? "ሥራ ፍሰቶች ይመልከቱ" : "Browse workflow definitions"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {formWf !== null && (
          <WorkflowFormModal am={am} workflow={formWf.code ? formWf : null} departments={departments} roles={roles}
            onClose={() => setFormWf(null)}
            onSaved={(msg) => { setFormWf(null); setToast(msg); loadDefinitions(); }} />
        )}
        {startWf && (
          <StartInstanceModal am={am} workflow={startWf}
            onClose={() => setStartWf(null)}
            onStarted={(inst) => { setStartWf(null); setToast(am ? "ሂደቱ ተጀምሯል" : `Started: ${inst.titleEn}`); setView("instances"); loadInstances(); }} />
        )}
        {detailInst && (
          <InstanceDrawer instance={detailInst} am={am} canAct={canAct}
            onClose={() => setDetailInst(null)}
            onActed={(msg) => { setToast(msg); loadInstances(); }} />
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
