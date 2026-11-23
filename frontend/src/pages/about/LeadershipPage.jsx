import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: d } });

const LEADERS = [
  {
    initial: "B", color: "#0F2A4A",
    nameEn: "Dr. Belete Molla",          nameAm: "ዶ/ር በለጠ ሞላ",
    roleEn: "Director General",           roleAm: "ዋና ዳይሬክተር",
    email: "dg@eta.gov.et",
    bioEn: "Leads ETA's overall operations and represents the authority at national and international levels. Appointed under Proclamation No. 1263/2021.",
    bioAm: "አጠቃላይ የኢቴአ ሥራዎችን ይመራሉ፣ ባለስልጣኑን በሀገር ውስጥ እና ዓለም አቀፍ ደረጃ ይወክላሉ።",
    tier: "EXECUTIVE",
  },
  {
    initial: "T", color: "#0D9488",
    nameEn: "Eng. Tigist Haile",         nameAm: "ኢንጂ. ትዕግስት ሐይሌ",
    roleEn: "Deputy Director General — Technical Regulation", roleAm: "ምክትል ዋ/ዳ — ቴክኒካዊ ቁጥጥር",
    email: "ddg.tech@eta.gov.et",
    bioEn: "Oversees all technical regulation activities including industrial, radiation, chemical and emerging technology regulation.",
    bioAm: "ሁሉንም የቴክኒካዊ ቁጥጥር ሥራዎች — የኢንዱስትሪ፣ ጨረራ፣ ኬሚካልና አዳዲስ ቴክኖሎጂ ቁጥጥርን ይቆጣጠራሉ።",
    tier: "DDG",
  },
  {
    initial: "D", color: "#D97706",
    nameEn: "Eng. Dawit Bekele",         nameAm: "ኢንጂ. ዳዊት በቀለ",
    roleEn: "Deputy Director General — Inspection & Compliance", roleAm: "ምክትል ዋ/ዳ — ኢንስፔክሽን እና ተገዢነት",
    email: "ddg.inspect@eta.gov.et",
    bioEn: "Directs all inspection and compliance enforcement activities including electronics, product safety and technology risk assessment.",
    bioAm: "ሁሉንም የኢንስፔክሽን እና ተገዢነት አስፈጻሚ ሥራዎችን ይመራሉ።",
    tier: "DDG",
  },
  {
    initial: "Y", color: "#0F2A4A",
    nameEn: "Ato Yonas Tesfaye",         nameAm: "አቶ ዮናስ ተስፋዬ",
    roleEn: "Deputy Director General — Admin & Support Services", roleAm: "ምክትል ዋ/ዳ — አስተዳደርና ድጋፍ ሰጪ አገልግሎቶች",
    email: "ddg.admin@eta.gov.et",
    bioEn: "Manages administrative, HR, financial, procurement and digital services across ETA.",
    bioAm: "አስተዳደራዊ፣ የሰው ሀብት፣ ፋይናንስ፣ ግዥ እና ዲጂታል አገልግሎቶችን ያስተዳድራሉ።",
    tier: "DDG",
  },
  {
    initial: "H", color: "#0D9488",
    nameEn: "W/ro Hiwot Girma",          nameAm: "ወ/ሮ ሕይወት ግርማ",
    roleEn: "Internal Audit Directorate Head", roleAm: "የውስጥ ኦዲት ዳይሬክቶሬት ኃላፊ",
    email: "audit@eta.gov.et",
    bioEn: "Conducts independent audits ensuring financial integrity and regulatory compliance across all ETA units.",
    bioAm: "ነፃ ኦዲቶችን በማካሄድ የፋይናንስ ሐቀኝነትና ደንቦችን ማክበርን ያረጋግጣሉ።",
    tier: "DIRECTORATE",
  },
  {
    initial: "S", color: "#D97706",
    nameEn: "Ato Solomon Mekonnen",      nameAm: "አቶ ሰሎሞን መኮንን",
    roleEn: "Legal Affairs Directorate Head", roleAm: "የህግ ጉዳዮች ዳይሬክቶሬት ኃላፊ",
    email: "legal@eta.gov.et",
    bioEn: "Provides legal counsel, drafts regulations and manages all legal matters for ETA.",
    bioAm: "የህግ ምክር ይሰጣሉ፣ ደንቦችን ያዘጋጃሉ፣ ሁሉንም የህግ ጉዳዮች ያስተዳድራሉ።",
    tier: "DIRECTORATE",
  },
  {
    initial: "A", color: "#0F2A4A",
    nameEn: "Eng. Almaz Tadesse",        nameAm: "ኢንጂ. አልማዝ ታደሠ",
    roleEn: "Industrial Technology Regulation Dept. Head", roleAm: "የኢንዱስትሪ ቴክ. ቁጥጥር መምሪያ ኃላፊ",
    email: "industrial@eta.gov.et",
    bioEn: "Leads regulation of industrial technologies ensuring safety standards compliance across Ethiopian industries.",
    bioAm: "በኢትዮጵያ ኢንዱስትሪዎች ውስጥ ደህንነት ደረጃዎችን ማክበርን ለማረጋገጥ ይሠራሉ።",
    tier: "DEPARTMENT",
  },
  {
    initial: "G", color: "#0D9488",
    nameEn: "Ato Girma Alemu",           nameAm: "አቶ ግርማ አለሙ",
    roleEn: "Regional Coordination — Senior Officer", roleAm: "ክልሎች ማስተባበሪያ — ከፍተኛ ኃላፊ",
    email: "regional@eta.gov.et",
    bioEn: "Coordinates ETA's activities across all 8 regional branch offices and field operations.",
    bioAm: "በሁሉም 8 ቅርንጫፍ ጽ/ቤቶች የኢቴአ ሥራዎችን ያስተባብራሉ።",
    tier: "REGIONAL",
  },
];

