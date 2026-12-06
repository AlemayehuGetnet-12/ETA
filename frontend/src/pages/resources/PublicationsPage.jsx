import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { BookOpen, Download, FileText, Search, Filter, Loader2 } from "lucide-react";
import { contentApi } from "@/lib/api";

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: d },
});

// ── PDF publications — referenced from eta.gov.et/resource ───
const PUBLICATIONS = [
  {
    id: 1,
    categoryEn: "Annual Reports",       categoryAm: "አመታዊ ሪፖርቶች",
    titleEn: "ETA Annual Report 2025–2026",
    titleAm: "ኢቴአ አመታዊ ሪፖርት 2025–2026",
    descEn: "Comprehensive annual performance report covering ETA's regulatory activities, inspection outcomes, licensing statistics and institutional achievements.",
    descAm: "የኢቴአ ቁጥጥር ሥራዎች፣ የኢንስፔክሽን ውጤቶች፣ የፈቃድ ስታቲስቲክስ እና ተቋማዊ ስኬቶችን የሚሸፍን አሟሟ አመታዊ ሪፖርት።",
    size: "4.2 MB", year: 2026, color: "#0F2A4A",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 2,
    categoryEn: "Annual Reports",       categoryAm: "አመታዊ ሪፖርቶች",
    titleEn: "ETA Annual Report 2024–2025",
    titleAm: "ኢቴአ አመታዊ ሪፖርት 2024–2025",
    descEn: "Previous year performance report detailing radiation safety inspections, industrial technology regulation and cross-cutting directorate outputs.",
    descAm: "የጨረራ ደህንነት ኢንስፔክሽኖችን፣ የኢንዱስትሪ ቴክ. ቁጥጥር እና አቋራጭ ዳይሬክቶሬት ውጤቶችን የሚዘርዝር ያለፈው ዓመት ሪፖርት።",
    size: "3.8 MB", year: 2025, color: "#0F2A4A",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 3,
    categoryEn: "Radiation & Nuclear",  categoryAm: "ጨረራ እና ኒውክሌር",
    titleEn: "Radiation Safety Guidelines for Healthcare Facilities",
    titleAm: "ለጤና ተቋማት የጨረራ ደህንነት መመሪያዎች",
    descEn: "Updated radiation protection guidelines for hospitals, clinics and diagnostic imaging centres operating in Ethiopia. Includes time, distance and shielding requirements.",
    descAm: "ለኢትዮጵያ ሆስፒታሎች፣ ክሊኒኮችና ምርመራ ማዕከሎች የጨረራ ጥበቃ ዘመናዊ መመሪያዎች። ጊዜ፣ ርቀትና መጋረጃ ሁኔታዎችን ያካትታል።",
    size: "1.8 MB", year: 2026, color: "#0D9488",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 4,
    categoryEn: "Radiation & Nuclear",  categoryAm: "ጨረራ እና ኒውክሌር",
    titleEn: "Nuclear Material Inventory and Tracking Procedures",
    titleAm: "የኒውክሌር ቁስ ዝርዝርና ክትትል ሥርዓቶች",
    descEn: "Procedures for tracking, recording and reporting nuclear and radioactive material inventories in compliance with IAEA safeguards requirements.",
    descAm: "ከ IAEA ደንቦች ጋር ለማጣጣም የኒውክሌርና ራዲዮአክቲቭ ቁሶች ዝርዝርን ለመከታተል፣ ለመመዝገብ እና ለማሳወቅ ሥርዓቶች።",
    size: "2.3 MB", year: 2025, color: "#0D9488",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 5,
    categoryEn: "Industrial Technology", categoryAm: "ኢንዱስትሪ ቴክኖሎጂ",
    titleEn: "Industrial Technology Licensing Application Guide",
    titleAm: "የኢንዱስትሪ ቴክኖሎጂ ፈቃድ ማመልከቻ መምሪያ",
    descEn: "Step-by-step guide for applying for industrial technology operating licenses, including required documents, fees and timelines.",
    descAm: "አስፈላጊ ሰነዶችን፣ ክፍያዎችን እና የጊዜ ሰሌዳን ጨምሮ ለኢንዱስትሪ ቴክኖሎጂ ፈቃድ ለማመልከት ደረጃ-በ-ደረጃ መምሪያ።",
    size: "1.2 MB", year: 2026, color: "#D97706",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 6,
    categoryEn: "Industrial Technology", categoryAm: "ኢንዱስትሪ ቴክኖሎጂ",
    titleEn: "Electronics and Electrical Equipment Safety Standards",
    titleAm: "የኤሌክትሮኒክስና ኤሌክትሪካል መሳሪያዎች ደህንነት ደረጃዎች",
    descEn: "National safety standards for electronics and electrical equipment to be marketed in Ethiopia, including testing requirements and certification procedures.",
    descAm: "በኢትዮጵያ ለሚሸጡ ኤሌክትሮኒክስና ኤሌክትሪካል መሳሪያዎች ብሔራዊ ደህንነት ደረጃዎች — ሙከራ እና ምስክርነት ሥርዓቶችን ያካትታል።",
    size: "2.7 MB", year: 2025, color: "#D97706",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 7,
    categoryEn: "Market Surveillance",  categoryAm: "የገበያ ቅኝት",
    titleEn: "Market Surveillance Report — Q3 2026",
    titleAm: "የገበያ ቅኝት ሪፖርት — 3ኛ ሩብ ዓመት 2026",
    descEn: "Quarterly findings from market surveillance operations across electronics, electrical equipment, chemical products and emerging technology sectors.",
    descAm: "ኤሌክትሮኒክስ፣ ኤሌክትሪካልና ኬሚካሎች ዘርፎችን ከሚሸፍን የገበያ ቅኝት ሥራዎች ሩብ ዓመታዊ ግኝቶች።",
    size: "2.5 MB", year: 2026, color: "#0F2A4A",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 8,
    categoryEn: "Emerging Technology",  categoryAm: "አዳዲስ ቴክኖሎጂዎች",
    titleEn: "AI Governance Framework — Draft for Public Consultation",
    titleAm: "AI አስተዳደር ማዕቀፍ — ለሕዝብ ምክክር ረቂቅ",
    descEn: "Draft regulatory framework governing artificial intelligence systems deployed in Ethiopian industries, covering algorithmic accountability, data protection and safety.",
    descAm: "ሰው ሰራሽ ማሰብ ሥርዓቶችን የሚቆጣጠር ረቂቅ ማዕቀፍ — የአልጎሪዝም ተጠያቂነት፣ ዳታ ጥበቃና ደህንነት ሁኔታዎችን ያካትታል።",
    size: "0.9 MB", year: 2026, color: "#0D9488",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 9,
    categoryEn: "Chemical Technology",  categoryAm: "ኬሚካሎች",
    titleEn: "Hazardous Chemical Substances Regulation — Guidance Note",
    titleAm: "አደገኛ ኬሚካሎች ቁጥጥር — መምሪያ ማስታወሻ",
    descEn: "Guidance note on the import, storage, handling and disposal of regulated hazardous chemical substances under ETA's chemical technology regulatory framework.",
    descAm: "በኢቴአ ሥር ያሉ አደገኛ ኬሚካሎችን ወደ ሀገር ማስገባት፣ ማቆያ፣ ማጠቃቀምና ማስወጣት ላይ የማስቃኛ ማስታወሻ።",
    size: "1.5 MB", year: 2025, color: "#D97706",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 10,
    categoryEn: "Proclamation & Legal", categoryAm: "አዋጅ እና ህጋዊ",
    titleEn: "Proclamation No. 1263/2021 — ETA Establishment Proclamation",
    titleAm: "አዋጅ ቁጥር 1263/2021 — ኢቴአ ማቋቋሚያ አዋጅ",
    descEn: "The founding proclamation establishing the Ethiopian Technology Authority, defining its mandate, powers and organisational structure.",
    descAm: "የኢትዮጵያ ቴክኖሎጂ ባለስልጣንን ያቋቋመ፣ ሥልጣኑን፣ ሀይሉን እና ድርጅታዊ መዋቅሩን የሚያስቀምጥ ማቋቋሚያ አዋጅ።",
    size: "0.7 MB", year: 2021, color: "#0F2A4A",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 11,
    categoryEn: "Standards",            categoryAm: "ደረጃዎች",
    titleEn: "National Technology Safety Standards Catalogue 2026",
    titleAm: "2026 ሀገራዊ የቴክኖሎጂ ደህንነት ደረጃዎች ዝርዝር",
    descEn: "Complete catalogue of all national technology safety standards issued by ETA, indexed by sector, year and standard reference number.",
    descAm: "ኢቴአ ያወጣቸው ሁሉም ሀገራዊ የቴክኖሎጂ ደህንነት ደረጃዎች ሙሉ ዝርዝር — በዘርፍ፣ ዓመት እና ደረጃ ቁጥር ተደርድረዋል።",
    size: "3.1 MB", year: 2026, color: "#0D9488",
    href: "https://eta.gov.et/resource",
  },
  {
    id: 12,
    categoryEn: "Training Materials",   categoryAm: "የሥልጠና ሀብቶች",
    titleEn: "Radiation Safety Inspector Training Manual",
    titleAm: "የጨረራ ደህንነት ኢንስፔክተር ሥልጠና ማኑዋል",
    descEn: "Comprehensive training manual for ETA radiation safety inspectors, covering inspection methodologies, measurement techniques and reporting standards.",
    descAm: "ኢቴአ የጨረራ ደህንነት ኢንስፔክተሮች አሟሟ ሥልጠና ማኑዋል — የኢንስፔክሽን ዘዴዎች፣ ልኬት ቴክኒኮችና ሪፖርት ደረጃዎችን ያካትታል።",
    size: "5.4 MB", year: 2025, color: "#0F2A4A",
    href: "https://eta.gov.et/resource",
  },
];

