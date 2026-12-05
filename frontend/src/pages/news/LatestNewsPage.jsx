import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Newspaper, Calendar, ArrowRight, Tag, Loader2 } from "lucide-react";
import { contentApi } from "@/lib/api";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: d } });

const NEWS = [
  {
    id: 1,
    date: "2026-11-15",
    categoryEn: "Regulatory Update", categoryAm: "የቁጥጥር ዝማኔ",
    titleEn: "ETA Issues New Radiation Safety Guidelines for Healthcare Facilities",
    titleAm: "ኢቴአ ለጤና ተቋማት አዲስ የጨረራ ደህንነት መመሪያዎችን አወጣ",
    summaryEn: "The Ethiopian Technology Authority has issued updated radiation safety guidelines applicable to all hospitals, clinics and diagnostic imaging centres operating in Ethiopia.",
    summaryAm: "የኢትዮጵያ ቴክኖሎጂ ባለስልጣን በኢትዮጵያ ለሚሠሩ ሁሉም ሆስፒታሎች፣ ክሊኒኮችና ምርመራ ማዕከሎች የሚሠሩ አዳዲስ የጨረራ ደህንነት መመሪያዎችን አወጣ።",
    color: "#0D9488",
  },
  {
    id: 2,
    date: "2026-11-08",
    categoryEn: "Market Surveillance", categoryAm: "የገበያ ቅኝት",
    titleEn: "ETA Removes Non-Compliant Electrical Products from Addis Ababa Market",
    titleAm: "ኢቴአ ደንቡን ያላከበሩ ኤሌክትሪካዊ ምርቶችን ከአዲስ አበባ ገበያ አስወጣ",
    summaryEn: "Following market surveillance operations, ETA has ordered the immediate withdrawal of 14 brands of electrical extension cords and adaptors that failed to meet national safety standards.",
    summaryAm: "የገበያ ቅኝት ሥራዎችን ተከትሎ ኢቴአ ብሔራዊ ደህንነት ደረጃዎችን ያሟሉ ሁሉም 14 የኤሌክትሪካል ሽቦዎች እና አዳፕተሮች ብራንዶችን ከገበያ እንዲወጡ አዟል።",
    color: "#D97706",
  },
  {
    id: 3,
    date: "2026-10-29",
    categoryEn: "International Cooperation", categoryAm: "ዓለም አቀፍ ትብብር",
    titleEn: "ETA Participates in IAEA General Conference — Vienna",
    titleAm: "ኢቴአ በ IAEA ጠቅላላ ጉባኤ ተሳትፏል — ቪየና",
    summaryEn: "ETA representatives attended the 70th IAEA General Conference in Vienna, reinforcing Ethiopia's commitment to peaceful nuclear technology and international safety standards.",
    summaryAm: "የኢቴአ ተወካዮች በቪየና 70ኛ IAEA ጠቅላላ ጉባኤ ላይ ተሳትፈዋል፣ ኢትዮጵያ ሰላማዊ ኒውክሌር ቴክኖሎጂ ለዓለም አቀፍ ደህንነት ደረጃዎች ያላትን ቁርጠኝነት አጠናከረ።",
    color: "#0F2A4A",
  },
  {
    id: 4,
    date: "2026-10-20",
    categoryEn: "Proclamation & Legal", categoryAm: "አዋጅ እና ህጋዊ",
    titleEn: "ETA Launches Consultation on Revised Technology Safety Proclamation",
    titleAm: "ኢቴአ ለተሻሻለው የቴክኖሎጂ ደህንነት አዋጅ ምክክር ጀመረ",
    summaryEn: "ETA has opened a 60-day public consultation on proposed amendments to Proclamation No. 1263/2021 to include AI governance and advanced materials regulation frameworks.",
    summaryAm: "ኢቴአ AI አስተዳደርና ላቁ ቁሳቁሶች ቁጥጥር ማዕቀፎችን ለማካተት በአዋጅ ቁጥር 1263/2021 ላይ ማሻሻያ ሐሳቦች 60 ቀን ሕዝባዊ ምክክር ከፈተ።",
    color: "#0D9488",
  },
  {
    id: 5,
    date: "2026-10-10",
    categoryEn: "Staff Training", categoryAm: "ሠራተኞች ሥልጠና",
    titleEn: "ETA Completes Advanced Radiation Safety Training for 42 Inspectors",
    titleAm: "ኢቴአ ለ42 ኢንስፔክተሮች የላቀ የጨረራ ደህንነት ሥልጠና አጠናቀቀ",
    summaryEn: "In partnership with the IAEA and regional experts, ETA completed a two-week advanced training programme for radiation safety inspectors across all regional offices.",
    summaryAm: "ከ IAEA እና ክልላዊ ባለሙያዎች ጋር በሽርክና ኢቴአ ለሁሉም ክልል ጽ/ቤቶች የጨረራ ደህንነት ኢንስፔክተሮች ሁለት ሳምንት የሚፈጅ ሥልጠና አጠናቀቀ።",
    color: "#D97706",
  },
  {
    id: 6,
    date: "2026-09-25",
    categoryEn: "Technology Regulation", categoryAm: "የቴክኖሎጂ ቁጥጥር",
    titleEn: "ETA Establishes First AI Regulatory Framework for Ethiopian Industries",
    titleAm: "ኢቴአ ለኢትዮጵያ ኢንዱስትሪዎች የመጀመሪያ AI ቁጥጥር ማዕቀፍ አቋቋመ",
    summaryEn: "ETA has published the first draft of Ethiopia's AI governance framework, covering algorithmic accountability, data protection and safety requirements for AI-deployed systems.",
    summaryAm: "ኢቴአ የኢትዮጵያ AI አስተዳደር ማዕቀፍ የመጀመሪያ ረቂቅ አሳተመ — የአልጎሪዝም ተጠያቂነት፣ ዳታ ጥበቃና AI ሥርዓቶች ደህንነት ሁኔታዎችን ያካትታል።",
    color: "#0F2A4A",
  },
];

