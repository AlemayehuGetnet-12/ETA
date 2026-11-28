import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  MapPin, ArrowLeft, Users, Activity, Building2,
  FileText, ClipboardList, Loader2, AlertCircle
} from "lucide-react";
import { orgApi, tasksApi, reportsApi } from "@/lib/api";
import { getName, getMandate, cn } from "@/lib/utils";
import Breadcrumb from "@/components/ui/Breadcrumb";
import KpiCard from "@/components/ui/KpiCard";

const BRANCH_META = {
  "branch-addis-ababa": { region: "Addis Ababa", regionAm: "አዲስ አበባ", isHQ: true, staff: 42 },
  "branch-adama":       { region: "Oromia",      regionAm: "ኦሮሚያ",   staff: 18 },
  "branch-bahir-dar":   { region: "Amhara",      regionAm: "አማራ",    staff: 15 },
  "branch-hawassa":     { region: "Sidama / SNNPR", regionAm: "ሲዳማ", staff: 12 },
  "branch-dire-dawa":   { region: "Dire Dawa",   regionAm: "ድሬዳዋ",   staff: 10 },
  "branch-mekelle":     { region: "Tigray",      regionAm: "ትግራይ",   staff: 11 },
  "branch-jimma":       { region: "South-West",  regionAm: "ደቡብ ምዕራብ", staff: 9 },
  "branch-jigjiga":     { region: "Somali",      regionAm: "ሶማሌ",    staff: 8 },
};

export default function RegionalBranchDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();

  const [unit, setUnit] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    orgApi.get(slug)
      .then(({ data }) => {
        setUnit(data);
        return Promise.all([
          tasksApi.list({ unitId: data.id }).catch(() => ({ data: [] })),
          reportsApi.list({ unitId: data.id }).catch(() => ({ data: [] })),
        ]);
      })
      .then(([t, r]) => { setTasks(t.data); setReports(r.data); })
      .catch(() => setError("Branch not found"))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="flex items-center justify-center h-64 gap-2 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" /> {t("common.loading")}
    </div>
  );

  if (error || !unit) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
      <AlertCircle className="h-8 w-8" />
      <p>{error || t("common.error")}</p>
      <button onClick={() => navigate("/regional-branches")} className="text-sm text-[#166534] hover:underline">
        {t("common.back")}
      </button>
    </div>
  );

  const meta = BRANCH_META[slug] || {};
  const name = getName(unit, lang);
  const mandate = getMandate(unit, lang);

  return (
    <div className="min-h-full">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-card px-6 py-3">
        <Breadcrumb items={[
          { id: "reg", slug: "regional-branches-link", nameEn: "Regional Branches", nameAm: "የክልል ቅርንጫፎች", tier: "REGIONAL", customTo: "/regional-branches" },
          { id: unit.id, slug: unit.slug, nameEn: unit.nameEn, nameAm: unit.nameAm, tier: unit.tier },
        ]} />
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-r from-[#15803D] to-[#166534] px-6 py-10 text-white">
        <div className="mx-auto max-w-screen-xl">
          <Link to="/regional-branches" className="inline-flex items-center gap-1.5 text-white/70 hover:text-white text-sm mb-4">
            <ArrowLeft className="h-4 w-4" /> {t("regional.title")}
          </Link>
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {meta.isHQ && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 uppercase tracking-wide">
                    HQ
                  </span>
                )}
                <span className="text-xs text-white/70 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {lang === "am" ? (meta.regionAm || meta.region) : meta.region}
                </span>
              </div>
              <h1 className={cn("text-2xl md:text-3xl font-bold", lang === "am" && "font-ethiopic")}>
                {name}
              </h1>
              <p className={cn("text-white/70 mt-1", lang !== "am" && "font-ethiopic")}>
                {lang === "am" ? unit.nameEn : unit.nameAm}
              </p>
              {mandate && <p className="text-white/80 text-sm mt-3 max-w-2xl leading-relaxed">{mandate}</p>}
            </div>
            <div className="flex gap-4">
              <StatBox value={meta.staff || "—"} label={t("home.stats.staff")} />
              <StatBox value={tasks.length} label={t("unit.tasks")} />
              <StatBox value={reports.length} label={t("unit.reports")} />
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="mx-auto max-w-screen-xl px-6 py-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard label={t("unit.kpi.completion")}  value={`${Math.round(unit.kpiCompletion || 0)}%`}  color="#166534" icon={Activity} />
          <KpiCard label={t("unit.kpi.compliance")}  value={`${Math.round(unit.kpiCompliance || 0)}%`}  color="#15803D" icon={Building2} />
          <KpiCard label={t("unit.kpi.inspections")} value={unit.kpiInspections || 0}                   color="#EA580C" icon={ClipboardList} />
        </div>

        {/* Tasks */}
        {tasks.length > 0 && (
          <section>
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
              <ClipboardList className="h-4 w-4" /> {t("unit.tasks")}
            </h2>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card">
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded text-white shrink-0",
                    task.status === "APPROVED" ? "bg-[#15803D]" :
                    task.status === "IN_PROGRESS" ? "bg-[#1D63B8]" :
                    task.status === "REVIEW" ? "bg-[#EA580C]" : "bg-[#94a3b8]"
                  )}>
                    {t(`tasks.status.${task.status}`)}
                  </span>
                  <p className="text-sm">{lang === "am" ? task.titleAm : task.titleEn}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Reports */}
        {reports.length > 0 && (
          <section>
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4" /> {t("unit.reports")}
            </h2>
            <div className="space-y-2">
              {reports.map((report) => (
                <div key={report.id} className="p-4 rounded-lg border border-border bg-card">
                  <p className="text-sm font-medium">{lang === "am" ? report.titleAm : report.titleEn}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(report.createdAt).toLocaleDateString()} · {t(`reports.types.${report.type}`)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function StatBox({ value, label }) {
  return (
    <div className="bg-white/10 rounded-xl px-5 py-3 text-center">
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-white/70 mt-0.5">{label}</p>
    </div>
  );
}
