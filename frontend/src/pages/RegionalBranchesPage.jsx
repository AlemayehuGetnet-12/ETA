import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MapPin, ArrowRight, Building2, Users, Activity } from "lucide-react";
import { orgApi } from "@/lib/api";
import { getName, cn } from "@/lib/utils";

const BRANCH_META = {
  "branch-addis-ababa": { region: "Addis Ababa", regionAm: "አዲስ አበባ", lat: 9.03, lng: 38.74, staff: 42, isHQ: true },
  "branch-adama":       { region: "Oromia",      regionAm: "ኦሮሚያ",   lat: 8.54, lng: 39.27, staff: 18 },
  "branch-bahir-dar":   { region: "Amhara",      regionAm: "አማራ",    lat: 11.59,lng: 37.39, staff: 15 },
  "branch-hawassa":     { region: "Sidama / SNNPR", regionAm: "ሲዳማ / ደ.ብ.ብ.ሕ.ክ", lat: 7.05, lng: 38.47, staff: 12 },
  "branch-dire-dawa":   { region: "Dire Dawa",   regionAm: "ድሬዳዋ",   lat: 9.59, lng: 41.86, staff: 10 },
  "branch-mekelle":     { region: "Tigray",      regionAm: "ትግራይ",   lat: 13.5, lng: 39.46, staff: 11 },
  "branch-jimma":       { region: "South-West",  regionAm: "ደቡብ ምዕራብ", lat: 7.67, lng: 36.83, staff: 9 },
  "branch-jigjiga":     { region: "Somali",      regionAm: "ሶማሌ",    lat: 9.35, lng: 42.79, staff: 8 },
};

export default function RegionalBranchesPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orgApi.list({ tier: "REGIONAL" })
      .then(({ data }) => setBranches(data))
      .finally(() => setLoading(false));
  }, []);

  const totalStaff = Object.values(BRANCH_META).reduce((s, m) => s + (m.staff || 0), 0);

  return (
    <div className="min-h-full">
      {/* Hero */}
      <div className="bg-gradient-to-r from-[#15803D] to-[#166534] px-6 py-12 text-white">
        <div className="mx-auto max-w-screen-xl">
          <div className="flex items-center gap-3 mb-3">
            <MapPin className="h-6 w-6" />
            <h1 className="text-2xl font-bold">{t("regional.title")}</h1>
          </div>
          <p className="text-white/80">{t("regional.subtitle")}</p>
          <div className="mt-6 flex flex-wrap gap-6">
            <StatChip icon={Building2} value={branches.length} label={t("regional.officesAcross")} />
            <StatChip icon={Users} value={totalStaff} label="Total Staff" />
            <StatChip icon={Activity} value="Active" label="All Offices" />
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto max-w-screen-xl px-6 py-10">
        {loading ? (
          <p className="text-center text-muted-foreground py-20">{t("common.loading")}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {branches.map((branch, i) => {
              const meta = BRANCH_META[branch.slug] || {};
              return (
                <motion.div
                  key={branch.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    to={`/regional-branches/${branch.slug}`}
                    className={cn(
                      "group block p-5 rounded-2xl border-2 bg-card hover:shadow-xl transition-all hover:-translate-y-1 h-full",
                      meta.isHQ ? "border-[#166534]" : "border-border hover:border-[#86EFAC]"
                    )}
                  >
                    {/* HQ badge */}
                    {meta.isHQ && (
                      <span className="inline-block mb-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#166534] text-white uppercase tracking-wide">
                        HQ
                      </span>
                    )}

                    {/* Map pin icon */}
                    <div className="mb-4 w-10 h-10 rounded-xl bg-[#166534]/10 flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-[#166534]" />
                    </div>

                    <h3 className="font-bold text-base mb-1">{getName(branch, lang)}</h3>

                    {lang !== "am" && (
                      <p className="text-sm font-ethiopic text-muted-foreground mb-3">{branch.nameAm}</p>
                    )}
                    {lang === "am" && (
                      <p className="text-sm text-muted-foreground mb-3">{branch.nameEn}</p>
                    )}

                    {/* Region */}
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
                      <MapPin className="h-3 w-3" />
                      {lang === "am" ? (meta.regionAm || meta.region) : meta.region}
                    </p>

                    {/* Stats row */}
                    <div className="flex gap-4 pt-3 border-t border-border">
                      <div>
                        <p className="text-sm font-bold text-[#166534]">{meta.staff || "—"}</p>
                        <p className="text-[10px] text-muted-foreground">{t("home.stats.staff")}</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#166534]">Active</p>
                        <p className="text-[10px] text-muted-foreground">Status</p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-1 text-xs text-[#166534] font-medium group-hover:gap-2 transition-all">
                      {t("common.viewUnit")} <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatChip({ icon: Icon, value, label }) {
  return (
    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg">
      <Icon className="h-4 w-4" />
      <div>
        <p className="text-sm font-bold">{value}</p>
        <p className="text-[11px] text-white/70">{label}</p>
      </div>
    </div>
  );
}
