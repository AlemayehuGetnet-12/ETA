/**
 * Shared dashboard widget components used across all role views.
 */
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Stat card ─────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, sub, color = "#0D9488", trend, linkTo, delay = 0 }) {
  const inner = (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={cn(
        "bg-white rounded-2xl p-5 flex flex-col gap-3 border border-slate-200 hover:shadow-md transition-all",
        linkTo && "cursor-pointer hover:border-[#0D9488]/40"
      )}
      style={{ borderTop: `3px solid ${color}` }}
    >
      <div className="flex items-start justify-between">
        <div className="rounded-xl p-2.5" style={{ backgroundColor: `${color}18` }}>
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        {trend != null && (
          <span className={cn("text-[11px] font-bold flex items-center gap-0.5",
            trend > 0 ? "text-green-600" : trend < 0 ? "text-red-500" : "text-slate-400")}>
            {trend > 0 ? <TrendingUp className="h-3 w-3" /> : trend < 0 ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-3xl font-black" style={{ color: "#0F2A4A" }}>{value ?? "—"}</p>
        <p className="text-xs font-semibold text-slate-500 mt-0.5">{label}</p>
        {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
      {linkTo && (
        <div className="flex items-center gap-1 text-[11px] font-bold mt-auto" style={{ color }}>
          View all <ArrowRight className="h-3 w-3" />
        </div>
      )}
    </motion.div>
  );
  return linkTo ? <Link to={linkTo}>{inner}</Link> : inner;
}

// ── Section header ────────────────────────────────────────────
export function SectionHeader({ title, sub, action, actionTo, icon: Icon, color = "#0D9488" }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4" style={{ color }} />}
        <div>
          <p className="text-sm font-bold" style={{ color: "#0F2A4A" }}>{title}</p>
          {sub && <p className="text-[10px] text-slate-400">{sub}</p>}
        </div>
      </div>
      {action && actionTo && (
        <Link to={actionTo} className="text-[11px] font-bold flex items-center gap-0.5 hover:underline" style={{ color }}>
          {action} <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

// ── Status pill ───────────────────────────────────────────────
const STATUS_STYLES = {
  SCHEDULED:   { bg: "#EEF2FF", text: "#4F46E5" },
  IN_PROGRESS: { bg: "#FEF9C3", text: "#854D0E" },
  COMPLETED:   { bg: "#CCFBF1", text: "#0F766E" },
  APPROVED:    { bg: "#DCFCE7", text: "#15803D" },
  REJECTED:    { bg: "#FEE2E2", text: "#DC2626" },
  CANCELLED:   { bg: "#F1F5F9", text: "#64748B" },
  PENDING:     { bg: "#FEF9C3", text: "#854D0E" },
  REVIEW:      { bg: "#EEF2FF", text: "#4F46E5" },
  DRAFT:       { bg: "#F1F5F9", text: "#64748B" },
  SUBMITTED:   { bg: "#CCFBF1", text: "#0F766E" },
  ACTIVE:      { bg: "#DCFCE7", text: "#15803D" },
  TERMINATED:  { bg: "#FEE2E2", text: "#DC2626" },
  ON_LEAVE:    { bg: "#FEF9C3", text: "#854D0E" },
};
export function StatusPill({ status }) {
  const s = STATUS_STYLES[status] || { bg: "#F1F5F9", text: "#64748B" };
  return (
    <span className="text-[9px] font-black px-2 py-0.5 rounded-full whitespace-nowrap"
      style={{ backgroundColor: s.bg, color: s.text }}>
      {status}
    </span>
  );
}

// ── Empty state ───────────────────────────────────────────────
export function Empty({ icon: Icon, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-slate-300">
      <Icon className="h-10 w-10 mb-2" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

// ── Notification row ──────────────────────────────────────────
export function NotifRow({ notif }) {
  const TYPE_COLOR = { TASK: "#0D9488", APPROVAL: "#D97706", SYSTEM: "#6366F1", ALERT: "#DC2626" };
  return (
    <div className={cn("flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors", !notif.isRead && "bg-[#0D9488]/5")}>
      <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: TYPE_COLOR[notif.type] || "#64748B" }} />
      <div className="min-w-0">
        <p className={cn("text-xs truncate", !notif.isRead ? "font-bold text-slate-800" : "text-slate-600")}>{notif.titleEn}</p>
        <p className="text-[10px] text-slate-400">{new Date(notif.createdAt).toLocaleString()}</p>
      </div>
    </div>
  );
}

// ── Inspection row ────────────────────────────────────────────
export function InspectionRow({ ins }) {
  const COLOR = { SCHEDULED: "#6366F1", IN_PROGRESS: "#D97706", COMPLETED: "#0D9488", APPROVED: "#059669", REJECTED: "#DC2626", CANCELLED: "#64748B" };
  return (
    <Link to="/inspections" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">
      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLOR[ins.status] || "#64748B" }} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold truncate text-slate-800 font-mono">{ins.code}</p>
        <p className="text-[10px] text-slate-400 truncate">{ins.targetName} · {ins.type}</p>
      </div>
      <StatusPill status={ins.status} />
    </Link>
  );
}

// ── Task row ──────────────────────────────────────────────────
export function TaskRow({ task }) {
  const PRIORITY_COLOR = { LOW: "#64748B", MEDIUM: "#0D9488", HIGH: "#D97706", CRITICAL: "#DC2626" };
  return (
    <Link to="/units/radiation-safety-dept" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">
      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: PRIORITY_COLOR[task.priority] || "#64748B" }} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold truncate text-slate-800">{task.titleEn}</p>
        <p className="text-[10px] text-slate-400 truncate">{task.unit?.nameEn || "—"}</p>
      </div>
      <StatusPill status={task.status} />
    </Link>
  );
}

// ── Progress bar ──────────────────────────────────────────────
export function ProgressBar({ value, max, color = "#0D9488", label }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      {label && (
        <div className="flex justify-between text-[10px] text-slate-500 mb-1">
          <span>{label}</span>
          <span className="font-bold">{pct}%</span>
        </div>
      )}
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

// ── Card wrapper ──────────────────────────────────────────────
export function Card({ children, className }) {
  return (
    <div className={cn("bg-white rounded-2xl border border-slate-200 overflow-hidden", className)}>
      {children}
    </div>
  );
}
