import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, ClipboardList, FileText, Users, BarChart3,
  ArrowRight, ChevronRight, User, Loader2, AlertCircle,
  CheckCircle2, Clock, Eye, ThumbsUp, Pencil, Flag
} from "lucide-react";
import { orgApi, tasksApi, reportsApi } from "@/lib/api";
import { getName, getMandate, getDomainColor, formatPercent, cn } from "@/lib/utils";
import DomainBadge from "@/components/ui/DomainBadge";
import KpiCard from "@/components/ui/KpiCard";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { useAuth } from "@/contexts/AuthContext";

const TABS = [
  { id: "overview", icon: BarChart3,     labelKey: "unit.tabs.overview" },
  { id: "tasks",    icon: ClipboardList, labelKey: "unit.tabs.tasks" },
  { id: "staff",    icon: Users,         labelKey: "unit.tabs.staff" },
  { id: "reports",  icon: FileText,      labelKey: "unit.tabs.reports" },
];

const STATUS_CONFIG = {
  PENDING:     { color: "#CA8A04", bg: "#FEF9C3", icon: Clock,        labelKey: "tasks.status.PENDING" },
  IN_PROGRESS: { color: "#15803D", bg: "#DCFCE7", icon: ArrowRight,   labelKey: "tasks.status.IN_PROGRESS" },
  REVIEW:      { color: "#DC2626", bg: "#FEE2E2", icon: Eye,          labelKey: "tasks.status.REVIEW" },
  APPROVED:    { color: "#059669", bg: "#D1FAE5", icon: CheckCircle2, labelKey: "tasks.status.APPROVED" },
};

