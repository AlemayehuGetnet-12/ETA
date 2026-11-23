import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Shield, ArrowRight, CheckCircle2, FileText, Calendar, Building2 } from "lucide-react";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: d } });

const PILLARS = [
  { en: "Technology Safety Regulation",    am: "የቴክኖሎጂ ደህንነት ቁጥጥር",       color: "#0D9488" },
  { en: "Radiation & Nuclear Oversight",   am: "የጨረራና ኒውክሌር ቁጥጥር",       color: "#D97706" },
  { en: "Chemical Technology Control",     am: "የኬሚካል ቴክኖሎጂ ቁጥጥር",       color: "#0F2A4A" },
  { en: "Market Surveillance",             am: "የገበያ ቅኝት",                  color: "#0D9488" },
  { en: "Inspection & Compliance",         am: "��ንስፔክሽን እና ተገዢነት",         color: "#D97706" },
  { en: "Standards & Metrology",           am: "ደረጃዎች እና ሜትሮሎጂ",           color: "#0F2A4A" },
];

export default function OverviewPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 50%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <nav className="flex items-center gap-2 text-xs mb-6" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span style={{ color: "#0D9488" }}>About ETA</span>
            <span>/</span>
            <span className="text-white">Overview</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.3)" }}>
              <Building2 className="h-3.5 w-3.5" />
              {am ? "ስለ ኢቴአ" : "About ETA"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-4 ${am ? "font-ethiopic" : ""}`}>
              {am ? "አጠቃላይ እይታ" : "Overview"}
            </h1>
            <p className={`text-white/70 max-w-2xl leading-relaxed text-base ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "የኢትዮጵያ ቴክኖሎጂ ባለስልጣን (ኢቴአ) በአዋጅ ቁጥር 1263/2021 ተቋቁሞ ሕዝብን፣ አካባቢን እና ንብረትን ከቴክኖሎጂ አጠቃቀም ጎጂ ውጤቶች ደህና ለማድረግ ያለመ ብሔራዊ ቴክኒካዊ ባለስልጣን ነው።"
                : "The Ethiopian Technology Authority (ETA) is a government organization established by Proclamation No. 1263/2021 to ensure the safety of the people, the environment and property from harmful effects of technology use and application in various industries and development sectors."}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-lg px-6 py-12 space-y-12">
        {/* Establishment */}
        <motion.section {...fade(0.1)} className="bg-white rounded-2xl p-8 shadow-sm border border-border">
          <div className="flex items-start gap-4 mb-6">
            <div className="rounded-xl p-3 shrink-0" style={{ backgroundColor: "rgba(13,148,136,0.1)" }}>
              <FileText className="h-6 w-6" style={{ color: "#0D9488" }} />
            </div>
            <div>
              <h2 className={`text-xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                {am ? "መቋቋምና ታሪካዊ ዳራ" : "Establishment & Background"}
              </h2>
              <p className={`text-sm leading-relaxed text-muted-foreground ${am ? "font-ethiopic" : ""}`}>
                {am
                  ? "ኢቴአ ቀደም ሲል 'የኢትዮጵያ ጨረራ ጥበቃ ባለስልጣን' (ERPA) በሚል ስያሜ ከ1993 ዓ.ም ጀምሮ ሲሠራ ቆይቶ፣ ሰፋ ያለ የቴክኖሎጂ ቁጥጥር ሥልጣን ተሰጥቶት በ2021 ዓ.ም ወደ ኢቴአ ተሸጋግሯል።"
                  : "ETA traces its roots to the Ethiopian Radiation Protection Authority (ERPA), founded in 1993. Under Proclamation No. 1263/2021, its mandate was significantly broadened from radiation protection to encompass all hazardous and emerging technologies — forming the Ethiopian Technology Authority."}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            {[
              { n: "1993", en: "Founded", am: "የተቋቋመ" },
              { n: "1263/2021", en: "Proclamation", am: "አዋጅ" },
              { n: "56+", en: "Org Units", am: "ክፍሎች" },
              { n: "8", en: "Regional Offices", am: "ክልል ጽ/ቤቶች" },
            ].map(({ n, en, am: amL }) => (
              <div key={en} className="text-center p-4 rounded-xl" style={{ backgroundColor: "#F8FAFC", border: "1px solid #e2e8f0" }}>
                <p className="text-2xl font-black" style={{ color: "#0F2A4A" }}>{n}</p>
                <p className={`text-xs text-muted-foreground mt-1 ${am ? "font-ethiopic" : ""}`}>{am ? amL : en}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Mandate */}
        <motion.section {...fade(0.15)} className="bg-white rounded-2xl p-8 shadow-sm border border-border">
          <div className="flex items-start gap-4 mb-6">
            <div className="rounded-xl p-3 shrink-0" style={{ backgroundColor: "rgba(217,119,6,0.1)" }}>
              <Shield className="h-6 w-6" style={{ color: "#D97706" }} />
            </div>
            <div>
              <h2 className={`text-xl font-bold mb-2 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                {am ? "ሥልጣንና ዓላማ" : "Mandate & Objective"}
              </h2>
              <p className={`text-sm leading-relaxed text-muted-foreground mb-4 ${am ? "font-ethiopic" : ""}`}>
                {am
                  ? "የባለስልጣኑ ዓላማ ሕዝብን፣ አካባቢን እና ንብረትን ከቴክኖሎጂ ጎጂ ውጤቶች ደህና ማድረግ ሲሆን፣ ቴክኖሎጂዎች በኢንዱስትሪ እና ልማት ዘርፎች ውስጥ ሲተገበሩ ደህንነታቸው፣ ጥራታቸው እና አስተማማኝነታቸው የሚሟላ መሆኑን ማረጋገጥ ነው።"
                  : "The objective of the Authority is to ensure the safety of the people, the environment and property from the harmful effect of technology — verifying that technologies deployed across Ethiopian industries meet safety, quality and reliability standards."}
              </p>
            </div>
          </div>
        </motion.section>

        {/* Core Functions */}
        <motion.section {...fade(0.2)}>
          <h2 className={`text-xl font-bold mb-6 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
            {am ? "ዋና ተግባራት" : "Core Regulatory Functions"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PILLARS.map((p, i) => (
              <motion.div key={p.en} {...fade(0.05 * i)}
                className="bg-white rounded-xl p-5 shadow-sm border border-border flex items-center gap-3 hover:shadow-md transition-shadow"
                style={{ borderLeftWidth: 3, borderLeftColor: p.color }}>
                <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: p.color }} />
                <span className={`text-sm font-medium ${am ? "font-ethiopic" : ""}`} style={{ color: "#1E293B" }}>
                  {am ? p.am : p.en}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Sub-page quick links */}
        <motion.section {...fade(0.25)} className="rounded-2xl p-6 text-white" style={{ backgroundColor: "#0F2A4A" }}>
          <h3 className={`font-bold mb-4 ${am ? "font-ethiopic" : ""}`} style={{ color: "#D97706" }}>
            {am ? "ስለ ኢቴአ ተጨማሪ ይወቁ" : "Learn more about ETA"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { to: "/about/vision-mission", en: "Vision, Mission & Values", am: "ራዕይ፣ ተልዕኮ እና እሴቶች" },
              { to: "/about/dg-message",     en: "Director General's Message", am: "የዋና ዳይሬክተር መልዕክት" },
              { to: "/about/leadership",     en: "Leadership",               am: "አመራሩ" },
              { to: "/about/structure",      en: "Organizational Structure",  am: "ድርጅታዊ መዋቅር" },
            ].map(({ to, en, am: amL }) => (
              <Link key={to} to={to}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-white/10"
                style={{ color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" style={{ color: "#0D9488" }} />
                {am ? amL : en}
              </Link>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
