import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: d } });

// Org structure data
const STRUCTURE = [
  {
    tier: 1, color: "#0F2A4A", bg: "#e8edf3",
    nameEn: "Board of Directors",          nameAm: "የዳይሬክተሮች ቦርድ",
    slug: "board-of-directors",
    children: [
      {
        tier: 2, color: "#0F2A4A", bg: "#e8edf3",
        nameEn: "Director General",         nameAm: "ዋና ዳይሬክተር",
        slug: "director-general",
        staff: [
          { nameEn: "Internal Audit Directorate",           nameAm: "የውስጥ ኦዲት ዳይሬክቶሬት",          slug: "internal-audit-directorate",          color: "#0D9488" },
          { nameEn: "Legal Affairs Directorate",             nameAm: "የህግ ጉዳዮች ዳይሬክቶሬት",           slug: "legal-affairs-directorate",           color: "#0D9488" },
          { nameEn: "Public Relations & Communication",      nameAm: "የህዝብ ግንኙነትና ኮሙኒኬሽን",        slug: "public-relations-communication-directorate", color: "#0D9488" },
          { nameEn: "Planning, Monitoring & Evaluation",     nameAm: "የዕቅድ፣ ክትትልና ግምገማ",           slug: "planning-monitoring-evaluation-directorate",  color: "#0D9488" },
        ],
        ddgs: [
          {
            nameEn: "DDG — Technical Regulation",           nameAm: "ምክትል ዋ/ዳ — ቴክኒካዊ ቁጥጥር",    slug: "ddg-technical-regulation",   color: "#0D9488",
            depts: [
              { nameEn: "Industrial Technology Regulation",             nameAm: "የኢንዱስትሪ ቴክ. ቁጥጥር",          slug: "industrial-technology-regulation" },
              { nameEn: "Radiation & Nuclear Technology Regulation",    nameAm: "የጨረራና ኒውክሌር ቴክ. ቁጥጥር",     slug: "radiation-nuclear-technology-regulation" },
              { nameEn: "Chemical Technology Regulation",               nameAm: "የኬሚካል ቴክ. ቁጥጥር",             slug: "chemical-technology-regulation" },
              { nameEn: "Materials Science & Emerging Technology",      nameAm: "የማቴሪያል ሳይንስና አዳዲስ ቴክ.",     slug: "materials-science-emerging-technology-regulation" },
            ],
          },
          {
            nameEn: "DDG — Inspection & Compliance",        nameAm: "ምክትል ዋ/ዳ — ኢንስፔክሽን",        slug: "ddg-inspection-compliance",  color: "#D97706",
            depts: [
              { nameEn: "Electronics & Electrical Inspection",          nameAm: "የኤሌክትሮኒክስ ኢንስፔክሽን",          slug: "electronics-electrical-inspection" },
              { nameEn: "Product Safety & Quality Compliance",          nameAm: "የምርት ደህንነትና ጥራት ተገዢነት",     slug: "product-safety-quality-compliance" },
              { nameEn: "Technology Risk & Impact Assessment",          nameAm: "የቴክኖሎጂ ስጋትና ተፅዕኖ ግምገማ",    slug: "technology-risk-impact-assessment" },
            ],
          },
          {
            nameEn: "DDG — Admin & Support Services",       nameAm: "ምክትል ዋ/ዳ — አስተዳደር",         slug: "ddg-admin-support",          color: "#0F2A4A",
            depts: [
              { nameEn: "Human Resources & Administration",             nameAm: "የሰው ሀብትና አስተዳደር",             slug: "human-resources-administration" },
              { nameEn: "Finance & Procurement",                        nameAm: "የፋይናንስና ግዥ",                   slug: "finance-procurement" },
              { nameEn: "ICT & Digital Services",                       nameAm: "የአይሲቲና ዲጂታል አገልግሎቶች",       slug: "ict-digital-services" },
            ],
          },
        ],
        crossCutting: [
          { nameEn: "Research & Development",          nameAm: "ምርምርና ልማት",          slug: "research-development-directorate" },
          { nameEn: "Standardization & Metrology",     nameAm: "ደረጃዎችና ሜትሮሎጂ",      slug: "standardization-metrology-directorate" },
          { nameEn: "Market Surveillance",             nameAm: "ገበያ ቅኝት",             slug: "market-surveillance-directorate" },
          { nameEn: "Technology Transfer & Innovation",nameAm: "ቴክ. ሽግግርና ኢኖቬሽን",   slug: "technology-transfer-innovation-directorate" },
          { nameEn: "Environmental Technology",        nameAm: "አካባቢ ቴክኖሎጂ",         slug: "environmental-technology-directorate" },
          { nameEn: "International Cooperation",       nameAm: "ዓለም አቀፍ ትብብር",       slug: "international-cooperation-directorate" },
          { nameEn: "Knowledge Management",            nameAm: "እውቀት አስተዳደር",         slug: "knowledge-management-directorate" },
          { nameEn: "Regional Coordination",           nameAm: "ክልሎች ማስተባበሪያ",       slug: "regional-coordination-directorate" },
        ],
      },
    ],
  },
];

