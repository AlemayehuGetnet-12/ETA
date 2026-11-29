import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Target, Eye, Star, Shield, Lightbulb,
  Users, Globe, Award, ArrowRight, CheckCircle2
} from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

const VALUES = [
  {
    icon: Shield,
    titleEn: "Integrity",
    titleAm: "ሐቀኝነት",
    descEn: "We uphold the highest standards of transparency, accountability, and ethical conduct in all our regulatory activities.",
    descAm: "በሁሉም የቁጥጥር ሥራዎቻችን ከፍተኛ የግልጽነት፣ ተጠያቂነት እና የሥነ-ምግባር ደረጃዎችን እናከብራለን።",
    color: "#15803D",
    bg: "#DCFCE7",
  },
  {
    icon: Lightbulb,
    titleEn: "Innovation",
    titleAm: "ፈጠራ",
    descEn: "We embrace cutting-edge thinking to develop forward-looking regulatory frameworks that keep pace with technological advancement.",
    descAm: "ከቴክኖሎጂ እድገት ጋር ለሚዛመዱ ወደፊት የሚመለከቱ የቁጥጥር ማዕቀፎችን ለማዘጋጀት ዘመናዊ አስተሳሰብን እናበረታታለን።",
    color: "#EAB308",
    bg: "#FEF9C3",
  },
  {
    icon: Users,
    titleEn: "Collaboration",
    titleAm: "ትብብር",
    descEn: "We work in partnership with government bodies, the private sector, academia and international organizations.",
    descAm: "ከመንግሥት አካላት፣ ከግሉ ዘርፍ፣ ከትምህርት ተቋማት እና ዓለም አቀፍ ድርጅቶች ጋር በጋራ እንሠራለን።",
    color: "#059669",
    bg: "#D1FAE5",
  },
  {
    icon: Globe,
    titleEn: "Excellence",
    titleAm: "ምርጥነት",
    descEn: "We strive for the highest quality in service delivery, regulatory outputs, and national technology governance.",
    descAm: "በአገልግሎት አቅርቦት፣ በቁጥጥር ውጤቶች እና በሀገራዊ ቴክኖሎጂ አስተዳደር ከፍተኛ ጥራትን ለማስጠበቅ እንጥራለን።",
    color: "#DC2626",
    bg: "#FEE2E2",
  },
  {
    icon: Award,
    titleEn: "Professionalism",
    titleAm: "ሙያዊነት",
    descEn: "Our staff are trained technical experts who deliver regulatory services with competence, speed, and dedication.",
    descAm: "ሠራተኞቻችን ቁጥጥር አገልግሎቶችን በብቃት፣ በፍጥነት እና ያለ ሰስቴ የሚያቀርቡ ሰልጥነው ያሉ ቴክኒካዊ ባለሙያዎች ናቸው።",
    color: "#CA8A04",
    bg: "#FEF3C7",
  },
  {
    icon: CheckCircle2,
    titleEn: "Public Interest",
    titleAm: "የህዝብ ጥቅም",
    descEn: "Every regulatory decision is guided by the safety, wellbeing, and long-term benefit of the Ethiopian public.",
    descAm: "እያንዳንዱ የቁጥጥር ውሳኔ የኢትዮጵያ ሕዝብ ደህንነት፣ ሕይወት እና የረዥም ጊዜ ጥቅም ላይ ያተኩራል።",
    color: "#166534",
    bg: "#DCFCE7",
  },
];

const LEADERSHIP = [
  { nameEn: "Dr. Belete Molla", nameAm: "ዶ/ር በለጠ ሞላ", roleEn: "Director General", roleAm: "ዋና ዳይሬክተር", initial: "B" },
  { nameEn: "Eng. Tigist Haile", nameAm: "ኢንጂ. ትዕግስት ሐይሌ", roleEn: "Deputy DG — Technical Regulation", roleAm: "ምክትል ዋ/ዳ — ቴክኒካዊ ቁጥጥር", initial: "T" },
  { nameEn: "Eng. Dawit Bekele", nameAm: "ኢንጂ. ዳዊት በቀለ", roleEn: "Deputy DG — Inspection & Compliance", roleAm: "ምክትል ዋ/ዳ — ኢንስፔክሽን", initial: "D" },
  { nameEn: "Ato Yonas Tesfaye", nameAm: "አቶ ዮናስ ተስፋዬ", roleEn: "Deputy DG — Admin & Support", roleAm: "ምክትል ዋ/ዳ — አስተዳደር", initial: "Y" },
];

