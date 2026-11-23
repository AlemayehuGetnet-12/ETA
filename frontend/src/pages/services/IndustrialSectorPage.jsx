import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Factory, FileCheck, Search, ShieldCheck,
  Wrench, BarChart3, ArrowRight, CheckCircle2,
  Cpu, FlaskConical,
} from "lucide-react";

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.42, delay: d },
});

const SERVICES = [
  {
    icon: FileCheck, color: "#0F2A4A",
    titleEn: "Industrial Technology Licensing",
    titleAm: "የኢንዱስትሪ ቴክኖሎጂ ፈቃድ አሰጣጥ",
    descEn:  "Issues operating licenses to industries deploying regulated technologies. Verifies compliance with safety, quality and environmental standards before granting approval.",
    descAm:  "የሚቆጣጠሩ ቴክኖሎጂዎችን ለሚጠቀሙ ኢንዱስትሪዎች የሥራ ፈቃድ ይሰጣሉ። ፈቃድ ከመስጠት በፊት ደህንነት፣ ጥራትና አካባቢያዊ ደረጃዎችን ማክበር ያረጋግጣሉ።",
    slug: "industrial-technology-regulation",
  },
  {
    icon: ShieldCheck, color: "#0D9488",
    titleEn: "Industrial Safety Standards Enforcement",
    titleAm: "የኢንዱስትሪ ደህንነት ደረጃዎች አስፈጻሚ",
    descEn:  "Develops and enforces national industrial safety standards, ensuring all technology-based industrial operations meet the required safety thresholds.",
    descAm:  "ብሔራዊ የኢንዱስትሪ ደህንነት ደረጃዎችን ያዘጋጃሉ፣ ሁሉም የቴክኖሎጂ ኢንዱስትሪ ሥራዎች አስፈላጊ ደህንነት ደረጃዎችን ማሟላቱን ያረጋግጣሉ።",
    slug: "wp-industrial-safety-standards",
  },
  {
    icon: Search, color: "#D97706",
    titleEn: "Industrial Compliance Monitoring",
    titleAm: "የኢንዱስትሪ ተሟሟቅ ክትትል",
    descEn:  "Continuously monitors licensed industrial facilities to verify ongoing compliance. Issues corrective orders and sanctions for non-compliant operations.",
    descAm:  "ፈቃድ ያላቸው ኢንዱስትሪዎች ቀጣይ ተሟሟቅ ያረጋግጣሉ። ያላከበሩ ሥራዎችን ለማስቆም ማስጠንቀቂያ እና ቅጣት ያስወጣሉ።",
    slug: "wp-industrial-compliance-monitoring",
  },
  {
    icon: FlaskConical, color: "#0F2A4A",
    titleEn: "Chemical Technology Regulation",
    titleAm: "የኬሚካል ቴክኖሎጂ ቁጥጥር",
    descEn:  "Regulates the import, storage, handling and use of hazardous chemical substances in industrial and commercial settings across Ethiopia.",
    descAm:  "አደገኛ ኬሚካሎችን ወደ ሀገር ማስገባት፣ ማከማቸት፣ መጠቀምና ማሰራጨት በሁሉም ኢንዱስትሪ እና ንግድ ዘርፎች ይቆጣጠራሉ።",
    slug: "chemical-technology-regulation",
  },
  {
    icon: Cpu, color: "#0D9488",
    titleEn: "Emerging & Advanced Technology Regulation",
    titleAm: "አዳዲስ እና ላቁ ቴክኖሎጂዎች ቁጥጥር",
    descEn:  "Establishes regulatory frameworks for nanotechnology, artificial intelligence systems, materials science and other emerging technologies deployed in Ethiopian industries.",
    descAm:  "ናኖቴክኖሎጂ፣ ሰው ሰራሽ ማሰብ፣ የማቴሪያል ሳይንስ እና ሌሎች አዳዲስ ቴክኖሎጂዎችን ለመቆጣጠር የቁጥጥር ማዕቀፎችን ያዘጋጃሉ።",
    slug: "materials-science-emerging-technology-regulation",
  },
  {
    icon: Wrench, color: "#D97706",
    titleEn: "Electronics & Electrical Equipment Inspection",
    titleAm: "የኤሌክትሮኒክስና ኤሌክትሪካል ኢንስፔክሽን",
    descEn:  "Tests and certifies electronic and electrical equipment before market entry. Conducts field inspections of electrical installations at industrial and commercial facilities.",
    descAm:  "ወደ ገበያ ከመግባታቸው በፊት ኤሌክትሮኒክስና ኤሌክትሪካል መሳሪያዎችን ይሞክራሉ፣ ይፈቅዳሉ። በኢንዱስትሪ ተቋማት የሜዳ ኢንስፔክሽን ያካሂዳሉ።",
    slug: "electronics-electrical-inspection",
  },
  {
    icon: BarChart3, color: "#0F2A4A",
    titleEn: "Technology Risk & Impact Assessment",
    titleAm: "የቴክኖሎጂ ስጋትና ተፅዕኖ ግምገማ",
    descEn:  "Assesses the safety risks and societal impacts of technologies deployed in Ethiopian industries and development sectors before and after deployment.",
    descAm:  "በኢትዮጵያ ኢንዱስትሪዎች ውስጥ ከሚሰሩ ቴክኖሎጂዎች ስጋቶችና ማህበራዊ ተፅዕኖዎች — ከሰፈሩ በፊትና ከሰፈሩ በኋላ ይገመግማሉ።",
    slug: "technology-risk-impact-assessment",
  },
  {
    icon: Factory, color: "#0D9488",
    titleEn: "Market Surveillance",
    titleAm: "የገበያ ቅኝት",
    descEn:  "Monitors the Ethiopian market for non-compliant technology products. Enforces product recalls and withdrawal orders for products that fail safety and quality standards.",
    descAm:  "ደንቡን ያላከበሩ የቴክኖሎጂ ምርቶችን ለማስወጣት ገበያውን ይቆጣጠራሉ። ደህንነት ደረጃዎቹን ያላሟሉ ምርቶችን ያስወጣሉ።",
    slug: "market-surveillance-directorate",
  },
];