function UnitBox({ nameEn, nameAm, slug, color = "#0F2A4A", small = false }) {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  return (
    <Link to={`/units/${slug}`}
      className={`group flex items-center gap-2 rounded-lg border bg-white hover:shadow-md transition-all hover:-translate-y-0.5 ${small ? "px-3 py-2" : "px-4 py-3"}`}
      style={{ borderLeftWidth: 3, borderLeftColor: color, borderTopColor: "#e2e8f0", borderRightColor: "#e2e8f0", borderBottomColor: "#e2e8f0" }}>
      <span className={`${small ? "text-xs" : "text-sm"} font-medium leading-tight ${am ? "font-ethiopic" : ""}`}
        style={{ color: "#1E293B" }}>
        {am ? nameAm : nameEn}
      </span>
      <ArrowRight className="h-3 w-3 ml-auto shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color }} />
    </Link>
  );
}

export default function StructurePage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const dg = STRUCTURE[0].children[0];

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 50%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />
        <div className="relative mx-auto max-w-screen-xl">
          <nav className="flex items-center gap-2 text-xs mb-6" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <Link to="/about" className="hover:text-white" style={{ color: "#0D9488" }}>About ETA</Link><span>/</span>
            <span className="text-white">{am ? "ድርጅታዊ መዋቅር" : "Organizational Structure"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ድርጅታዊ መዋቅር" : "Organizational Structure"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am ? "ኢቴአ ሰባት ተዋረዳዊ ደረጃዎች ያሉት ድርጅታዊ መዋቅር ሲኖረው፣ ሁሉም ክፍሎች ወደ ዝርዝር ይወስዳሉ።"
                  : "ETA operates across seven organisational tiers — click any unit to open its full workspace."}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-xl px-6 py-10 space-y-10 overflow-x-auto">

        {/* Tier 1 — Board */}
        <motion.div {...fade(0.05)} className="flex justify-center">
          <UnitBox nameEn="Board of Directors" nameAm="የዳይሬክተሮች ቦርድ" slug="board-of-directors" color="#0F2A4A" />
        </motion.div>

        {/* Connector */}
        <div className="flex justify-center"><div className="w-px h-6" style={{ backgroundColor: "#0F2A4A" }} /></div>

        {/* Tier 2 — DG */}
        <motion.div {...fade(0.08)} className="flex justify-center">
          <UnitBox nameEn="Director General" nameAm="ዋና ዳይሬክተር" slug="director-general" color="#0F2A4A" />
        </motion.div>

        {/* Exec Staff */}
        <motion.div {...fade(0.1)}>
          <div className="flex items-center gap-2 mb-3">
            <div className="h-4 w-1 rounded-full" style={{ backgroundColor: "#0D9488" }} />
            <p className={`text-xs font-bold uppercase tracking-widest ${am ? "font-ethiopic" : ""}`} style={{ color: "#0D9488" }}>
              {am ? "ሥራ አስፈጻሚ ሠራተኞች" : "Executive Staff Directorates"}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {dg.staff.map(s => <UnitBox key={s.slug} {...s} small />)}
          </div>
        </motion.div>

        {/* DDG Divisions + Departments */}
        <motion.div {...fade(0.12)}>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-4 w-1 rounded-full" style={{ backgroundColor: "#D97706" }} />
            <p className={`text-xs font-bold uppercase tracking-widest ${am ? "font-ethiopic" : ""}`} style={{ color: "#D97706" }}>
              {am ? "ምክትል ዋ/ዳ ክፍሎችና መምሪያዎቻቸው" : "Deputy DG Divisions & Their Departments"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {dg.ddgs.map((ddg, i) => (
              <motion.div key={ddg.slug} {...fade(0.05 * i)}>
                {/* DDG header */}
                <Link to={`/units/${ddg.slug}`}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl text-white font-bold text-sm mb-3 hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: ddg.color }}>
                  <span className={am ? "font-ethiopic" : ""}>{am ? ddg.nameAm : ddg.nameEn}</span>
                  <ArrowRight className="h-4 w-4 ml-auto" />
                </Link>
                {/* Departments */}
                <div className="space-y-2 pl-2">
                  {ddg.depts.map(d => (
                    <UnitBox key={d.slug} {...d} color={ddg.color} small />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Cross-Cutting Directorates */}
        <motion.div {...fade(0.15)}>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-4 w-1 rounded-full" style={{ backgroundColor: "#0D9488" }} />
            <p className={`text-xs font-bold uppercase tracking-widest ${am ? "font-ethiopic" : ""}`} style={{ color: "#0D9488" }}>
              {am ? "አቋራጭ ዳይሬክቶሬቶች" : "Cross-Cutting Supporting Directorates"}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {dg.crossCutting.map(cc => <UnitBox key={cc.slug} {...cc} color="#0D9488" small />)}
          </div>
        </motion.div>

        {/* Regional */}
        <motion.div {...fade(0.18)}>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-4 w-1 rounded-full" style={{ backgroundColor: "#D97706" }} />
            <p className={`text-xs font-bold uppercase tracking-widest ${am ? "font-ethiopic" : ""}`} style={{ color: "#D97706" }}>
              {am ? "ቅርንጫፎችና ክልላዊ ጽ/ቤቶች" : "Branches & Regional Offices"}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {["branch-addis-ababa","branch-adama","branch-bahir-dar","branch-hawassa","branch-dire-dawa","branch-mekelle","branch-jimma","branch-jigjiga"].map((slug, i) => {
              const names = [
                { en:"Addis Ababa HQ", am:"አዲስ አበባ ዋና መ/ቤት" },
                { en:"Adama", am:"አዳማ" },
                { en:"Bahir Dar", am:"ባህር ዳር" },
                { en:"Hawassa", am:"ሀዋሳ" },
                { en:"Dire Dawa", am:"ድሬዳዋ" },
                { en:"Mekelle", am:"መቀሌ" },
                { en:"Jimma", am:"ጅማ" },
                { en:"Jigjiga", am:"ጅግጅጋ" },
              ];
              return (
                <Link key={slug} to={`/regional-branches/${slug}`}
                  className="group flex items-center gap-2 px-3 py-2 rounded-lg bg-white border hover:shadow-md transition-all hover:-translate-y-0.5 text-xs font-medium"
                  style={{ borderLeftWidth: 3, borderLeftColor: "#D97706", borderTopColor: "#e2e8f0", borderRightColor: "#e2e8f0", borderBottomColor: "#e2e8f0", color: "#1E293B" }}>
                  <span className={am ? "font-ethiopic" : ""}>{am ? names[i].am : names[i].en}</span>
                  <ArrowRight className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "#D97706" }} />
                </Link>
              );
            })}
          </div>
        </motion.div>

        {/* Legend */}
        <motion.div {...fade(0.2)} className="rounded-xl p-5 bg-white border border-border">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
            {am ? "ቀለም ማብራሪያ" : "Color Key"}
          </p>
          <div className="flex flex-wrap gap-4">
            {[
              { color: "#0F2A4A", en: "Governance / Executive",    am: "አስተዳደር / ሥራ አስፈጻሚ" },
              { color: "#0D9488", en: "Technical Regulation",       am: "ቴክኒካዊ ቁጥጥር / አቋራጭ" },
              { color: "#D97706", en: "Inspection / Regional",      am: "ኢንስፔክሽን / ክልል" },
            ].map(({ color, en, am: amL }) => (
              <div key={en} className="flex items-center gap-2 text-xs" style={{ color: "#1E293B" }}>
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                {am ? amL : en}
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Explore More Views ── */}
        <motion.div {...fade(0.22)}>
          <div className="flex items-center gap-2 mb-4">
            <div className="h-4 w-1 rounded-full" style={{ backgroundColor: "#0F2A4A" }} />
            <p className={`text-xs font-bold uppercase tracking-widest ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#0F2A4A" }}>
              {am ? "ሌሎቹ አቀራረቦች ያስሱ" : "Explore More Views"}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            {/* Org Chart */}
            <Link to="/org-chart"
              className="group flex items-start gap-4 p-5 rounded-xl bg-white border hover:shadow-lg transition-all hover:-translate-y-1"
              style={{ borderTopWidth: 3, borderTopColor: "#0F2A4A", borderRightColor: "#e2e8f0", borderBottomColor: "#e2e8f0", borderLeftColor: "#e2e8f0" }}>
              <div className="rounded-xl p-3 shrink-0" style={{ backgroundColor: "rgba(15,42,74,0.1)" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F2A4A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="8" y="2" width="8" height="4" rx="1"/><rect x="2" y="14" width="6" height="4" rx="1"/><rect x="10" y="14" width="6" height="4" rx="1"/><rect x="18" y="14" width="6" height="4" rx="1"/>
                  <line x1="12" y1="6" x2="12" y2="10"/><line x1="12" y1="10" x2="5" y2="14"/><line x1="12" y1="10" x2="13" y2="14"/><line x1="12" y1="10" x2="21" y2="14"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-bold text-sm mb-1 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                  {am ? "ድርጅት ቻርት" : "Org Chart"}
                </p>
                <p className={`text-xs text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                  {am ? "ሁሉም 56+ ክፍሎች ዞሬ፣ ፓን፣ ፈልግ — ማንኛውም መስቀያ ወደ ዝርዝር ይወስዳል።"
                      : "Zoom, pan and filter all 56+ units — every node links to its full workspace."}
                </p>
                <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold group-hover:gap-2 transition-all"
                  style={{ color: "#0F2A4A" }}>
                  {am ? "ይክፈቱ" : "Open"} <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>

            {/* Directory */}
            <Link to="/directory"
              className="group flex items-start gap-4 p-5 rounded-xl bg-white border hover:shadow-lg transition-all hover:-translate-y-1"
              style={{ borderTopWidth: 3, borderTopColor: "#0D9488", borderRightColor: "#e2e8f0", borderBottomColor: "#e2e8f0", borderLeftColor: "#e2e8f0" }}>
              <div className="rounded-xl p-3 shrink-0" style={{ backgroundColor: "rgba(13,148,136,0.1)" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-bold text-sm mb-1 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                  {am ? "ማውጫ" : "Directory"}
                </p>
                <p className={`text-xs text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                  {am ? "ሁሉም ክፍሎች በደረጃ ተሰብስቦ — ፈልግ፣ ዘርፍ አጣራ፣ ቀጥታ ይክፈቱ።"
                      : "Every unit grouped by tier — search, filter by domain, open any card directly."}
                </p>
                <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold group-hover:gap-2 transition-all"
                  style={{ color: "#0D9488" }}>
                  {am ? "ይክፈቱ" : "Open"} <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>

            {/* Regional Branches */}
            <Link to="/regional-branches"
              className="group flex items-start gap-4 p-5 rounded-xl bg-white border hover:shadow-lg transition-all hover:-translate-y-1"
              style={{ borderTopWidth: 3, borderTopColor: "#D97706", borderRightColor: "#e2e8f0", borderBottomColor: "#e2e8f0", borderLeftColor: "#e2e8f0" }}>
              <div className="rounded-xl p-3 shrink-0" style={{ backgroundColor: "rgba(217,119,6,0.1)" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-bold text-sm mb-1 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                  {am ? "ክልላዊ ቅርንጫፎች" : "Regional Branches"}
                </p>
                <p className={`text-xs text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                  {am ? "8 ክልላዊ ቅርንጫፍ ጽ/ቤቶች — አዲስ አበባ፣ አዳማ፣ ባህር ዳር፣ ሀዋሳ፣ ድሬዳዋ፣ መቀሌ፣ ጅማ፣ ጅግጅጋ።"
                      : "All 8 regional offices — Addis Ababa, Adama, Bahir Dar, Hawassa, Dire Dawa, Mekelle, Jimma, Jigjiga."}
                </p>
                <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold group-hover:gap-2 transition-all"
                  style={{ color: "#D97706" }}>
                  {am ? "ይክፈቱ" : "Open"} <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>

          </div>
        </motion.div>
      </div>
    </div>
  );
}
