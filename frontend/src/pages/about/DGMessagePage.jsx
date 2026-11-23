import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Quote } from "lucide-react";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: d } });

export default function DGMessagePage() {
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
            <span className="text-white">{am ? "የዋና ዳይሬክተር መልዕክት" : "DG Message"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "የዋና ዳይሬክተር መልዕክት" : "Director General's Message"}
            </h1>
            <p className={`text-white/65 text-sm ${am ? "font-ethiopic" : ""}`}>
              {am ? "ከዋና ዳይሬክተሩ — ዶ/ር በለጠ ሞላ" : "From the Director General — Dr. Belete Molla"}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-lg px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Profile card */}
          <motion.div {...fade(0.1)} className="lg:col-span-1">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border sticky top-20">
              {/* Navy header */}
              <div className="h-28 relative" style={{ backgroundColor: "#0F2A4A" }}>
                <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 50% 100%,#0D9488,transparent 60%)" }} />
              </div>
              {/* Avatar */}
              <div className="px-6 pb-6 -mt-10 relative">
                <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white ring-4 ring-white mb-4"
                  style={{ backgroundColor: "#0D9488" }}>B</div>
                <h3 className={`font-bold text-lg mb-0.5 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                  {am ? "ዶ/ር በለጠ ሞላ" : "Dr. Belete Molla"}
                </h3>
                <p className={`text-sm font-semibold mb-3 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0D9488" }}>
                  {am ? "ዋና ዳይሬክተር" : "Director General"}
                </p>
                <p className={`text-xs text-muted-foreground ${am ? "font-ethiopic" : ""}`}>
                  {am ? "Ethiopian Technology Authority" : "Ethiopian Technology Authority"}
                </p>
                <div className="mt-5 pt-5 border-t border-border space-y-2">
                  {[
                    { en: "Established", am: "የተቋቋመ", v: "1993" },
                    { en: "Proclamation", am: "አዋጅ", v: "No. 1263/2021" },
                    { en: "Headquarters", am: "ዋና መ/ቤት", v: "Addis Ababa" },
                  ].map(({ en, am: amL, v }) => (
                    <div key={en} className="flex justify-between text-xs">
                      <span className={`text-muted-foreground ${am ? "font-ethiopic" : ""}`}>{am ? amL : en}</span>
                      <span className="font-semibold" style={{ color: "#0F2A4A" }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Message body */}
          <motion.div {...fade(0.15)} className="lg:col-span-2 space-y-6">
            {/* Pull quote */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: "rgba(13,148,136,0.08)", border: "1px solid rgba(13,148,136,0.2)" }}>
              <Quote className="h-8 w-8 mb-3" style={{ color: "#0D9488" }} />
              <p className={`text-lg font-semibold leading-relaxed italic ${am ? "font-ethiopic" : ""}`} style={{ color: "#0F2A4A" }}>
                {am
                  ? "\"ቴክኖሎጂ ለኢትዮጵያ ብልጽግና ቁልፍ ሚና ይጫወታል — ደህንነቱ ሲጠበቅ ግን ብቻ።\""
                  : "\"Technology plays a central role in Ethiopia's prosperity — but only when it is safe, regulated, and deployed responsibly.\""}
              </p>
              <p className={`text-sm font-semibold mt-3 ${am ? "font-ethiopic" : ""}`} style={{ color: "#0D9488" }}>
                — {am ? "ዶ/ር በለጠ ሞላ፣ ዋና ዳይሬክተር" : "Dr. Belete Molla, Director General"}
              </p>
            </div>

            {/* Full message paragraphs */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-border space-y-5">
              {am ? (
                <>
                  <p className="font-ethiopic text-sm leading-loose" style={{ color: "#1E293B" }}>
                    ውድ ባለድርሻ አካላት እና ጎብኚዎቻችን፣
                  </p>
                  <p className="font-ethiopic text-sm leading-loose" style={{ color: "#1E293B" }}>
                    የኢትዮጵያ ቴክኖሎጂ ባለስልጣን (ኢቴአ) ሕዝብን፣ አካባቢን እና ንብረትን ከቴክኖሎጂ አጠቃቀም ጎጂ ውጤቶች ደህና ለማድረግ ያለመ ብሔራዊ ቴክኒካዊ ቁጥጥር አካል ነው። ባለስልጣናችን ቀደም ሲል 'የኢትዮጵያ ጨረራ ጥበቃ ባለስልጣን' (ERPA) ተብሎ ከ1993 ዓ.ም ጀምሮ ሲሠራ ቆይቶ፣ የሥልጣን ወሰኑ ሰፍቶ በ2021 ዓ.ም ወደ ኢቴአ ተሸጋግሯል።
                  </p>
                  <p className="font-ethiopic text-sm leading-loose" style={{ color: "#1E293B" }}>
                    የቴክኖሎጂ ዓለም ያለ ሰተት እየተሻሻለ ሲሄድ ቁጥጥራዊ ማዕቀፎቻችን ከዚሁ እድገት ጋር ተሻሽሎ መቀጠሉ ወሳኝ ነው። ዛሬ የምናቀርበው ሰፊ ዘርፍ አቀፍ ቁጥጥር — ከጨረራ ቴክኖሎጂ ጀምሮ አርቴፊሻል ኢንተሊጀንስ፣ ናኖቴክኖሎጂ፣ ኬሚካሎች እና ኢንዱስትሪያዊ ቴክኖሎጂዎች — ለዚሁ ዓላማ ያለመ ነው።
                  </p>
                  <p className="font-ethiopic text-sm leading-loose" style={{ color: "#1E293B" }}>
                    ቡድናችን የቴክኖሎጂ ደህንነትን ማስጠበቅ ቢሮአዊ ሥራ ብቻ ሳይሆን፣ ለሀገራቸው ሰዎች ታሪካዊ ሃላፊነት መወጣት እንደሆነ ያምናሉ።
                  </p>
                  <p className="font-ethiopic text-sm leading-loose font-semibold" style={{ color: "#0F2A4A" }}>
                    ዶ/ር በለጠ ሞላ<br />
                    ዋና ዳይሬክተር — ኢቴአ
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm leading-relaxed" style={{ color: "#1E293B" }}>
                    Dear Valued Stakeholders and Visitors,
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: "#1E293B" }}>
                    The Ethiopian Technology Authority (ETA) is the national regulatory body mandated to ensure the safety of people, the environment and property from harmful effects of technology use. Our institution traces its roots to the Ethiopian Radiation Protection Authority (ERPA), founded in 1993, and was significantly expanded under Proclamation No. 1263/2021 to encompass all hazardous and emerging technologies.
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: "#1E293B" }}>
                    As the technology landscape evolves at unprecedented speed — from radiation and nuclear safety to artificial intelligence, nanotechnology, chemical regulation and industrial oversight — it is our responsibility to ensure our regulatory frameworks keep pace. ETA's work is not simply bureaucratic compliance; it is a direct contribution to the safety and well-being of every Ethiopian citizen and to the sustainable development of our nation.
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: "#1E293B" }}>
                    We remain committed to building a world-class regulatory institution that promotes innovation while guaranteeing safety, fosters international cooperation, and serves the public interest with integrity and excellence.
                  </p>
                  <p className="text-sm leading-relaxed font-semibold" style={{ color: "#0F2A4A" }}>
                    Dr. Belete Molla<br />
                    Director General — Ethiopian Technology Authority
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
