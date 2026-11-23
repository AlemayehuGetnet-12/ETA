import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Search, ArrowRight, ChevronDown } from "lucide-react";
import DomainBadge from "@/components/ui/DomainBadge";
import { orgApi } from "@/lib/api";
import { getName, getDomainColor, cn, TIER_ORDER } from "@/lib/utils";

const TIER_LABELS = {
  GOVERNANCE: "Governance",
  EXECUTIVE: "Executive Leadership",
  EXEC_STAFF: "Executive Staff Directorates",
  DDG_DIVISION: "Deputy Director General Divisions",
  DEPARTMENT: "Departments",
  WORK_PROCESS: "Work-Process Units",
  CROSS_CUTTING: "Cross-Cutting Directorates",
  REGIONAL: "Branches & Regional Offices",
};

export default function DirectoryPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeDomain, setActiveDomain] = useState("ALL");

  useEffect(() => {
    orgApi.list().then(({ data }) => setUnits(data)).finally(() => setLoading(false));
  }, []);

  const domains = ["ALL", ...new Set(units.map((u) => u.domain))];

  const filtered = units.filter((u) => {
    const matchSearch = !search ||
      u.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      u.nameAm.includes(search);
    const matchDomain = activeDomain === "ALL" || u.domain === activeDomain;
    return matchSearch && matchDomain;
  });

  const grouped = TIER_ORDER.reduce((acc, tier) => {
    const inTier = filtered.filter((u) => u.tier === tier);
    if (inTier.length) acc[tier] = inTier;
    return acc;
  }, {});

  return (
    <div className="min-h-full">
      {/* Page header */}
      <div className="border-b border-border bg-card px-6 py-6">
        <h1 className="text-2xl font-bold">{t("directory.title")}</h1>
        <p className="text-muted-foreground text-sm mt-1">{t("directory.subtitle")}</p>

        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === "am" ? "ፈልግ..." : "Search units..."}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>
          {/* Domain filter pills */}
          <div className="flex gap-2 flex-wrap">
            {domains.map((d) => {
              const color = d !== "ALL" ? getDomainColor(d) : null;
              return (
                <button
                  key={d}
                  onClick={() => setActiveDomain(d)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                    activeDomain === d
                      ? "text-white border-transparent"
                      : "border-border text-muted-foreground hover:bg-accent"
                  )}
                  style={activeDomain === d && color ? { backgroundColor: color.bg, borderColor: color.bg } : {}}
                >
                  {d === "ALL" ? t("orgChart.all") : t(`domains.${d}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mx-auto max-w-screen-xl px-6 py-8 space-y-10">
        {loading && (
          <div className="text-center text-muted-foreground py-20">{t("common.loading")}</div>
        )}
        {!loading && Object.keys(grouped).length === 0 && (
          <div className="text-center text-muted-foreground py-20">{t("search.noResults")}</div>
        )}
        {Object.entries(grouped).map(([tier, tierUnits]) => (
          <TierSection key={tier} tier={tier} units={tierUnits} lang={lang} t={t} />
        ))}
      </div>
    </div>
  );
}

function TierSection({ tier, units, lang, t }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section>
      <button
        onClick={() => setCollapsed((p) => !p)}
        className="w-full flex items-center gap-3 mb-4 group"
      >
        <h2 className="text-base font-semibold text-foreground">
          {t(`tiers.${tier}`) || TIER_LABELS[tier]}
        </h2>
        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{units.length}</span>
        <div className="flex-1 h-px bg-border" />
        <ChevronDown
          className={cn("h-4 w-4 text-muted-foreground transition-transform", collapsed && "-rotate-90")}
        />
      </button>

      {!collapsed && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {units.map((unit, i) => (
            <UnitCard key={unit.id} unit={unit} lang={lang} t={t} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}

function UnitCard({ unit, lang, t, index }) {
  const color = getDomainColor(unit.domain);
  const isRegional = unit.tier === "REGIONAL";
  const to = isRegional ? `/regional-branches/${unit.slug}` : `/units/${unit.slug}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
    >
      <Link
        to={to}
        className="group block h-full p-4 rounded-xl border border-border bg-card hover:shadow-lg transition-all hover:-translate-y-0.5"
        style={{ borderTopWidth: 3, borderTopColor: color.bg }}
      >
        <div className="flex items-start justify-between mb-3 gap-2">
          <DomainBadge domain={unit.domain} tier={unit.tier} className="text-[10px]" />
          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
        </div>

        <h3 className="font-semibold text-sm leading-snug mb-1 line-clamp-2">
          {getName(unit, lang)}
        </h3>
        {lang !== "am" && unit.nameAm && (
          <p className="text-xs text-muted-foreground font-ethiopic line-clamp-1 mb-2">{unit.nameAm}</p>
        )}
        {lang === "am" && unit.nameEn && (
          <p className="text-xs text-muted-foreground line-clamp-1 mb-2">{unit.nameEn}</p>
        )}

        {/* KPI strip */}
        {unit.tier !== "REGIONAL" && (
          <div className="mt-3 flex gap-3 border-t border-border pt-3">
            <Stat label="Completion" value={`${Math.round(unit.kpiCompletion || 0)}%`} color={color.bg} />
            <Stat label="Compliance" value={`${Math.round(unit.kpiCompliance || 0)}%`} color={color.bg} />
          </div>
        )}
      </Link>
    </motion.div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div className="flex-1 text-center">
      <p className="text-xs font-bold" style={{ color }}>{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
