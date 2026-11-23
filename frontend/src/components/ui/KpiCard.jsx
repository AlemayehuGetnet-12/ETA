import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function KpiCard({ label, value, icon: Icon, color = "#0F294A", suffix = "", className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative overflow-hidden rounded-xl border border-border bg-card p-4",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight" style={{ color }}>
            {value}{suffix}
          </p>
        </div>
        {Icon && (
          <div className="rounded-lg p-2" style={{ backgroundColor: `${color}18` }}>
            <Icon className="h-5 w-5" style={{ color }} />
          </div>
        )}
      </div>
      {/* Decorative bar */}
      <div
        className="absolute bottom-0 left-0 h-0.5 w-full"
        style={{ backgroundColor: color, opacity: 0.4 }}
      />
    </motion.div>
  );
}