function NewsCard({ article, index, am }) {
  const dateStr = new Date(article.date).toLocaleDateString(am ? "am-ET" : "en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
  return (
    <motion.article
      {...fade(index * 0.07)}
      className="bg-white rounded-xl border border-border hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden flex flex-col"
      style={{ borderTopWidth: 3, borderTopColor: article.color }}
    >
      <div className="p-5 flex-1">
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white ${am ? "font-ethiopic" : ""}`}
            style={{ backgroundColor: article.color }}
          >
            <Tag className="h-2.5 w-2.5" />
            {am ? article.categoryAm : article.categoryEn}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />{dateStr}
          </span>
        </div>
        <h3
          className={`font-bold text-sm leading-snug mb-2 line-clamp-2 ${am ? "font-ethiopic" : ""}`}
          style={{ color: "#0F2A4A" }}
        >
          {am ? article.titleAm : article.titleEn}
        </h3>
        <p className={`text-xs text-muted-foreground leading-relaxed line-clamp-3 ${am ? "font-ethiopic" : ""}`}>
          {am ? article.summaryAm : article.summaryEn}
        </p>
      </div>
      <div className="px-5 pb-4">
        <button
          className={`flex items-center gap-1 text-xs font-semibold transition-colors hover:underline ${am ? "font-ethiopic" : ""}`}
          style={{ color: article.color }}
        >
          {am ? "ሙሉ ዜናውን ያንብቡ" : "Read full article"} <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </motion.article>
  );
}

export default function LatestNewsPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const [apiNews, setApiNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contentApi.news.list({ limit: 20 })
      .then((r) => setApiNews(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Merge API items (shown first) with static fallback
  const allNews = [
    ...apiNews.map((n) => ({
      id: `api-${n.id}`, date: n.publishedAt || n.createdAt,
      categoryEn: n.category, categoryAm: n.category,
      titleEn: n.titleEn, titleAm: n.titleAm || n.titleEn,
      summaryEn: n.excerptEn || n.bodyEn?.slice(0, 200) || "",
      summaryAm: n.excerptAm || n.bodyAm?.slice(0, 200) || "",
      color: "#0D9488",
    })),
    ...NEWS,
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
            <span className="text-white">{am ? "አዳዲስ ዜናዎች" : "Latest News"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.3)" }}>
              <Newspaper className="h-3.5 w-3.5" />
              {am ? "አዳዲስ ዜናዎች" : "Latest News"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "አዳዲስ ዜናዎች / Latest News" : "Latest News"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ኢቴአ ያወጣቸው ቅርብ ጊዜ ዜናዎች፣ ደንቦች፣ ማስጠንቀቂያዎችና ጋዜጣዊ መግለጫዎች።"
                : "Recent news, regulatory updates, alerts and press releases from the Ethiopian Technology Authority."}
            </p>
          </motion.div>
        </div>
      </div>

      {/* News grid */}
      <div className="mx-auto max-w-screen-lg px-6 py-10">
        {loading && apiNews.length === 0 && (
          <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin text-[#0D9488]" /></div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allNews.map((article, i) => (
            <NewsCard key={article.id} article={article} index={i} am={am} />
          ))}
        </div>

        {/* Load more placeholder */}
        <div className="mt-10 text-center">
          <button
            className={`px-8 py-2.5 rounded-lg text-sm font-semibold border-2 transition-all hover:text-white ${am ? "font-ethiopic" : ""}`}
            style={{ borderColor: "#0F2A4A", color: "#0F2A4A" }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = "#0F2A4A"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = "#0F2A4A"; }}
          >
            {am ? "ሌሎቹን ዜናዎች ያሳዩ" : "Load More News"}
          </button>
        </div>
      </div>
    </div>
  );
}
