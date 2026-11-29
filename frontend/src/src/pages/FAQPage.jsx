import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { HelpCircle, ChevronDown, Search, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const fade = (d = 0) => ({ initial:{opacity:0,y:16}, animate:{opacity:1,y:0}, transition:{duration:0.4,delay:d} });

const FAQS = [
  {
    id:1, catEn:"General", catAm:"አጠቃላይ",
    qEn:"What is the Ethiopian Technology Authority (ETA)?",
    qAm:"የኢትዮጵያ ቴክኖሎጂ ባለስልጣን (ኢቴአ) ምንድን ነው?",
    aEn:"The Ethiopian Technology Authority (ETA) is a government organization established by Proclamation No. 1263/2021. Its mandate is to ensure the safety of the people, the environment and property from harmful effects of technology use and application across all industries and development sectors in Ethiopia. It was formerly known as the Ethiopian Radiation Protection Authority (ERPA), founded in 1993.",
    aAm:"የኢትዮጵያ ቴክኖሎጂ ባለስልጣን (ኢቴአ) በአዋጅ ቁጥር 1263/2021 የተቋቋመ የመንግሥት ድርጅት ሲሆን ተልዕኮው ሕዝብን፣ አካባቢን እና ንብረትን ከቴክኖሎጂ ጎጂ ውጤቶች ደህና ማድረግ ነው። ቀደም ሲል ከ1993 ዓ.ም ጀምሮ 'የኢትዮጵያ ጨረራ ጥበቃ ባለስልጣን' (ERPA) ተብሎ ይታወቅ ነበር።",
  },
  {
    id:2, catEn:"General", catAm:"አጠቃላይ",
    qEn:"What technologies does ETA regulate?",
    qAm:"ኢቴአ የትኞቹን ቴክኖሎጂዎች ይቆጣጠራል?",
    aEn:"ETA regulates a broad range of technologies including: radiation and nuclear technologies, industrial technologies, chemical technologies, electronics and electrical equipment, materials science and nanotechnology, artificial intelligence systems, and other emerging technologies deployed in Ethiopia.",
    aAm:"ኢቴአ ሰፊ ክልል ያላቸው ቴክኖሎጂዎችን ይቆጣጠራል፦ ጨረራና ኒውክሌር ቴክኖሎጂዎች፣ የኢንዱስትሪ ቴክኖሎጂዎች፣ ኬሚካዊ ቴክኖሎጂዎች፣ ኤሌክትሮኒክስ እና ኤሌክትሪካዊ መሳሪያዎች፣ ናኖቴክኖሎጂ፣ ሰው ሰራሽ ማሰብ ሥርዓቶች እና ሌሎቹ አዳዲስ ቴክኖሎጂዎች።",
  },
  {
    id:3, catEn:"Licensing", catAm:"ፈቃድ",
    qEn:"How do I apply for a technology operating license from ETA?",
    qAm:"ከኢቴአ ቴክኖሎጂ ፈቃድ ለማግኘት እንዴት ማመልከት ይቻላል?",
    aEn:"To apply for a technology license: (1) Download the application form from eta.gov.et/resource or collect from the ETA reception; (2) Complete all sections and attach required technical documents, safety plans, and credentials; (3) Pay the applicable regulatory fee; (4) Submit in person or by email to the relevant department; (5) Await inspection and technical review; (6) Receive your license upon approval. Contact info@eta.gov.et for specific requirements per technology type.",
    aAm:"ቴክኖሎጂ ፈቃድ ለማግኘት፦ (1) ቅጹን ከ eta.gov.et/resource ወርዱ ወይም ከቀበሌ ስብሰባ ቦታ ያሲዙ፤ (2) ሁሉም ክፍሎች ሙሉ አድርገው አስፈላጊ ሰነዶች አያይዙ፤ (3) ክፍያ ፈጽሙ፤ (4) ያስገቡ፤ (5) ኢንስፔክሽን ይጠብቁ፤ (6) ፈቃድ ይቀበሉ። ለተወሰኑ ዓይነቶች info@eta.gov.et ያናግሩ።",
  },
  {
    id:4, catEn:"Licensing", catAm:"ፈቃድ",
    qEn:"What documents are required for a radiation source license?",
    qAm:"ለጨረራ ምንጭ ፈቃድ የሚያስፈልጉ ሰነዶች ምንድናቸው?",
    aEn:"Required documents for a radiation source license include: completed application form, technical specifications of the radiation device, proof of qualified radiation protection officer appointment, facility layout and shielding design, emergency response plan, proof of waste disposal arrangements, and applicable fee receipt. Additional documents may be required depending on the specific source type.",
    aAm:"ለጨረራ ምንጭ ፈቃድ አስፈላጊ ሰነዶች፦ ሙሉ ማመልከቻ ቅጽ፣ የጨረራ መሳሪያ ቴክኒካዊ ዝርዝር፣ ብቁ ጨረራ ጥበቃ ኃላፊ ሹመት ማስረጃ፣ የተቋም ቀረጻ እና ጥበቃ ዲዛይን፣ የአደጋ ምላሽ ዕቅድ፣ የቆሻሻ አወጋገድ ዝግጅት ማስረጃ እና የክፍያ ደረሰኝ።",
  },
  {
    id:5, catEn:"Inspection", catAm:"ኢንስፔክሽን",
    qEn:"What happens during an ETA inspection?",
    qAm:"የኢቴአ ኢንስፔክሽን ሲካሄድ ምን ይሆናል?",
    aEn:"During an ETA inspection, authorized inspectors visit your facility to: verify compliance with applicable regulations and standards, check safety measures and documentation, test equipment where required, review licenses and certificates, interview staff on safety procedures, and prepare an inspection report. Findings are documented and any non-compliance issues must be corrected within a specified timeframe.",
    aAm:"የኢቴአ ኢንስፔክሽን ሲካሄድ ፈቃዱ ያላቸው ኢንስፔክተሮች ተቋምዎን ጎብኝተው፦ ደንቦችና ደረጃዎች ተሟሟቅ ያረጋግጣሉ፣ ደህንነት ርምጃዎችና ሰነዶች ያረጋግጣሉ፣ መሳሪያዎቹን ሞክራሉ፣ ፈቃዶችን ያስቃኛሉ፣ ሠራተኞችን ቃለ-ምልልስ ያደርጋሉ፣ ሪፖርት ያዘጋጃሉ።",
  },
  {
    id:6, catEn:"Inspection", catAm:"ኢንስፔክሽን",
    qEn:"What are the three basic principles of radiation protection?",
    qAm:"ሦስቱ የጨረራ ጥበቃ መሠረታዊ ሥርዓቶች ምንድናቸው?",
    aEn:"The three fundamental principles of radiation protection are: (1) TIME — minimize the time spent near a radiation source to reduce exposure; (2) DISTANCE — increase the distance from the source, as radiation intensity decreases with distance; (3) SHIELDING — use appropriate shielding materials (lead, concrete, water) between yourself and the radiation source. When properly applied, these three principles ensure full protection from radiation hazards.",
    aAm:"ሦስቱ መሠረታዊ የጨረራ ጥበቃ ሥርዓቶች፦ (1) ጊዜ — ከጨረራ ምንጭ አጠገብ የሚውሉትን ጊዜ አሳጥሩ፤ (2) ርቀት — ከምንጩ ርቁ፤ (3) መጋረጃ — ተገቢ ቁሶች (ሊድ፣ ኮንክሪት፣ ውሃ) ጥቀሙ። በአግባቡ ከተጠቀሙ ከጨረራ ጠንቅ ደህና ሆነው ይቆያሉ።",
  },
  {
    id:7, catEn:"Compliance", catAm:"ተሟሟቅ",
    qEn:"What happens if I operate without an ETA license?",
    qAm:"ያለ ኢቴአ ፈቃድ ብሠራ ምን ይሆናል?",
    aEn:"Operating regulated technology without a valid ETA license is a violation of Proclamation No. 1263/2021. Consequences may include: immediate cessation order, financial penalties, confiscation of unlicensed equipment, criminal prosecution, and publication of non-compliance findings. ETA's market surveillance teams conduct regular checks and have authority to close non-compliant operations.",
    aAm:"ፈቃድ ሳይኖር ቴክኖሎጂ ማሠራት የአዋጅ ቁጥር 1263/2021 ጥሰት ነው። መዘዞቹ፦ ወዲያውኑ ሥራ ማቆሚያ ትዕዛዝ፣ ቅጣት፣ መሳሪያ መወረስ፣ ፍርድ ቤት ክስ፣ ያለ ሟሟቅ ዝርዝር ታትሞ ሊወጣ ይችላል።",
  },
  {
    id:8, catEn:"Compliance", catAm:"ተሟሟቅ",
    qEn:"How can I report a non-compliant technology product or facility?",
    qAm:"ያለ ሟሟቅ ምርት ወይም ተቋምን እንዴት ሪፖርት ማድረግ ይቻላል?",
    aEn:"To report non-compliant technology products or facilities, contact ETA through: Email: info@eta.gov.et, Phone: +251-587716770, or visit any ETA office in person. You may also submit a Complaint and Non-Compliance Report Form available at eta.gov.et/resource. Reports can be made anonymously.",
    aAm:"ያለ ሟሟቅ ምርቶችን ወይም ተቋማትን ሪፖርት ለማድረግ ኢቴአን ያናግሩ፦ ኢሜይል: info@eta.gov.et፣ ስልክ: +251-587716770፣ ወይም ማናቸውም ቅርንጫፍ ጽ/ቤት ይምጡ። ሪፖርቱ ሳይታወቅ ሊቀርብ ይችላል።",
  },
  {
    id:9, catEn:"Services", catAm:"አገልግሎቶች",
    qEn:"Does ETA provide training and awareness programs?",
    qAm:"ኢቴአ ሥልጠናና ግንዛቤ ፕሮግራሞችን ያቀርባል?",
    aEn:"Yes. ETA conducts regular training workshops, public awareness campaigns, and technical capacity-building programs on radiation safety, technology regulation, industrial standards, and compliance. Training is provided for healthcare workers, industrial operators, importers, and government officials. Check the Events page for upcoming training dates.",
    aAm:"አዎ። ኢቴአ ስለ ጨረራ ደህንነት፣ ቴክኖሎጂ ቁጥጥር፣ ኢንዱስትሪ ደረጃዎች እና ተሟሟቅ ዓመታዊ ሥልጠናዎች፣ ሕዝባዊ ግንዛቤ ፕሮግራሞች ያካሂዳል። ለመጪ ሥልጠናዎች የዝግጅቶቹን ገጽ ይፈትሹ።",
  },
  {
    id:10, catEn:"Services", catAm:"አገልግሎቶች",
    qEn:"Where are ETA's regional offices located?",
    qAm:"የኢቴአ ክልላዊ ቅርንጫፍ ጽ/ቤቶች የት ይገኛሉ?",
    aEn:"ETA has regional offices in 8 cities across Ethiopia: Addis Ababa (Headquarters), Adama (Oromia Region), Bahir Dar (Amhara Region), Hawassa (Sidama Region), Dire Dawa, Mekelle (Tigray Region), Jimma (South-West Ethiopia), and Jigjiga (Somali Region). Visit the Regional Branches page for contact details.",
    aAm:"ኢቴአ ኢትዮጵያ ውስጥ 8 ከተሞች ቅርንጫፍ ጽ/ቤቶች አሉት፦ አዲስ አበባ (ዋና መ/ቤት)፣ አዳማ (ኦሮሚያ)፣ ባህር ዳር (አማራ)፣ ሀዋሳ (ሲዳማ)፣ ድሬዳዋ፣ መቀሌ (ትግራይ)፣ ጅማ (ደ.ምዕ ኢትዮጵያ)፣ ጅግጅጋ (ሶማሌ)። ለዝርዝር የክልሎቹ ቅርንጫፎች ገጽ ይፈትሹ።",
  },
];

const CATEGORIES_EN = ["All", "General", "Licensing", "Inspection", "Compliance", "Services"];
const CATEGORIES_AM = ["ሁሉም", "አጠቃላይ", "ፈቃድ", "ኢንስፔክሽን", "ተሟሟቅ", "አገልግሎቶች"];

function FAQItem({ faq, am, index }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div {...fade(index * 0.04)}
      className="bg-white rounded-xl border border-border overflow-hidden hover:shadow-sm transition-shadow">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-start gap-4 p-5 text-left"
        aria-expanded={open}
      >
        <div className="rounded-lg p-2 shrink-0 mt-0.5"
          style={{ backgroundColor: open ? "rgba(15,42,74,0.1)" : "rgba(13,148,136,0.08)" }}>
          <HelpCircle className="h-4 w-4" style={{ color: open ? "#0F2A4A" : "#0D9488" }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`font-semibold text-sm leading-snug ${am ? "font-ethiopic" : ""}`}
            style={{ color: "#0F2A4A" }}>
            {am ? faq.qAm : faq.qEn}
          </p>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0 mt-0.5">
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pl-16">
              <p className={`text-sm text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                {am ? faq.aAm : faq.aEn}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");

  const filtered = FAQS.filter(f => {
    const q = search.toLowerCase();
    const matchSearch = !search
      || f.qEn.toLowerCase().includes(q) || f.qAm.includes(search)
      || f.aEn.toLowerCase().includes(q);
    const matchCat = cat === "All" || f.catEn === cat;
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-4 md:px-6 py-14 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20"
          style={{ background: "radial-gradient(ellipse at 20% 60%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 15%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <span className="text-white">{am ? "ተደጋጋሚ ጥያቄዎች" : "FAQ"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.3)" }}>
              <HelpCircle className="h-3.5 w-3.5" />
              {am ? "ተደጋጋሚ ጥያቄዎች" : "Frequently Asked Questions"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ተደጋጋሚ ጥያቄዎች" : "FAQ"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ስለ ኢቴአ አገልግሎቶች፣ ፈቃዶች፣ ኢንስፔክሽን እና ደንቦች ተደጋጋሚ ጥያቄዎችና መልሶቻቸው።"
                : "Common questions about ETA services, licensing, inspection, regulations and compliance."}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Search + filter */}
      <div className="sticky top-14 z-20 border-b shadow-sm bg-white">
        <div className="mx-auto max-w-screen-lg px-4 md:px-6 py-3 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={am ? "ጥያቄዎችን ፈልግ..." : "Search questions..."}
              className={`w-full pl-9 pr-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488] ${am ? "font-ethiopic" : ""}`} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES_EN.map((c, i) => (
              <button key={c} onClick={() => setCat(c)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${am ? "font-ethiopic" : ""}`}
                style={cat === c ? { backgroundColor: "#0F2A4A", color: "#fff" } : { backgroundColor: "#f1f5f9", color: "#1E293B" }}>
                {am ? CATEGORIES_AM[i] : c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ list */}
      <div className="mx-auto max-w-screen-lg px-4 md:px-6 py-10">
        <div className="space-y-3">
          {filtered.map((faq, i) => (
            <FAQItem key={faq.id} faq={faq} am={am} index={i} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <HelpCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className={am ? "font-ethiopic" : ""}>{am ? "ምንም አልተገኘም" : "No results found"}</p>
          </div>
        )}

        {/* Still have questions CTA */}
        <motion.div {...fade(0.3)} className="mt-10 rounded-2xl overflow-hidden border border-border">
          <div className="px-6 py-4" style={{ backgroundColor: "#0F2A4A" }}>
            <h3 className={`font-bold text-white ${am ? "font-ethiopic" : ""}`}>
              {am ? "ጥያቄዎ ምላሽ አላገኘም?" : "Didn't find your answer?"}
            </h3>
          </div>
          <div className="bg-white px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <p className={`text-sm text-muted-foreground flex-1 ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ቡድናችን ለጥያቄዎ ምላሽ ለመስጠት ዝግጁ ነው። በቀጥታ ያናግሩን።"
                : "Our team is ready to answer your question directly. Get in touch with us."}
            </p>
            <Link to="/contact"
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-white whitespace-nowrap transition-all hover:scale-[1.03] ${am ? "font-ethiopic" : ""}`}
              style={{ backgroundColor: "#0D9488" }}>
              <MessageSquare className="h-4 w-4" />
              {am ? "ያናግሩን" : "Contact Us"}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
