import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Target, Eye, Star, Shield, Lightbulb, Users, Globe, Award, CheckCircle2 } from "lucide-react";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: d } });

const VALUES = [
  { icon: Shield,       en: "Integrity",       am: "ሐቀኝነት",    color: "#0F2A4A",
    descEn: "Upholding the highest standards of transparency, accountability and ethical conduct across all regulatory activities.",
    descAm: "በሁሉም የቁጥጥር ሥራዎቻችን ከፍተኛ የግልጽነት፣ ተጠያቂነት እና የሥነ-ምግባር ደረጃዎችን እናከብራለን።" },
  { icon: Lightbulb,    en: "Innovation",      am: "ፈጠራ",      color: "#0D9488",
    descEn: "Embracing forward-looking frameworks that keep pace with the rapid evolution of technology.",
    descAm: "ከቴክኖሎጂ ፈጣን እድገት ጋር ለሚዛመዱ ወደፊት የሚመለከቱ ማዕቀፎችን ማዘጋጀት።" },
  { icon: Users,        en: "Collaboration",   am: "ትብብር",      color: "#D97706",
    descEn: "Working in partnership with government bodies, private sector, academia and international organizations.",
    descAm: "ከፌዴራል እና ክልል አካላት፣ ከግሉ ዘርፍ፣ ከትምህርት ተቋማት እና ዓለም አቀፍ ድርጅቶች ጋር የጋራ ሥራ።" },
  { icon: Globe,        en: "Excellence",      am: "ምርጥነት",    color: "#0F2A4A",
    descEn: "Striving for the highest quality in service delivery, regulatory outputs and technology governance.",
    descAm: "በአገልግሎት አቅርቦት፣ በቁጥጥር ውጤቶች እና ቴክኖሎጂ አስተዳደር ከፍተኛ ጥራትን ማስጠበቅ።" },
  { icon: Award,        en: "Professionalism", am: "ሙያዊነት",    color: "#0D9488",
    descEn: "Delivering regulatory services with technical competence, speed and dedication.",
    descAm: "ቁጥጥር አገልግሎቶችን በቴክኒካዊ ብቃት፣ ፍጥነት እና ያለ ሰስቴ ማቅረብ።" },
  { icon: CheckCircle2, en: "Public Interest", am: "የህዝብ ጥቅም", color: "#D97706",
    descEn: "Every regulatory decision guided by the safety, wellbeing and long-term benefit of the Ethiopian people.",
    descAm: "እያንዳንዱ ውሳኔ የኢትዮጵያ ሕዝብ ደህንነት እና የረዥም ጊዜ ጥቅም ላይ ያተኩራል።" },
];

