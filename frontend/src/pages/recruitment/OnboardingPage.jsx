/**
 * OnboardingPage — view & track the onboarding checklist for a converted applicant.
 * Linked from VacancyDetailPage after "Onboard" action.
 */
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckSquare, Square, ArrowLeft, Loader2, Award, User, Briefcase } from "lucide-react";
import { applicantsApi } from "@/lib/api";

export default function OnboardingPage() {
  const { id } = useParams(); // applicant id
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);

  const load = useCallback(async () => {
    try {
      const r = await applicantsApi.getOnboarding(id);
      setData(r.data);
    } catch { navigate(-1); }
    finally { setLoading(false); }
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (taskId) => {
    setToggling(taskId);
    try {
      const r = await applicantsApi.toggleTask(id, taskId);
      setData((d) => ({ ...d, tasks: r.data.tasks, completedAt: r.data.completedAt }));
    } catch { /* handled globally */ }
    finally { setToggling(null); }
  };

  if (loading) return <div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-[#0D9488]" /></div>;
  if (!data) return null;

  const tasks = data.tasks || [];
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      <div className="px-6 py-10 text-white" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="mx-auto max-w-screen-md flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Onboarding Checklist</h1>
            {data.employee && <p className="text-white/60 text-sm">{data.employee.employeeId} · {data.employee.titleEn}</p>}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-md px-6 py-8 space-y-4">
        {/* Progress */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-[#0F2A4A]">Progress</p>
            <span className="text-2xl font-black" style={{ color: pct === 100 ? "#059669" : "#0D9488" }}>{pct}%</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: pct === 100 ? "#059669" : "#0D9488" }} />
          </div>
          <p className="text-xs text-slate-400 mt-2">{done} of {tasks.length} tasks completed</p>
          {data.completedAt && (
            <p className="text-xs text-green-600 font-bold mt-1 flex items-center gap-1">
              <Award className="h-3.5 w-3.5" /> Onboarding completed on {new Date(data.completedAt).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Task list */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {tasks.map((task, i) => (
            <motion.button key={task.id} onClick={() => toggle(task.id)} disabled={toggling === task.id}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className={`w-full flex items-center gap-4 px-5 py-4 text-left transition-colors ${i > 0 ? "border-t border-slate-100" : ""} ${task.done ? "bg-green-50/50" : "hover:bg-slate-50"}`}>
              {toggling === task.id
                ? <Loader2 className="h-5 w-5 animate-spin text-slate-400 shrink-0" />
                : task.done
                  ? <CheckSquare className="h-5 w-5 text-green-600 shrink-0" />
                  : <Square className="h-5 w-5 text-slate-300 shrink-0" />}
              <span className={`text-sm font-medium ${task.done ? "text-green-700 line-through decoration-green-400" : "text-slate-700"}`}>
                {task.label}
              </span>
              {task.done && <span className="ml-auto text-[9px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">Done</span>}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
