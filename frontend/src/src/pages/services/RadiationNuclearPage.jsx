import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Zap, FileCheck, Search, ShieldCheck,
  AlertTriangle, BookOpen, ArrowRight, CheckCircle2,
} from "lucide-react";

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.42, delay: d },
});

const SERVICES = [
  {
    icon: FileCheck, color: "#0F2A4A",
    titleEn: "Radiation & Nuclear Technology Notification & Licensing",
    titleAm: "የጨረራና ኒዩክሌር ቴክኖሎጂ ማሳወቅና ፈቃድ አሰጣጥ",
    descEn: "Processes licensing applications for entities that use, import, export, transport, or store radiation and nuclear materials. Operates through two desks: Licensing and Notification.",
    descAm: "ጨረራ እና ኒውክሌር ቁሶችን ለሚጠቀሙ፣ ወደ ሀገር የሚያስገቡ ወይም ከሀገር የሚያስወጡ አካላት ፈቃድ ይሰጣል። ሁለት ዴስኮች አሉት — ፈቃድ አሰጣጥ እና ማሳወቅ።",
    slug: "radiation-nuclear-technology-regulation",
  },
  {
    icon: ShieldCheck, color: "#0D9488",
    titleEn: "Radiation & Nuclear Technology Regulatory Control",
    titleAm: "የጨረራና ኒዉክሌር ቴክኖሎጂ የሬጉላቶሪ ቁጥጥር",
    descEn: "Controls nuclear and radiation-emitting devices and materials during import, export, use, transport, disposal, transfer and storage. Established with 4 control desks.",
    descAm: "የኒውክሌር እና የጨረራ አመንጭ መሳሪያዎችና ቁሶችን ወደ ሀገር ሲገቡ፣ ሲወጡ፣ ጥቅም ሲውሉ፣ ሲጓጓዙ፣ ሲወገዱ፣ ሲዘዋወሩና ሲከማቹ ቁጥጥር ያካሂዳል። 4 ዴስኮች አሉት።",
    slug: "radiation-nuclear-technology-regulation",
  },
  {
    icon: Search, color: "#D97706",
    titleEn: "Technology Sector Research & Studies",
    titleAm: "የቴክኖሎጂ ዘርፍ ጥናትና ምርምር",
    descEn: "Conducts applied research to minimize adverse side-effects of technology use. Led by the Technology Research & Studies Executive, with Radio Analytical and Chemical Laboratory desks.",
    descAm: "ቴክኖሎጂ ጥቅም ላይ ሲዉል የጎንዮሽ ጉዳት እንዳያስከትል የሚደረገዉን ቁጥጥር ዉጤታማ የሚያደርጉ ምርምሮችን ያካሂዳሉ። ራዲዮ አናሊቲካልና ኬሚካል ላብራቶሪ ዴስኮች አሉት።",
    slug: "research-development-directorate",
  },
  {
    icon: AlertTriangle, color: "#0F2A4A",
    titleEn: "Radiation Safety Inspection",
    titleAm: "የጨረራ ደህንነት ኢንስፔክሽን",
    descEn: "Conducts field inspections at hospitals, industrial sites, and research centers to verify that radiation protection measures — time, distance and shielding — are properly implemented.",
    descAm: "በሆስፒታሎች፣ ኢንዱስትሪዎች እና ምርምር ማዕከሎች የጨረራ ጥበቃ — ጊዜ፣ ርቀት እና መጋረጃ — አጠቃቀምን ለማረጋገጥ የሜዳ ኢንስፔክሽን ያካሂዳሉ።",
    slug: "electronics-electrical-inspection",
  },
  {
    icon: BookOpen, color: "#0D9488",
    titleEn: "Public Awareness & Education",
    titleAm: "ለሕዝብ ግንዛቤ ማስጨበጥ",
    descEn: "Raises public awareness on radiation hazards, safe use of nuclear technologies, and the importance of compliance with national radiation protection standards.",
    descAm: "ስለ ጨረራ አደጋዎች፣ ደህናዉ የኒውክሌር ቴክኖሎጂ አጠቃቀምና ብሔራዊ የጨረራ ጥበቃ ደረጃዎችን ማክበር ለሕዝብ ያስተምራሉ።",
    slug: "public-relations-communication-directorate",
  },
  {
    icon: Zap, color: "#D97706",
    titleEn: "Nuclear Material Tracking & Verification",
    titleAm: "የኒውክሌር ቁስ ክትትልና ማረጋገጫ",
    descEn: "Tracks the movement and inventory of all nuclear and radioactive materials in Ethiopia to prevent illicit trafficking and ensure IAEA safeguards compliance.",
    descAm: "በኢትዮጵያ ውስጥ ያሉ ሁሉም ኒውክሌርና ራዲዮአክቲቭ ቁሶች ምድብ እና ንቅናቄ ይከታተሉ — ሕገወጥ ዝውውርን ለመከላከልና IAEA ደንቦችን ለማክበር።",
    slug: "radiation-nuclear-technology-regulation",
  },
];