const KEY_FACTS = [
  { en: "Licensed Industries", am: "ፈቃድ ያላቸው ኢንዱስትሪዎች", value: "1,000+" },
  { en: "Annual Inspections",  am: "አመታዊ ኢንስፔክሽኖች",     value: "300+" },
  { en: "Standards Issued",   am: "የወጡ ደረጃዎች",             value: "120+" },
  { en: "Sector Coverage",    am: "ዘርፍ ሽፋን",                value: "All" },
];

const SECTORS = [
  { en: "Manufacturing",          am: "ማኑፋክቸሪንግ",         color: "#0F2A4A" },
  { en: "Construction Technology",am: "የግንባታ ቴክኖሎጂ",      color: "#0D9488" },
  { en: "Chemical & Pharma",      am: "ኬሚካልና ፋርማሲ",       color: "#D97706" },
  { en: "Electronics",            am: "ኤሌክትሮኒክስ",          color: "#0F2A4A" },
  { en: "Energy Technology",      am: "የኃይል ቴክኖሎጂ",        color: "#0D9488" },
  { en: "Agro-industry Tech",     am: "አግሮ-ኢንዱስትሪ ቴክ.",   color: "#D97706" },
];

export default function IndustrialSectorPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-16 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20"
          style={{ background: "radial-gradient(ellipse at 15% 60%,#D97706,transparent 55%),radial-gradient(ellipse at 85% 15%,#0D9488,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#D97706" }} />

        <div className="relative mx-auto max-w-screen-lg">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span style={{ color: "#0D9488" }}>Services</span>
            <span>/</span>
            <span className="text-white">{am ? "ኢንዱስትሪ ዘርፍ" : "Industrial Sector"}</span>
          </nav>

          <div className="grid md:grid-cols-2 gap-10 items-center">
            <motion.div {...fade(0)}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-5"
                style={{ backgroundColor: "rgba(217,119,6,0.2)", color: "#D97706", border: "1px solid rgba(217,119,6,0.3)" }}>
                <Factory className="h-3.5 w-3.5" />
                {am ? "ኢንዱስትሪ ዘርፍ" : "Industrial Sector"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-4 leading-tight ${am ? "font-ethiopic" : ""}`}>
                {am ? "የኢንዱስትሪ ቴክኖሎጂ ቁጥጥር አገልግሎቶች"
                    : "Industrial Technology Regulation Services"}
              </h1>
              <p className={`text-white/70 leading-relaxed text-sm ${am ? "font-ethiopic" : ""}`}>
                {am
                  ? "ኢቴአ ሁሉንም የኢንዱስትሪ ቴክኖሎጂዎችን — ፈቃድ አሰጣጥ፣ ደህንነት ደረጃዎች፣ ኢንስፔክሽን፣ ኬሚካሎች፣ ኤሌክትሮኒክስ፣ ስጋት ግምገማ እና የገበያ ቅኝት — በኢትዮጵያ ሕዝብ ደህንነት ሲያስጠብቅ።"
                  : "ETA regulates all industrial technologies across Ethiopia — licensing, safety standards, inspection, chemicals, electronics, risk assessment and market surveillance — protecting public safety in every sector."}
              </p>
              <div className="flex gap-3 mt-6 flex-wrap">
                <Link to="/units/ddg-technical-regulation"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all hover:scale-[1.03]"
                  style={{ backgroundColor: "#D97706", color: "#fff" }}>
                  {am ? "ቴክ. ቁጥጥር ክፍፍል" : "Technical Regulation Div."} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/directory"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all"
                  style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)" }}>
                  {am ? "ሁሉም ክፍሎች" : "All Units"}
                </Link>
              </div>
            </motion.div>

            {/* Key stats */}
            <motion.div {...fade(0.1)} className="grid grid-cols-2 gap-3">
              {KEY_FACTS.map(({ en, am: amL, value }) => (
                <div key={en} className="rounded-xl p-4 text-center"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}>
                  <p className="text-2xl font-black mb-1" style={{ color: "#D97706" }}>{value}</p>
                  <p className={`text-xs ${am ? "font-ethiopic" : ""}`} style={{ color: "rgba(255,255,255,0.6)" }}>
                    {am ? amL : en}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Regulated sectors strip */}
      <div className="border-b border-border bg-white">
        <div className="mx-auto max-w-screen-lg px-6 py-5">
          <div className="flex flex-wrap gap-3 items-center">
            <span className={`text-xs font-bold uppercase tracking-widest mr-2 ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#0F2A4A" }}>
              {am ? "ዘርፎቻችን" : "Regulated Sectors:"}
            </span>
            {SECTORS.map(({ en, am: amL, color }) => (
              <span key={en}
                className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${am ? "font-ethiopic" : ""}`}
                style={{ backgroundColor: color }}>
                {am ? amL : en}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Services grid */}
      <div className="mx-auto max-w-screen-lg px-6 py-12">
        <motion.div {...fade(0.05)} className="mb-8">
          <h2 className={`text-2xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
            {am ? "ዋና አገልግሎቶቻችን" : "Our Core Services"}
          </h2>
          <p className={`text-sm text-muted-foreground ${am ? "font-ethiopic" : ""}`}>
            {am ? "የኢንዱስትሪ ዘርፍ አገልግሎቶቻችን — ሁሉም ወደ ዝርዝር ያስሱ።"
                : "All services under the Industrial Technology regulatory sector — click to explore."}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.titleEn} {...fade(0.055 * i)}
                className="bg-white rounded-xl border border-border p-6 hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col"
                style={{ borderTopWidth: 3, borderTopColor: s.color }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-lg p-2.5 shrink-0" style={{ backgroundColor: `${s.color}12` }}>
                    <Icon className="h-5 w-5" style={{ color: s.color }} />
                  </div>
                </div>
                <h3 className={`font-bold text-sm mb-2 leading-snug flex-none ${am ? "font-ethiopic" : ""}`}
                  style={{ color: "#0F2A4A" }}>
                  {am ? s.titleAm : s.titleEn}
                </h3>
                <p className={`text-xs text-muted-foreground leading-relaxed flex-1 ${am ? "font-ethiopic" : ""}`}>
                  {am ? s.descAm : s.descEn}
                </p>
                <Link to={`/units/${s.slug}`}
                  className="inline-flex items-center gap-1 mt-4 text-xs font-semibold transition-colors hover:underline"
                  style={{ color: s.color }}>
                  {am ? "ዝርዝር ይመልከቱ" : "Learn more"} <ArrowRight className="h-3 w-3" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* How to apply */}
        <motion.div {...fade(0.25)} className="mt-12 rounded-2xl overflow-hidden border border-border">
          <div className="px-6 py-4" style={{ backgroundColor: "#0F2A4A" }}>
            <h3 className={`font-bold text-white ${am ? "font-ethiopic" : ""}`}>
              {am ? "ፈቃድ እንዴት ማግኘት ይቻላል?" : "How to Apply for a License"}
            </h3>
          </div>
          <div className="bg-white px-6 py-5">
            <ol className="space-y-3">
              {[
                { en: "Submit a completed application form to the relevant department", am: "ለሚመለከተው መምሪያ ሙሉ የማመልከቻ ቅጽ ያስገቡ" },
                { en: "Provide all required technical documentation and safety plans", am: "ሁሉም አስፈላጊ ቴክኒካዊ ሰነዶችና የደህንነት ዕቅዶች ያቅርቡ" },
                { en: "Pay the applicable regulatory fee", am: "አስፈላጊ የቁጥጥር ክፍያ ይፈጽሙ" },
                { en: "Await inspection and technical review by ETA experts", am: "በኢቴአ ባለሙያዎች ኢንስፔክሽን እና ቴክኒካዊ ክለሳ ይጠብቁ" },
                { en: "Receive your license upon successful approval", am: "ስኬታማ ማጽደቅ ሲደረስ ፈቃድዎን ይቀበሉ" },
              ].map(({ en, am: amS }, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full text-xs font-black text-white flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: "#0F2A4A" }}>{i + 1}</span>
                  <span className={`text-sm text-muted-foreground ${am ? "font-ethiopic" : ""}`}
                    style={{ color: "#1E293B" }}>{am ? amS : en}</span>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex gap-3">
              <Link to="/contact"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all"
                style={{ backgroundColor: "#D97706", color: "#fff" }}>
                {am ? "ይወዳደሩ" : "Apply Now"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/units/industrial-technology-regulation"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border transition-all"
                style={{ borderColor: "#0F2A4A", color: "#0F2A4A" }}>
                {am ? "ክፍሉን ይወቁ" : "Learn about the Department"}
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