export default function AboutPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const am = lang === "am";

  return (
    <div className="min-h-full">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-[#15803D] px-6 py-20 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -left-20 w-96 h-96 bg-[#EAB308] rounded-full blur-3xl" />
          <div className="absolute -bottom-10 right-0 w-64 h-64 bg-[#DC2626] rounded-full blur-3xl" />
        </div>
        {/* Ethiopian flag tricolor bar */}
        <div className="absolute top-0 left-0 w-full flex h-2">
          <div className="flex-1 bg-[#15803D]" />
          <div className="flex-1 bg-[#EAB308]" />
          <div className="flex-1 bg-[#DC2626]" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <motion.div {...fadeUp(0)}>
            <div className="flex justify-center mb-6">
              <ETALogo size="lg" showText={false} />
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ስለ ኢቴአ" : "About ETA"}
            </h1>
            <p className="text-xl font-ethiopic text-white/80 mb-2">
              የኢትዮጵያ ቴክኖሎጂ ባለስልጣን
            </p>
            <p className="text-base text-white/70 max-w-2xl mx-auto leading-relaxed">
              {am
                ? "ኢቴአ ለኢትዮጵያ ሰዎች ደህንነት፣ ብልጽግናና ቀጣይ ልማት ቴክኖሎጂዎችን የሚቆጣጠር፣ የሚፈቅድ እና የሚቆጣጠር ብሔራዊ ቴክኒካዊ ባለስልጣን ነው።"
                : "ETA is Ethiopia's national technology regulatory authority — licensing, inspecting and governing technologies to ensure the safety, prosperity and sustainable development of the Ethiopian people."}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Mission & Vision ── */}
      <section className="bg-background px-6 py-16">
        <div className="mx-auto max-w-screen-lg grid md:grid-cols-2 gap-8">
          {/* Mission */}
          <motion.div {...fadeUp(0.1)}
            className="rounded-2xl border-2 border-[#15803D] bg-[#DCFCE7]/40 p-8 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#15803D]/10 rounded-bl-full" />
            <div className="flex items-center gap-3 mb-5">
              <div className="rounded-xl bg-[#15803D] p-3">
                <Target className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#15803D]">
                  {am ? "ተልዕኮ" : "Mission"}
                </h2>
                <p className="text-xs text-muted-foreground font-ethiopic">
                  {am ? "Mission" : "ተልዕኮ"}
                </p>
              </div>
            </div>
            <p className={`text-base leading-relaxed text-foreground ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ፈጠራን፣ ብሔራዊ ፉክክር እና ቀጣይ ልማትን ለማሳደግ ቴክኖሎጂዎችን ለሕዝብ ደህንነት፣ ጥራትና ታማኝነት ደረጃ ጋር ሲስተምዓዊ ቁጥጥርና ምዘና ማቅረብ።"
                : "To provide systematic regulation and assessment of technologies against public safety, quality and reliability standards — thereby promoting innovation, national competitiveness, and sustainable development in Ethiopia."}
            </p>
            <div className="mt-4 font-ethiopic text-sm text-muted-foreground leading-relaxed">
              {am
                ? "To provide systematic regulation and assessment of technologies against public safety, quality and reliability standards."
                : "ፈጠራን፣ ብሔራዊ ፉክክር እና ቀጣይ ልማትን ለማሳደግ ቴክኖሎጂዎችን ለሕዝብ ደህንነት ደረጃ ጋር ሲስተምዓዊ ቁጥጥርና ምዘና ማቅረብ።"}
            </div>
          </motion.div>

          {/* Vision */}
          <motion.div {...fadeUp(0.2)}
            className="rounded-2xl border-2 border-[#EAB308] bg-[#FEF9C3]/40 p-8 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#EAB308]/10 rounded-bl-full" />
            <div className="flex items-center gap-3 mb-5">
              <div className="rounded-xl bg-[#EAB308] p-3">
                <Eye className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#CA8A04]">
                  {am ? "ራዕይ" : "Vision"}
                </h2>
                <p className="text-xs text-muted-foreground font-ethiopic">
                  {am ? "Vision" : "ራዕይ"}
                </p>
              </div>
            </div>
            <p className={`text-base leading-relaxed text-foreground ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ኢትዮጵያ ደህናና ፈጠራ-ተኮር ቴክኖሎጂ ስነ-ምህዳር ያለት ሀገር ትሆን ዘንድ — ETA የሚቆጣጠር ቴክኖሎጂዎች ሁሉ ሰው የሚጠቀምባቸው፣ ደህናና ሀገሪቱን የሚጠቅሙ እንዲሆኑ ማድረግ።"
                : "A prosperous and innovative Ethiopia where every technology in use is safe, certified, and contributing to the nation — with ETA recognized as the leading technology regulatory authority in Africa."}
            </p>
            <div className="mt-4 font-ethiopic text-sm text-muted-foreground leading-relaxed">
              {am
                ? "A prosperous Ethiopia where every technology is safe, certified and contributing to the nation."
                : "ሁሉም ቴክኖሎጂ ደህናና ሀገሪቱን የሚጠቅም በሆነበት ብልጽግናዊ ኢትዮጵያ — ETA በአፍሪካ ግንባር ቀደም የቴክኖሎጂ ቁጥጥር ባለስልጣን ሆኖ ይታወቃል።"}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="bg-muted/30 px-6 py-16">
        <div className="mx-auto max-w-screen-lg">
          <motion.div {...fadeUp(0)} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-[#15803D]/10 text-[#15803D] px-4 py-1.5 rounded-full text-sm font-semibold mb-3">
              <Star className="h-4 w-4" />
              {am ? "ዋና እሴቶቻችን" : "Our Core Values"}
            </div>
            <h2 className={`text-2xl md:text-3xl font-bold ${am ? "font-ethiopic" : ""}`}>
              {am ? "ETA ስትፈጽም የምትመራባቸው እሴቶች" : "The values that guide ETA"}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map((v, i) => {
              const Icon = v.icon;
              return (
                <motion.div key={v.titleEn} {...fadeUp(i * 0.07)}
                  className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-all hover:-translate-y-1"
                  style={{ borderTopWidth: 3, borderTopColor: v.color }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="rounded-lg p-2.5" style={{ backgroundColor: v.bg }}>
                      <Icon className="h-5 w-5" style={{ color: v.color }} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm" style={{ color: v.color }}>
                        {am ? v.titleAm : v.titleEn}
                      </h3>
                      <p className={`text-xs text-muted-foreground ${am ? "" : "font-ethiopic"}`}>
                        {am ? v.titleEn : v.titleAm}
                      </p>
                    </div>
                  </div>
                  <p className={`text-sm text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                    {am ? v.descAm : v.descEn}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Leadership ── */}
      <section className="bg-background px-6 py-16">
        <div className="mx-auto max-w-screen-lg">
          <motion.div {...fadeUp(0)} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-[#EAB308]/10 text-[#CA8A04] px-4 py-1.5 rounded-full text-sm font-semibold mb-3">
              <Users className="h-4 w-4" />
              {am ? "አመራሩ" : "Leadership"}
            </div>
            <h2 className={`text-2xl md:text-3xl font-bold ${am ? "font-ethiopic" : ""}`}>
              {am ? "ዋና አመራሮቻችን" : "Executive Leadership"}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LEADERSHIP.map((p, i) => (
              <motion.div key={p.nameEn} {...fadeUp(i * 0.07)}
                className="bg-card rounded-xl border border-border p-6 text-center hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#15803D] to-[#EAB308] text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4 ring-4 ring-[#15803D]/20">
                  {p.initial}
                </div>
                <h3 className={`font-bold text-sm mb-1 ${am ? "font-ethiopic" : ""}`}>
                  {am ? p.nameAm : p.nameEn}
                </h3>
                <p className={`text-xs text-[#15803D] font-semibold ${am ? "font-ethiopic" : ""}`}>
                  {am ? p.roleAm : p.roleEn}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats Banner ── */}
      <section className="bg-[#15803D] px-6 py-12 text-white">
        <div className="mx-auto max-w-screen-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "56+", label: am ? "ድርጅታዊ ክፍሎች" : "Org. Units" },
              { value: "8", label: am ? "የክልል ጽ/ቤቶች" : "Regional Offices" },
              { value: "10", label: am ? "ዋና መምሪያዎች" : "Departments" },
              { value: "2024", label: am ? "የተቋቋመ" : "Established" },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="text-4xl font-bold text-[#EAB308]">{value}</p>
                <p className={`text-white/80 text-sm mt-1 ${am ? "font-ethiopic" : ""}`}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-background px-6 py-16 text-center">
        <div className="mx-auto max-w-xl">
          <h2 className={`text-2xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
            {am ? "ተጨማሪ ማወቅ ይፈልጋሉ?" : "Want to learn more?"}
          </h2>
          <p className={`text-muted-foreground mb-6 ${am ? "font-ethiopic" : ""}`}>
            {am ? "ድርጅታዊ መዋቅሩን ያስሱ ወይም ለጥያቄዎ ያግኙን።" : "Explore our organizational structure or reach out with any questions."}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/directory" className="flex items-center gap-2 px-5 py-2.5 bg-[#15803D] text-white font-semibold rounded-lg hover:bg-[#166534] transition-colors">
              {am ? "ማውጫ ይመልከቱ" : "Explore Directory"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="flex items-center gap-2 px-5 py-2.5 border-2 border-[#15803D] text-[#15803D] font-semibold rounded-lg hover:bg-[#DCFCE7] transition-colors">
              {am ? "ያግኙን" : "Contact Us"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