const TIER_CONFIG = {
  EXECUTIVE:   { labelEn: "Executive Leadership",    labelAm: "ሥራ አስፈጻሚ አመራር",   color: "#0F2A4A" },
  DDG:         { labelEn: "Deputy Directors General", labelAm: "ምክትል ዋና ዳይሬክተሮች", color: "#0D9488" },
  DIRECTORATE: { labelEn: "Directorate Heads",        labelAm: "ዳይሬክቶሬት ኃላፊዎች",   color: "#D97706" },
  DEPARTMENT:  { labelEn: "Department Heads",         labelAm: "መምሪያ ኃላፊዎች",         color: "#0F2A4A" },
  REGIONAL:    { labelEn: "Regional Officers",         labelAm: "ክልላዊ ኃላፊዎች",         color: "#0D9488" },
};

export default function LeadershipPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  const tiers = ["EXECUTIVE","DDG","DIRECTORATE","DEPARTMENT","REGIONAL"];

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 20% 50%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 20%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <nav className="flex items-center gap-2 text-xs mb-6" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <Link to="/about" className="hover:text-white" style={{ color: "#0D9488" }}>About ETA</Link><span>/</span>
            <span className="text-white">{am ? "አመራሩ" : "Leadership"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "አመራሩ" : "ETA Leadership"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am ? "ኢቴአን የሚመሩ ሥራ አስፈጻሚ አካላት፣ ምክትል ዋና ዳይሬክተሮች እና ከፍተኛ ኃላፊዎች።"
                  : "The executive, deputy directors general, directorate heads and senior officers who lead ETA."}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-lg px-6 py-12 space-y-12">
        {tiers.map((tier) => {
          const cfg = TIER_CONFIG[tier];
          const members = LEADERS.filter(l => l.tier === tier);
          if (!members.length) return null;
          return (
            <section key={tier}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-5 w-1 rounded-full" style={{ backgroundColor: cfg.color }} />
                <h2 className={`text-base font-bold uppercase tracking-widest ${am ? "font-ethiopic" : ""}`}
                  style={{ color: cfg.color }}>
                  {am ? cfg.labelAm : cfg.labelEn}
                </h2>
                <div className="flex-1 h-px" style={{ backgroundColor: "#e2e8f0" }} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {members.map((m, i) => (
                  <motion.div key={m.nameEn} {...fade(i * 0.07)}
                    className="bg-white rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all hover:-translate-y-0.5">
                    {/* Top colour bar */}
                    <div className="h-1.5 w-full" style={{ backgroundColor: m.color }} />
                    <div className="p-5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black text-white shrink-0 ring-2"
                          style={{ backgroundColor: m.color, ringColor: `${m.color}30` }}>
                          {m.initial}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-bold text-sm truncate ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                            {am ? m.nameAm : m.nameEn}
                          </p>
                          <p className={`text-xs font-semibold leading-snug ${am ? "font-ethiopic" : ""}`}
                            style={{ color: m.color }}>
                            {am ? m.roleAm : m.roleEn}
                          </p>
                        </div>
                      </div>
                      <p className={`text-xs text-muted-foreground leading-relaxed mb-4 ${am ? "font-ethiopic" : ""}`}>
                        {am ? m.bioAm : m.bioEn}
                      </p>
                      <a href={`mailto:${m.email}`}
                        className="flex items-center gap-1.5 text-xs transition-colors hover:underline"
                        style={{ color: m.color }}>
                        <Mail className="h-3 w-3" />
                        {m.email}
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
