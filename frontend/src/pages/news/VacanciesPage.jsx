import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Briefcase, MapPin, Clock, ArrowRight, Users, Calendar, Loader2 } from "lucide-react";
import { contentApi } from "@/lib/api";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: d } });

const VACANCIES = [
  {
    id: 1, status: "open", color: "#0D9488",
    refNo: "ETA/VAC/2026/011",
    titleEn: "Senior Radiation Safety Inspector",
    titleAm: "ከፍተኛ የጨረራ ደህንነት ኢንስፔክተር",
    unitEn: "Radiation & Nuclear Technology Regulation Dept.",
    unitAm: "የጨረራና ኒውክሌር ቴክ. ቁጥጥር መምሪያ",
    locationEn: "Addis Ababa Headquarters",
    locationAm: "አዲስ አበባ ዋና መ/ቤት",
    typeEn: "Full-time", typeAm: "ሙሉ ሰዓት",
    deadlineEn: "December 20, 2026", deadlineAm: "ታኅሳስ 11, 2019",
    requirementsEn: ["BSc/MSc in Nuclear Engineering, Physics or related field", "5+ years regulatory inspection experience", "IAEA training certificate preferred"],
    requirementsAm: ["ምህሃ/ሠሰ ኒውክሌር ምህንድስና፣ ፊዚክስ ወይም ተዛማጅ ዘርፍ", "5+ ዓመት የቁጥጥር ኢንስፔክሽን ልምድ", "IAEA ሥልጠና የምስክር ወረቀት ቅድሚያ ይሰጣል"],
  },
  {
    id: 2, status: "open", color: "#D97706",
    refNo: "ETA/VAC/2026/012",
    titleEn: "Industrial Technology Regulation Officer",
    titleAm: "የኢንዱስትሪ ቴክኖሎጂ ቁጥጥር ኃላፊ",
    unitEn: "Industrial Technology Regulation Dept.",
    unitAm: "የኢንዱስትሪ ቴክ. ቁጥጥር መምሪያ",
    locationEn: "Addis Ababa Headquarters",
    locationAm: "አዲስ አበባ ዋና መ/ቤት",
    typeEn: "Full-time", typeAm: "ሙሉ ሰዓት",
    deadlineEn: "December 25, 2026", deadlineAm: "ታኅሳስ 16, 2019",
    requirementsEn: ["BSc in Industrial/Mechanical/Electrical Engineering", "3+ years industry regulatory experience", "Knowledge of Ethiopian technology standards"],
    requirementsAm: ["ምህሃ ኢንዱስትሪ/ሜካኒካል/ኤሌክትሪካል ምህንድስና", "3+ ዓመት የኢንዱስትሪ ቁጥጥር ልምድ", "የኢትዮጵያ ቴክኖሎጂ ደረጃዎች እውቀት"],
  },
  {
    id: 3, status: "open", color: "#0F2A4A",
    refNo: "ETA/VAC/2026/013",
    titleEn: "Legal Affairs Officer",
    titleAm: "የህግ ጉዳዮች ኃላፊ",
    unitEn: "Legal Affairs Directorate",
    unitAm: "የህግ ጉዳዮች ዳይሬክቶሬት",
    locationEn: "Addis Ababa Headquarters",
    locationAm: "አዲስ አበባ ዋና መ/ቤት",
    typeEn: "Full-time", typeAm: "ሙሉ ሰዓት",
    deadlineEn: "January 5, 2027", deadlineAm: "ጥር 26, 2019",
    requirementsEn: ["LLB or LLM in Law", "3+ years legal experience, preferably in regulatory law", "Fluency in Amharic and English"],
    requirementsAm: ["ምህሃ ወይም ሠሰ ህግ", "3+ ዓመት የህግ ልምድ፣ ቁጥጥር ህጋዊ ዘርፍ ቅድሚያ ይሰጣል", "አማርኛ እና እንግሊዝኛ ቀናነት"],
  },
  {
    id: 4, status: "open", color: "#0D9488",
    refNo: "ETA/VAC/2026/014",
    titleEn: "Regional Officer — Hawassa Branch",
    titleAm: "ክልላዊ ኃላፊ — ሀዋሳ ቅርንጫፍ",
    unitEn: "Regional Coordination Directorate",
    unitAm: "ክልሎች ማስተባበሪያ ዳይሬክቶሬት",
    locationEn: "Hawassa Branch Office",
    locationAm: "ሀዋሳ ቅርንጫፍ ጽ/ቤት",
    typeEn: "Full-time", typeAm: "ሙሉ ሰዓት",
    deadlineEn: "January 10, 2027", deadlineAm: "ጥር 1, 2020",
    requirementsEn: ["BSc in Engineering, Science or related field", "2+ years field inspection experience", "Sidama/Amharic/English language skills"],
    requirementsAm: ["ምህሃ ምህንድስና፣ ሳይንስ ወይም ተዛማጅ", "2+ ዓመት የሜዳ ኢንስፔክሽን ልምድ", "ሲዳምኛ/አማርኛ/እንግሊዝኛ ቋንቋ ችሎታ"],
  },
  {
    id: 5, status: "open", color: "#D97706",
    refNo: "ETA/VAC/2026/015",
    titleEn: "ICT Systems Administrator",
    titleAm: "አይሲቲ ሲስተም አስተዳዳሪ",
    unitEn: "ICT & Digital Services Dept.",
    unitAm: "አይሲቲና ዲጂታል አገልግሎቶች መምሪያ",
    locationEn: "Addis Ababa Headquarters",
    locationAm: "አዲስ አበባ ዋና መ/ቤት",
    typeEn: "Full-time", typeAm: "ሙሉ ሰዓት",
    deadlineEn: "January 15, 2027", deadlineAm: "ጥር 6, 2020",
    requirementsEn: ["BSc in Computer Science, IT or related field", "3+ years systems administration experience", "Network security and Linux administration skills"],
    requirementsAm: ["ምህሃ ኮምፒዩተር ሳይንስ፣ IT ወይም ተዛማጅ", "3+ ዓመት ሲስተም አስተዳደር ልምድ", "የኔትወርክ ደህንነትና ሊኑክስ አስተዳደር ችሎታ"],
  },
];