const CATEGORIES_EN = ["All", "Annual Reports", "Radiation & Nuclear", "Industrial Technology",
  "Market Surveillance", "Emerging Technology", "Chemical Technology",
  "Proclamation & Legal", "Standards", "Training Materials"];

const CATEGORIES_AM = ["ሁሉም", "አመታዊ ሪፖርቶች", "ጨረራ እና ኒውክሌር", "ኢንዱስትሪ ቴክኖሎጂ",
  "የገበያ ቅኝት", "አዳዲስ ቴክኖሎጂዎች", "ኬሚካሎች",
  "አዋጅ እና ህጋዊ", "ደረጃዎች", "የሥልጠና ሀብቶች"];

export default function PublicationsPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [apiPubs, setApiPubs] = useState([]);

  useEffect(() => {
    contentApi.publications.list()
      .then((r) => setApiPubs(r.data))
      .catch(() => {});
  }, []);

  // Merge API publications with static ones, API first
  const allPubs = [
    ...apiPubs.map((p) => ({
      id: `api-${p.id}`,
      categoryEn: p.category || "Regulation", categoryAm: p.category || "ደንብ",
      titleEn: p.titleEn, titleAm: p.titleAm || p.titleEn,
      descEn: p.description || "", descAm: "",
      size: "", year: new Date(p.publishedAt || p.createdAt).getFullYear(),
      color: "#0D9488", href: p.fileUrl,
    })),
    ...PUBLICATIONS,
  ];

  const filtered = allPubs.filter(p => {
    const matchSearch = !search
      || p.titleEn.toLowerCase().includes(search.toLowerCase())
      || (p.titleAm || "").includes(search)
      || p.categoryEn.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || p.categoryEn === category;
    return matchSearch && matchCat;
  });

  const categories = am ? CATEGORIES_AM : CATEGORIES_EN;

  const handleCategory = (c, i) => {
    setCategory(CATEGORIES_EN[i]);
  };

  return (
    <div className="min-h-full bg-[#F8FAFC]">

      {/* ── Hero ── */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20"
          style={{ background: "radial-gradient(ellipse at 20% 60%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 15%,#D97706,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />

        <div className="relative mx-auto max-w-screen-lg">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span style={{ color: "#0D9488" }}>{am ? "ሀብቶች" : "Resources"}</span>
            <span>/</span>
            <span className="text-white">{am ? "ህትመቶች" : "Publications"}</span>
          </nav>

          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.3)" }}>
              <BookOpen className="h-3.5 w-3.5" />
              {am ? "ህትመቶች" : "Publications"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ህትመቶች" : "Publications"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ሁሉም ፒዲኤፎች፣ ሪፖርቶች፣ ደንቦች፣ ደረጃዎች እና ሥልጠና ሀብቶች ለማውረድ ይጠቀሙ።"
                : "All official PDFs, reports, regulations, standards and training materials available for download."}
            </p>
            {/* Stats */}
            <div className="flex gap-5 mt-6">
              <div className="text-center">
                <p className="text-2xl font-black" style={{ color: "#D97706" }}>{PUBLICATIONS.length}</p>
                <p className="text-xs text-white/50">{am ? "ሰነዶች" : "Documents"}</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-black" style={{ color: "#D97706" }}>{CATEGORIES_EN.length - 1}</p>
                <p className="text-xs text-white/50">{am ? "ምድቦች" : "Categories"}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Search + Filter bar ── */}
      <div className="sticky top-14 z-20 border-b shadow-sm bg-white">
        <div className="mx-auto max-w-screen-lg px-6 py-3">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={am ? "ሰነዶችን ፈልግ..." : "Search publications..."}
                className={`w-full pl-9 pr-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488] ${am ? "font-ethiopic" : ""}`}
              />
            </div>
            {/* Category filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              {categories.map((cat, i) => (
                <button
                  key={i}
                  onClick={() => handleCategory(cat, i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${am ? "font-ethiopic" : ""}`}
                  style={CATEGORIES_EN[i] === category
                    ? { backgroundColor: "#0F2A4A", color: "#fff" }
                    : { backgroundColor: "#f1f5f9", color: "#1E293B" }
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── PDF Grid ── */}
      <div className="mx-auto max-w-screen-lg px-6 py-10">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className={am ? "font-ethiopic" : ""}>{am ? "ምንም ሰነዶች አልተገኙም" : "No publications found"}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((pub, i) => (
              <motion.div key={pub.id} {...fade(i * 0.05)}
                className="bg-white rounded-xl border border-border hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden flex flex-col"
                style={{ borderLeftWidth: 4, borderLeftColor: pub.color }}>
                <div className="p-5 flex-1">
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      {/* PDF icon */}
                      <div className="w-10 h-12 rounded-md flex flex-col items-center justify-center shrink-0 shadow-sm"
                        style={{ backgroundColor: `${pub.color}15`, border: `1px solid ${pub.color}30` }}>
                        <FileText className="h-5 w-5 mb-0.5" style={{ color: pub.color }} />
                        <span className="text-[8px] font-black" style={{ color: pub.color }}>PDF</span>
                      </div>
                      <div>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full text-white ${am ? "font-ethiopic" : ""}`}
                          style={{ backgroundColor: pub.color }}>
                          {am ? CATEGORIES_AM[CATEGORIES_EN.indexOf(pub.categoryEn)] : pub.categoryEn}
                        </span>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {pub.year} · {pub.size}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className={`font-bold text-sm leading-snug mb-2 ${am ? "font-ethiopic" : ""}`}
                    style={{ color: "#0F2A4A" }}>
                    {am ? pub.titleAm : pub.titleEn}
                  </h3>

                  {/* Secondary language title */}
                  <p className={`text-xs text-muted-foreground mb-2 ${am ? "" : "font-ethiopic"}`}>
                    {am ? pub.titleEn : pub.titleAm}
                  </p>

                  {/* Description */}
                  <p className={`text-xs text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                    {am ? pub.descAm : pub.descEn}
                  </p>
                </div>

                {/* Download button */}
                <div className="px-5 pb-4 pt-2 border-t border-border flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground font-mono">{pub.size}</span>
                  <a
                    href={pub.href}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white transition-all hover:scale-[1.03] active:scale-95 ${am ? "font-ethiopic" : ""}`}
                    style={{ backgroundColor: pub.color }}
                    onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
                    onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                  >
                    <Download className="h-3.5 w-3.5" />
                    {am ? "አውርድ" : "Download PDF"}
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Source note */}
        <motion.div {...fade(0.3)} className="mt-10 p-4 rounded-xl border border-border bg-white flex items-start gap-3">
          <BookOpen className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "#0D9488" }} />
          <p className={`text-xs text-muted-foreground leading-relaxed ${am ? "font-ethiopic" : ""}`}>
            {am
              ? "ሁሉም ሰነዶች ኦፊሴላዊ ምንጭ — "
              : "All documents are sourced from the official ETA resource repository — "}
            <a href="https://eta.gov.et/resource" target="_blank" rel="noreferrer"
              className="font-semibold hover:underline" style={{ color: "#0D9488" }}>
              eta.gov.et/resource
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