export default function VisionMissionPage() {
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
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <Link to="/about" className="hover:text-white" style={{ color: "#0D9488" }}>About ETA</Link><span>/</span>
            <span className="text-white">Vision, Mission & Values</span>
          </nav>
          <motion.div {...fade(0)}>
            <h1 className={`text-3xl md:text-5xl font-bold mb-4 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ራዕይ፣ ተልዕኮ እና እሴቶች" : "Vision, Mission & Values"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am ? "ኢቴአ ምን ወደፊት ለማድረስ፣ ዛሬ ምን ለማከናወን እና ሁልጊዜ ምን ዓይነት ሰዎች ለሆን ያለመ ነው።"
                  : "What ETA aims to achieve, what it does every day, and the values that always guide how it operates."}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-lg px-6 py-12 space-y-10">
        {/* Mission */}
        <motion.div {...fade(0.1)} className="bg-white rounded-2xl p-8 shadow-sm border-l-4" style={{ borderColor: "#0D9488", borderTopWidth:1, borderRightWidth:1, borderBottomWidth:1, borderTopColor:"#e2e8f0", borderRightColor:"#e2e8f0", borderBottomColor:"#e2e8f0" }}>
          <div className="flex items-center gap-3 mb-5">
            <div className="rounded-xl p-3" style={{ backgroundColor: "rgba(13,148,136,0.12)" }}>
              <Target className="h-6 w-6" style={{ color: "#0D9488" }} />
            </div>
            <div>
              <h2 className="text-xl font-bold" style={{ color: "#0F2A4A" }}>{am ? "ተልዕኮ" : "Mission"}</h2>
              <p className={`text-xs text-muted-foreground ${am ? "" : "font-ethiopic"}`}>{am ? "Mission" : "ተልዕኮ"}</p>
            </div>
          </div>
          <p className={`text-base leading-relaxed mb-3 ${am ? "font-ethiopic" : ""}`} style={{ color: "#1E293B" }}>
            {am
              ? "ፈጠራን፣ ብሔራዊ ፉክክር እና ቀጣይ ልማትን ለማሳደግ ቴክኖሎጂዎችን ለሕዝብ ደህንነት፣ ጥራትና ታማኝነት ደረጃ ጋር ሲስተምዓዊ ቁጥጥርና ምዘና ማቅረብ።"
              : "To provide systematic regulation and assessment of technologies against public safety, quality and reliability standards — thereby promoting innovation, national competitiveness, and sustainable development in Ethiopia."}
          </p>
          <p className={`text-sm leading-relaxed text-muted-foreground ${am ? "" : "font-ethiopic"}`}>
            {am ? "To promote innovation, national competitiveness and sustainable development."
                : "ፈጠራን፣ ብሔራዊ ፉክክር እና ቀጣይ ልማትን ለማሳደግ ሲስተምዓዊ ቁጥጥርና ምዘና ማቅረብ።"}
          </p>
        </motion.div>

        {/* Vision */}
        <motion.div {...fade(0.15)} className="bg-white rounded-2xl p-8 shadow-sm border-l-4" style={{ borderColor: "#D97706", borderTopWidth:1, borderRightWidth:1, borderBottomWidth:1, borderTopColor:"#e2e8f0", borderRightColor:"#e2e8f0", borderBottomColor:"#e2e8f0" }}>
          <div className="flex items-center gap-3 mb-5">
            <div className="rounded-xl p-3" style={{ backgroundColor: "rgba(217,119,6,0.12)" }}>
              <Eye className="h-6 w-6" style={{ color: "#D97706" }} />
            </div>
            <div>
              <h2 className="text-xl font-bold" style={{ color: "#0F2A4A" }}>{am ? "ራዕይ" : "Vision"}</h2>
              <p className={`text-xs text-muted-foreground ${am ? "" : "font-ethiopic"}`}>{am ? "Vision" : "ራዕይ"}</p>
            </div>
          </div>
          <p className={`text-base leading-relaxed mb-3 ${am ? "font-ethiopic" : ""}`} style={{ color: "#1E293B" }}>
            {am
              ? "ሁሉም ቴክኖሎጂ ደህናና ሀገሪቱን የሚጠቅም በሆነበት ብልጽግናዊ ኢትዮጵያ — ETA በአፍሪካ ግንባር ቀደም የቴክኖሎጂ ቁጥጥር ባለስልጣን ሆኖ ይታወቃል።"
              : "A prosperous and innovative Ethiopia where every technology in use is safe, certified and contributing to national development — with ETA recognized as the leading technology regulatory authority in Africa."}
          </p>
          <p className={`text-sm leading-relaxed text-muted-foreground ${am ? "" : "font-ethiopic"}`}>
            {am ? "ETA recognized as Africa's leading technology regulatory authority."
                : "ኢቴአ የአፍሪካ ግንባር ቀደም የቴክኖሎጂ ቁጥጥር ባለስልጣን ሆኖ ይታወቃል።"}
          </p>
        </motion.div>

        {/* Values grid */}
        <motion.div {...fade(0.2)}>
          <div className="flex items-center gap-2 mb-6">
            <div className="rounded-lg p-2" style={{ backgroundColor: "rgba(15,42,74,0.1)" }}>
              <Star className="h-5 w-5" style={{ color: "#0F2A4A" }} />
            </div>
            <h2 className={`text-xl font-bold ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
              {am ? "ዋና እሴቶቻችን" : "Our Core Values"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map((v, i) => {
              const Icon = v.icon;
              return (
                <motion.div key={v.en} {...fade(0.05 * i)}
                  className="bg-white rounded-xl p-6 shadow-sm border border-border hover:shadow-md transition-all hover:-translate-y-0.5"
                  style={{ borderTopWidth: 3, borderTopColor: v.color }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="rounded-lg p-2.5" style={{ backgroundColor: `${v.color}12` }}>
                      <Icon className="h-5 w-5" style={{ color: v.color }} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm" style={{ color: v.color }}>{am ? v.am : v.en}</h3>
                      <p className={`text-[11px] text-muted-foreground ${am ? "" : "font-ethiopic"}`}>{am ? v.en : v.am}</p>
                    </div>
                  </div>
                  <p className={`text-sm text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                    {am ? v.descAm : v.descEn}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