const HOW_TO_APPLY = [
  { en: "Download the application form from the ETA website or collect from reception", am: "ከኢቴአ ድር ጣቢያ ወይም ዋና ጽ/ቤት አቀባበል ቅጹን ወርዱ" },
  { en: "Complete all sections and attach required documents (CV, credentials, photo)", am: "ሁሉም ክፍሎች ሞልተው አስፈላጊ ሰነዶች (CV፣ ምስክርነቶች፣ ፎቶ) አያይዙ" },
  { en: "Submit in person or by email to hr@eta.gov.et before the stated deadline", am: "ወይም ፊት ለፊት ወይም hr@eta.gov.et ወደ ሚለው ኢሜይል ቀነ-ገደቡ ውስጥ ያስገቡ" },
  { en: "Only shortlisted candidates will be contacted for interview", am: "አጭር ዝርዝር ወደ ቃለ-ምልልስ የሚጠሩ ብቻ ነው" },
];

export default function VacanciesPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const [apiVacancies, setApiVacancies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contentApi.vacancies.list()
      .then((r) => setApiVacancies(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Merge API items first, then static fallback
  const allVacancies = [
    ...apiVacancies.map((v) => ({
      id: `api-${v.id}`, status: "open", color: "#0D9488",
      refNo: v.slug || v.id,
      titleEn: v.titleEn, titleAm: v.titleAm || v.titleEn,
      unitEn: v.department?.nameEn || "", unitAm: v.department?.nameAm || "",
      locationEn: "Addis Ababa Headquarters", locationAm: "አዲስ አበባ ዋና መ/ቤት",
      typeEn: v.positionType || "PERMANENT", typeAm: v.positionType || "PERMANENT",
      deadlineEn: v.deadline ? new Date(v.deadline).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "Open",
      deadlineAm: v.deadline ? new Date(v.deadline).toLocaleDateString("am-ET") : "ክፍት",
      requirementsEn: v.requirements ? v.requirements.split("\n") : [],
      requirementsAm: [],
    })),
    ...VACANCIES,
  ];

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20"
          style={{ background: "radial-gradient(ellipse at 20% 60%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 15%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <span style={{ color: "#0D9488" }}>{am ? "ዜናዎች" : "News"}</span><span>/</span>
            <span className="text-white">{am ? "የቅጥር ማስታወቂያዎች" : "Vacancies"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.3)" }}>
              <Briefcase className="h-3.5 w-3.5" />
              {am ? "የቅጥር ማስታወቂያዎች" : "Vacancy Announcements"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ክፍት የሥራ ቦታዎች" : "Open Positions"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "በኢቴአ ዋና መ/ቤት እና ክልላዊ ቅርንጫፍ ጽ/ቤቶች ያሉ ክፍት የሥራ ቦታዎች።"
                : "Open positions at ETA headquarters and regional branch offices across Ethiopia."}
            </p>
            <div className="flex items-center gap-3 mt-5">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold"
                style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488" }}>
                <Briefcase className="h-4 w-4" />
                {VACANCIES.length} {am ? "ክፍት ቦታዎች" : "Open Positions"}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-lg px-6 py-10 space-y-10">
        {/* Vacancies list */}
        <div className="space-y-4">
          {allVacancies.map((v, i) => (
            <motion.div key={v.id} {...fade(0.06 * i)}
              className="bg-white rounded-xl border border-border hover:shadow-lg transition-all overflow-hidden"
              style={{ borderLeftWidth: 4, borderLeftColor: v.color }}>
              <div className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{v.refNo}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: v.color }}>
                        {am ? "ክፍት" : "Open"}
                      </span>
                    </div>
                    <h3 className={`font-bold text-base leading-snug ${am ? "font-ethiopic" : ""}`}
                      style={{ color: "#0F2A4A" }}>
                      {am ? v.titleAm : v.titleEn}
                    </h3>
                    <p className={`text-sm font-semibold mt-0.5 ${am ? "font-ethiopic" : ""}`}
                      style={{ color: v.color }}>
                      {am ? v.unitAm : v.unitEn}
                    </p>
                  </div>
                  <button
                    className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white transition-all hover:scale-[1.03] ${am ? "font-ethiopic" : ""}`}
                    style={{ backgroundColor: v.color }}>
                    {am ? "ያመልክቱ" : "Apply Now"} <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {/* Meta row */}
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: v.color }} />
                    <span className={am ? "font-ethiopic" : ""}>{am ? v.locationAm : v.locationEn}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 shrink-0" style={{ color: v.color }} />
                    <span className={am ? "font-ethiopic" : ""}>{am ? v.typeAm : v.typeEn}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" style={{ color: v.color }} />
                    <span className={`font-semibold ${am ? "font-ethiopic" : ""}`} style={{ color: v.color }}>
                      {am ? "ቀነ-ገደብ: " : "Deadline: "}{am ? v.deadlineAm : v.deadlineEn}
                    </span>
                  </span>
                </div>

                {/* Requirements */}
                <div>
                  <p className={`text-xs font-bold mb-2 uppercase tracking-wide ${am ? "font-ethiopic" : ""}`}
                    style={{ color: "#0F2A4A" }}>
                    {am ? "ቅድመ ሁኔታዎች" : "Requirements"}
                  </p>
                  <ul className="space-y-1">
                    {(am ? v.requirementsAm : v.requirementsEn).map((req, ri) => (
                      <li key={ri} className={`flex items-start gap-2 text-xs text-muted-foreground ${am ? "font-ethiopic" : ""}`}>
                        <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: v.color }} />
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* How to apply */}
        <motion.div {...fade(0.3)} className="rounded-2xl overflow-hidden border border-border">
          <div className="px-6 py-4 text-white" style={{ backgroundColor: "#0F2A4A" }}>
            <h3 className={`font-bold text-base ${am ? "font-ethiopic" : ""}`}>
              {am ? "እንዴት ማመልከት ይቻላል?" : "How to Apply"}
            </h3>
          </div>
          <div className="bg-white px-6 py-5">
            <ol className="space-y-3 mb-5">
              {HOW_TO_APPLY.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full text-xs font-black text-white flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: "#0F2A4A" }}>{i + 1}</span>
                  <span className={`text-sm ${am ? "font-ethiopic" : ""}`} style={{ color: "#1E293B" }}>
                    {am ? step.am : step.en}
                  </span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
              <a href="mailto:hr@eta.gov.et"
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-white transition-all hover:scale-[1.03] ${am ? "font-ethiopic" : ""}`}
                style={{ backgroundColor: "#0D9488" }}>
                {am ? "ኢሜይል ያድርጉ: hr@eta.gov.et" : "Email: hr@eta.gov.et"}
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link to="/contact"
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold border-2 transition-all ${am ? "font-ethiopic" : ""}`}
                style={{ borderColor: "#0F2A4A", color: "#0F2A4A" }}>
                {am ? "ቅርንጫፋችን ያናግሩ" : "Contact our offices"}
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