export default function UnitWorkspacePage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  const [unit, setUnit] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    setLoading(true);
    setError(null);
    orgApi.get(slug)
      .then(({ data }) => {
        setUnit(data);
        // Fetch tasks & reports in parallel
        return Promise.all([
          tasksApi.list({ unitId: data.id }).catch(() => ({ data: [] })),
          reportsApi.list({ unitId: data.id }).catch(() => ({ data: [] })),
        ]);
      })
      .then(([t, r]) => {
        setTasks(t.data);
        setReports(r.data);
      })
      .catch(() => setError("Unit not found"))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
      <Loader2 className="h-5 w-5 animate-spin" /> {t("common.loading")}
    </div>
  );

  if (error || !unit) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
      <AlertCircle className="h-8 w-8" />
      <p>{error || t("common.error")}</p>
      <button onClick={() => navigate(-1)} className="text-sm text-[#15803D] hover:underline">{t("common.back")}</button>
    </div>
  );

  const color = getDomainColor(unit.domain);
  const primaryName = getName(unit, lang);
  const secondaryName = lang === "am" ? unit.nameEn : unit.nameAm;
  const mandate = getMandate(unit, lang);

  // Build breadcrumb: breadcrumb array + current unit
  const breadcrumbItems = [
    ...(unit.breadcrumb || []),
    { id: unit.id, slug: unit.slug, nameEn: unit.nameEn, nameAm: unit.nameAm, tier: unit.tier },
  ];

  const canEdit = hasRole("ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL", "DEPUTY_DIRECTOR_GENERAL", "DEPUTY_DG", "SECTION_HEAD", "DIRECTORATE_HEAD", "DEPARTMENT_HEAD");

  return (
    <div className="min-h-full bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-card px-6 py-3">
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Hero Header */}
      <div
        className="relative px-6 py-8 border-b border-border"
        style={{ background: `linear-gradient(135deg, ${color.bg}18 0%, transparent 60%)` }}
      >
        <div className="mx-auto max-w-screen-xl">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            {/* Left: Title + badges */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <DomainBadge domain={unit.domain} tier={unit.tier} />
                {unit.parent && (
                  <Link
                    to={`/units/${unit.parent.slug}`}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                  >
                    <ChevronRight className="h-3 w-3" />
                    {getName(unit.parent, lang)}
                  </Link>
                )}
              </div>

              <h1 className={cn(
                "text-2xl md:text-3xl font-bold leading-tight",
                lang === "am" ? "font-ethiopic" : "font-sans"
              )}>
                {primaryName}
              </h1>
              <p className={cn(
                "mt-1 text-base text-muted-foreground",
                lang !== "am" ? "font-ethiopic" : "font-sans"
              )}>
                {secondaryName}
              </p>

              {mandate && (
                <p className="mt-3 text-sm text-muted-foreground max-w-2xl leading-relaxed">
                  {mandate}
                </p>
              )}
            </div>

            {/* Right: Head profile + action buttons */}
            <div className="flex flex-col gap-3 shrink-0">
              {/* Head */}
              {unit.head && (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card">
                  <div
                    className="h-9 w-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                    style={{ backgroundColor: color.bg }}
                  >
                    {unit.head.nameEn[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{lang === "am" ? unit.head.nameAm : unit.head.nameEn}</p>
                    <p className="text-xs text-muted-foreground">{t(`roles.${unit.head.role}`)}</p>
                  </div>
                </div>
              )}

              {/* Quick actions */}
              {canEdit && (
                <div className="flex flex-wrap gap-2">
                  <ActionButton icon={Plus} label={t("unit.actions.addWorkProcess")} color={color.bg} />
                  <ActionButton icon={ClipboardList} label={t("unit.actions.assignTask")} color={color.bg} />
                  <ActionButton icon={FileText} label={t("unit.actions.submitReport")} color={color.bg} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-units strip */}
      {unit.children?.length > 0 && (
        <div className="border-b border-border bg-card/50 px-6 py-4">
          <div className="mx-auto max-w-screen-xl">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              {t("unit.children")} ({unit.children.length})
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {unit.children.map((child) => {
                const cc = getDomainColor(child.domain);
                return (
                  <Link
                    key={child.id}
                    to={`/units/${child.slug}`}
                    className="shrink-0 flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-border bg-card hover:shadow-md transition-all hover:-translate-y-0.5 group min-w-[200px]"
                    style={{ borderLeftWidth: 3, borderLeftColor: cc.bg }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{getName(child, lang)}</p>
                      <p className="text-xs text-muted-foreground">
                        {child._count?.children || 0} sub · {child._count?.tasks || 0} tasks
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-border bg-card sticky top-14 z-10">
        <div className="mx-auto max-w-screen-xl px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-thin">
            {TABS.map(({ id, icon: Icon, labelKey }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                  activeTab === id
                    ? "border-[#15803D] text-[#15803D]"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {t(labelKey)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="mx-auto max-w-screen-xl px-6 py-8">
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <OverviewTab key="overview" unit={unit} lang={lang} t={t} color={color} />
          )}
          {activeTab === "tasks" && (
            <TasksTab key="tasks" tasks={tasks} lang={lang} t={t} />
          )}
          {activeTab === "staff" && (
            <StaffTab key="staff" unit={unit} lang={lang} t={t} />
          )}
          {activeTab === "reports" && (
            <ReportsTab key="reports" reports={reports} lang={lang} t={t} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────

function ActionButton({ icon: Icon, label, color }) {
  return (
    <button
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all hover:text-white"
      style={{ borderColor: color, color }}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = color; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = color; }}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function OverviewTab({ unit, lang, t, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label={t("unit.kpi.completion")}
          value={formatPercent(unit.kpiCompletion)}
          color={color.bg}
          icon={CheckCircle2}
        />
        <KpiCard
          label={t("unit.kpi.compliance")}
          value={formatPercent(unit.kpiCompliance)}
          color="#15803D"
          icon={ThumbsUp}
        />
        <KpiCard
          label={t("unit.kpi.inspections")}
          value={unit.kpiInspections || 0}
          color="#DC2626"
          icon={Flag}
        />
      </div>

      {/* Count cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t("unit.children"), value: unit._count?.children || 0, color: color.bg },
          { label: t("unit.tasks"),    value: unit._count?.tasks || 0,    color: "#CA8A04" },
          { label: t("unit.staff"),    value: unit._count?.staff || 0,    color: "#15803D" },
          { label: t("unit.reports"),  value: unit._count?.reports || 0,  color: "#DC2626" },
        ].map(({ label, value, color: c }) => (
          <div key={label} className="p-4 rounded-xl border border-border bg-card text-center">
            <p className="text-2xl font-bold" style={{ color: c }}>{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Mandate */}
      {(unit.mandateEn || unit.mandateAm) && (
        <div className="p-5 rounded-xl border border-border bg-card">
          <h3 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wider">
            {t("unit.mandate")}
          </h3>
          <p className="text-sm leading-relaxed">{getMandate(unit, lang)}</p>
          {lang === "en" && unit.mandateAm && (
            <p className="text-sm text-muted-foreground font-ethiopic mt-2 leading-relaxed">{unit.mandateAm}</p>
          )}
        </div>
      )}
    </motion.div>
  );
}

function TasksTab({ tasks, lang, t }) {
  const statuses = ["PENDING","IN_PROGRESS","REVIEW","APPROVED"];
  const grouped = statuses.reduce((acc, s) => {
    acc[s] = tasks.filter((tk) => tk.status === s);
    return acc;
  }, {});

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statuses.map((status) => {
          const cfg = STATUS_CONFIG[status];
          const Icon = cfg.icon;
          return (
            <div key={status} className="rounded-xl border border-border overflow-hidden">
              {/* Column header */}
              <div
                className="px-4 py-3 flex items-center gap-2 border-b border-border"
                style={{ backgroundColor: cfg.bg }}
              >
                <Icon className="h-4 w-4" style={{ color: cfg.color }} />
                <span className="text-sm font-semibold" style={{ color: cfg.color }}>
                  {t(cfg.labelKey)}
                </span>
                <span
                  className="ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: cfg.color }}
                >
                  {grouped[status].length}
                </span>
              </div>
              {/* Cards */}
              <div className="p-2 space-y-2 min-h-[120px] bg-card">
                {grouped[status].length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">{t("common.noData")}</p>
                )}
                {grouped[status].map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-lg border border-border bg-background hover:shadow-sm transition-shadow cursor-pointer"
                  >
                    <p className="text-xs font-medium line-clamp-2 mb-1">
                      {lang === "am" ? task.titleAm : task.titleEn}
                    </p>
                    {task.assignee && (
                      <div className="flex items-center gap-1 mt-2">
                        <div className="h-5 w-5 rounded-full bg-[#15803D] text-white text-[9px] flex items-center justify-center font-bold">
                          {(task.assignee.nameEn || "?")[0]}
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          {lang === "am" ? task.assignee.nameAm : task.assignee.nameEn}
                        </span>
                      </div>
                    )}
                    <PriorityBadge priority={task.priority} t={t} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

function PriorityBadge({ priority, t }) {
  const colors = { LOW: "#94a3b8", MEDIUM: "#CA8A04", HIGH: "#DC2626", CRITICAL: "#991B1B" };
  return (
    <span
      className="inline-block mt-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded text-white"
      style={{ backgroundColor: colors[priority] || "#94a3b8" }}
    >
      {t(`tasks.priority.${priority}`)}
    </span>
  );
}

function StaffTab({ unit, lang, t }) {
  const allStaff = [
    ...(unit.head ? [{ ...unit.head, isHead: true }] : []),
    ...(unit.staff || []),
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {allStaff.length === 0 ? (
        <div className="text-center text-muted-foreground py-16">{t("common.noData")}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {allStaff.map((member) => (
            <div
              key={member.id}
              className={cn(
                "p-4 rounded-xl border bg-card flex items-center gap-3",
                member.isHead ? "border-[#15803D] ring-2 ring-[#15803D]/20" : "border-border"
              )}
            >
              <div className="h-10 w-10 rounded-full bg-[#15803D] text-white font-bold flex items-center justify-center shrink-0">
                {(member.nameEn || "?")[0]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">
                  {lang === "am" ? member.nameAm : member.nameEn}
                </p>
                <p className="text-xs text-muted-foreground">{t(`roles.${member.role}`)}</p>
                {member.isHead && (
                  <span className="text-[10px] text-[#15803D] font-semibold">{t("unit.head")}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function ReportsTab({ reports, lang, t }) {
  const typeColors = { FIELD: "#15803D", COMPLIANCE: "#059669", INSPECTION: "#DC2626", ANNUAL: "#CA8A04" };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      {reports.length === 0 ? (
        <div className="text-center text-muted-foreground py-16">{t("common.noData")}</div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-sm transition-shadow"
            >
              <div
                className="shrink-0 w-1 self-stretch rounded-full"
                style={{ backgroundColor: typeColors[report.type] || "#15803D" }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: typeColors[report.type] || "#15803D" }}
                  >
                    {t(`reports.types.${report.type}`)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm font-medium line-clamp-1">
                  {lang === "am" ? report.titleAm : report.titleEn}
                </p>
                {(report.bodyEn || report.bodyAm) && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {lang === "am" ? report.bodyAm : report.bodyEn}
                  </p>
                )}
                {report.author && (
                  <p className="text-xs text-muted-foreground mt-2">
                    By {lang === "am" ? report.author.nameAm : report.author.nameEn}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