const KEY_FACTS = [
  { en: "Established", am: "የጀመረው", value: "1993" },
  { en: "Licensed Facilities", am: "ፈቃድ ያላቸው ተቋማት", value: "200+" },
  { en: "Annual Inspections", am: "አመታዊ ኢንስፔክሽኖች", value: "80+" },
  { en: "IAEA Member", am: "IAEA አባል", value: "✓" },
];

export default function RadiationNuclearPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-16 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20"
          style={{ background: "radial-gradient(ellipse at 20% 60%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 10%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />

        <div className="relative mx-auto max-w-screen-lg">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span style={{ color: "#0D9488" }}>Services</span>
            <span>/</span>
            <span className="text-white">{am ? "ጨረራ እና ኒውክሌር ዘርፍ" : "Radiation & Nuclear Sector"}</span>
          </nav>

          <div className="grid md:grid-cols-2 gap-10 items-center">
            <motion.div {...fade(0)}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-5"
                style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.3)" }}>
                <Zap className="h-3.5 w-3.5" />
                {am ? "ጨረራ እና ኒውክሌር ዘርፍ" : "Radiation & Nuclear Sector"}
              </div>
              <h1 className={`text-3xl md:text-4xl font-bold mb-4 leading-tight ${am ? "font-ethiopic" : ""}`}>
                {am ? "የጨረራና ኒዩክሌር ቴክኖሎጂ አገልግሎቶች" : "Radiation & Nuclear Technology Services"}
              </h1>
              <p className={`text-white/70 leading-relaxed text-sm ${am ? "font-ethiopic" : ""}`}>
                {am
                  ? "ኢቴአ ጨረራ እና ኒውክሌር ቴክኖሎጂዎችን ሁሉ — ፈቃድ አሰጣጥ፣ ቁጥጥር፣ ኢንስፔክሽን እና ምርምር — ሕዝብን፣ አካባቢን እና ንብረትን ለመጠበቅ ያስተዳድራሉ።"
                  : "ETA regulates all radiation and nuclear technologies through licensing, regulatory control, inspection and research — protecting people, the environment and property across Ethiopia since 1993."}
              </p>
              <div className="flex gap-3 mt-6 flex-wrap">
                <Link to="/units/radiation-nuclear-technology-regulation"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all hover:scale-[1.03]"
                  style={{ backgroundColor: "#D97706", color: "#fff" }}>
                  {am ? "ክፍሉን ይመልከቱ" : "View Department"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/contact"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all"
                  style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)" }}>
                  {am ? "ያናግሩን" : "Contact Us"}
                </Link>
              </div>
            </motion.div>

            {/* Key facts */}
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

      {/* Services grid */}
      <div className="mx-auto max-w-screen-lg px-6 py-12">
        <motion.div {...fade(0.05)} className="mb-8">
          <h2 className={`text-2xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
            {am ? "ዋና አገልግሎቶቻችን" : "Our Core Services"}
          </h2>
          <p className={`text-sm text-muted-foreground ${am ? "font-ethiopic" : ""}`}>
            {am ? "የጨረራ እና ኒውክሌር ቴክኖሎጂ ዘርፍ አገልግሎቶቻችን።"
                : "Services provided under the Radiation & Nuclear Technology regulatory sector."}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.titleEn} {...fade(0.06 * i)}
                className="bg-white rounded-xl border border-border p-6 hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col"
                style={{ borderTopWidth: 3, borderTopColor: s.color }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-lg p-2.5 shrink-0" style={{ backgroundColor: `${s.color}12` }}>
                    <Icon className="h-5 w-5" style={{ color: s.color }} />
                  </div>
                </div>
                <h3 className={`font-bold text-sm mb-2 leading-snug ${am ? "font-ethiopic" : ""}`}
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

        {/* Important note */}
        <motion.div {...fade(0.2)} className="mt-10 rounded-xl p-6"
          style={{ backgroundColor: "rgba(13,148,136,0.08)", border: "1px solid rgba(13,148,136,0.2)" }}>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0" style={{ color: "#0D9488" }} />
            <div>
              <p className={`font-bold text-sm mb-1 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                {am ? "ጥበቃ ቁልፍ ሦስቱ" : "The Three Pillars of Radiation Protection"}
              </p>
              <p className={`text-sm leading-relaxed text-muted-foreground ${am ? "font-ethiopic" : ""}`}>
                {am
                  ? "ጊዜ፣ ርቀት እና መጋረጃ (Personal Protective Equipment) በአግባቡ ከተጠቀሙ እና ከተገበሩ — ከጨረራ ጠንቅ ደህና ሆነው ይቆያሉ።"
                  : "Time, distance and shielding (Personal Protective Equipment) — when properly applied, these three principles ensure full protection from radiation hazards."}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
