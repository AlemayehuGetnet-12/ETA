import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { BarChart2, Download, Search, Calendar, ExternalLink } from "lucide-react";

const fade = (d=0) => ({initial:{opacity:0,y:18},animate:{opacity:1,y:0},transition:{duration:0.4,delay:d}});

const REPORTS = [
  {
    id:1, year:2026, quarter:null, color:"#0F2A4A",
    typeEn:"Annual Report", typeAm:"አመታዊ ሪፖርት",
    titleEn:"ETA Annual Performance Report 2025–2026",
    titleAm:"ኢቴአ አመታዊ አፈጻጸም ሪፖርት 2025–2026",
    descEn:"Comprehensive report on ETA's regulatory activities, inspection outcomes, licensing statistics, revenue, and institutional performance for the fiscal year 2025–2026.",
    descAm:"ለ2025–2026 የፊስካል ዓመት የቁጥጥር ሥራዎች፣ ኢንስፔክሽን ውጤቶች፣ ፈቃድ ስታቲስቲክስ፣ ገቢ እና ተቋማዊ አፈጻጸም አሟሟ ሪፖርት።",
    size:"4.2 MB", href:"https://eta.gov.et/resource",
  },
  {
    id:2, year:2025, quarter:null, color:"#0F2A4A",
    typeEn:"Annual Report", typeAm:"አመታዊ ሪፖርት",
    titleEn:"ETA Annual Performance Report 2024–2025",
    titleAm:"ኢቴአ አመታዊ አፈጻጸም ሪፖርት 2024–2025",
    descEn:"Annual report covering radiation safety inspections, industrial technology regulation, chemical controls and market surveillance activities.",
    descAm:"የጨረራ ደህንነት ኢንስፔክሽኖች፣ ቴክ. ቁጥጥር፣ ኬሚካሎች ቁጥጥር እና የገበያ ቅኝት ሥራዎችን የሚሸፍን አመታዊ ሪፖርት።",
    size:"3.8 MB", href:"https://eta.gov.et/resource",
  },
  {
    id:3, year:2026, quarter:"Q3", color:"#0D9488",
    typeEn:"Quarterly Report", typeAm:"ሩብ ዓመታዊ ሪፖርት",
    titleEn:"Market Surveillance Quarterly Report — Q3 2026",
    titleAm:"የገበያ ቅኝት ሩብ ዓመታዊ ሪፖርት — Q3 2026",
    descEn:"Q3 market surveillance findings across electronics, electrical equipment, chemical products and emerging technologies; recall orders issued.",
    descAm:"ኤሌክትሮኒክስ፣ ኤሌክትሪካልና ኬሚካሎች ዘርፎች የ3ኛ ሩብ ዓመት ቅኝት ግኝቶች፤ የወጡ የወደ ኋላ ትዕዛዞች።",
    size:"2.5 MB", href:"https://eta.gov.et/resource",
  },
  {
    id:4, year:2026, quarter:"Q2", color:"#0D9488",
    typeEn:"Quarterly Report", typeAm:"ሩብ ዓመታዊ ሪፖርት",
    titleEn:"Market Surveillance Quarterly Report — Q2 2026",
    titleAm:"የገበያ ቅኝት ሩብ ዓመታዊ ሪፖርት — Q2 2026",
    descEn:"Q2 findings from market surveillance operations covering 180 market visits and 45 product compliance tests.",
    descAm:"180 የገበያ ጉብኝቶችና 45 የምርት ሙከራዎችን ያካተተ 2ኛ ሩብ ዓመት ሪፖርት።",
    size:"2.1 MB", href:"https://eta.gov.et/resource",
  },
  {
    id:5, year:2026, quarter:null, color:"#D97706",
    typeEn:"Inspection Report", typeAm:"የኢንስፔክሽን ሪፖርት",
    titleEn:"Radiation Safety Inspection Summary — Healthcare Sector 2026",
    titleAm:"የጨረራ ደህንነት ኢንስፔክሽን ማጠቃለያ — ጤና ዘርፍ 2026",
    descEn:"Summary of radiation safety inspections conducted at 68 healthcare facilities across Ethiopia, with compliance findings and corrective actions.",
    descAm:"ኢትዮጵያ ውስጥ 68 የጤና ተቋማት ላይ የተካሄደ የጨረራ ደህንነት ኢንስፔክሽን ማጠቃለያ፣ ተሟሟቅ ግኝቶችና ማስተካከያ ርምጃዎች።",
    size:"1.9 MB", href:"https://eta.gov.et/resource",
  },
  {
    id:6, year:2026, quarter:null, color:"#D97706",
    typeEn:"Inspection Report", typeAm:"የኢንስፔክሽን ሪፖርት",
    titleEn:"Industrial Technology Compliance Inspection Report 2026",
    titleAm:"የኢንዱስትሪ ቴክኖሎጂ ተሟሟቅ ኢንስፔክሽን ሪፖርት 2026",
    descEn:"Findings from compliance inspections at 240 licensed industrial facilities, including non-compliance rates and enforcement actions taken.",
    descAm:"240 ፈቃድ ያላቸው ኢንዱስትሪ ተቋማት ተሟሟቅ ኢንስፔክሽን ግኝቶች፣ ያለ ሟሟቅ መጠን እና አስፈጻሚ ርምጃዎች።",
    size:"2.8 MB", href:"https://eta.gov.et/resource",
  },
  {
    id:7, year:2025, quarter:null, color:"#0F2A4A",
    typeEn:"Statistical Report", typeAm:"ስታቲስቲካዊ ሪፖርት",
    titleEn:"ETA Licensing and Registration Statistics 2025",
    titleAm:"ኢቴአ ፈቃድ አሰጣጥ እና ምዝገባ ስታቲስቲክስ 2025",
    descEn:"Statistical overview of all licenses issued, registrations processed, and certifications granted across all ETA regulatory sectors in 2025.",
    descAm:"2025 ዓ.ም. ሁሉም የወጡ ፈቃዶች፣ ምዝገባዎች እና ምስክርነቶች ስታቲስቲካዊ ማጠቃለያ።",
    size:"1.6 MB", href:"https://eta.gov.et/resource",
  },
  {
    id:8, year:2025, quarter:null, color:"#0D9488",
    typeEn:"Research Report", typeAm:"ምርምር ሪፖርት",
    titleEn:"Technology Risk Assessment — Chemical Sector 2025",
    titleAm:"የቴክኖሎጂ ስጋት ግምገማ — ኬሚካዊ ዘርፍ 2025",
    descEn:"Risk assessment report for chemical technologies used in Ethiopian manufacturing and agricultural sectors, with mitigation recommendations.",
    descAm:"ኢትዮጵያ ማኑፋክቸሪንግ እና ግብርና ዘርፎች ውስጥ ለሚጠቀሙ ኬሚካዊ ቴክኖሎጂዎች ስጋት ግምገማ ሪፖርት።",
    size:"2.3 MB", href:"https://eta.gov.et/resource",
  },
];

const TYPES    = ["All","Annual Report","Quarterly Report","Inspection Report","Statistical Report","Research Report"];
const TYPES_AM = ["ሁሉም","አመታዊ ሪፖርት","ሩብ ዓመታዊ ሪፖርት","የኢንስፔክሽን ሪፖርት","ስታቲስቲካዊ ሪፖርት","ምርምር ሪፖርት"];

export default function ReportsPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");

  const filtered = REPORTS.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !search || r.titleEn.toLowerCase().includes(q) || r.titleAm.includes(search);
    const matchType = type === "All" || r.typeEn === type;
    return matchSearch && matchType;
  });

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{backgroundColor:"#0F2A4A"}}>
        <div className="absolute inset-0 opacity-20" style={{background:"radial-gradient(ellipse at 20% 60%,#D97706,transparent 55%),radial-gradient(ellipse at 80% 15%,#0D9488,transparent 50%)"}}/>
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{backgroundColor:"#D97706"}}/>
        <div className="relative mx-auto max-w-screen-lg">
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{color:"rgba(255,255,255,0.5)"}}>
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <span style={{color:"#0D9488"}}>{am?"ሀብቶች":"Resources"}</span><span>/</span>
            <span className="text-white">{am?"ሪፖርቶች":"Reports"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{backgroundColor:"rgba(217,119,6,0.2)",color:"#D97706",border:"1px solid rgba(217,119,6,0.3)"}}>
              <BarChart2 className="h-3.5 w-3.5"/>
              {am?"ሪፖርቶች":"Reports"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am?"font-ethiopic":""}`}>
              {am?"ሪፖርቶች":"Reports"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am?"font-ethiopic":""}`}>
              {am?"አመታዊ፣ ሩብ ዓመታዊ፣ ኢንስፔክሽን እና ምርምር ሪፖርቶች ለማውረድ።"
                 :"Annual, quarterly, inspection and research reports available for download."}
            </p>
            <div className="flex gap-5 mt-5">
              <div><p className="text-2xl font-black" style={{color:"#D97706"}}>{REPORTS.length}</p><p className="text-xs text-white/50">{am?"ሪፖርቶች":"Reports"}</p></div>
              <div><p className="text-2xl font-black" style={{color:"#D97706"}}>{TYPES.length-1}</p><p className="text-xs text-white/50">{am?"ምድቦች":"Types"}</p></div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-14 z-20 border-b shadow-sm bg-white">
        <div className="mx-auto max-w-screen-lg px-6 py-3 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder={am?"ሪፖርቶችን ፈልግ...":"Search reports..."}
              className={`w-full pl-9 pr-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#D97706] ${am?"font-ethiopic":""}`}/>
          </div>
          <div className="flex gap-2 flex-wrap">
            {TYPES.map((t,i)=>(
              <button key={t} onClick={()=>setType(t)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${am?"font-ethiopic":""}`}
                style={type===t?{backgroundColor:"#0F2A4A",color:"#fff"}:{backgroundColor:"#f1f5f9",color:"#1E293B"}}>
                {am?TYPES_AM[i]:t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto max-w-screen-lg px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((r,i)=>(
            <motion.div key={r.id} {...fade(i*0.05)}
              className="bg-white rounded-xl border border-border hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden flex flex-col"
              style={{borderLeftWidth:4,borderLeftColor:r.color}}>
              <div className="p-5 flex-1">
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full text-white ${am?"font-ethiopic":""}`}
                    style={{backgroundColor:r.color}}>{am?TYPES_AM[TYPES.indexOf(r.typeEn)]:r.typeEn}</span>
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Calendar className="h-3 w-3"/>{r.year}{r.quarter?` · ${r.quarter}`:""}
                  </span>
                  <span className="text-[11px] text-muted-foreground">· {r.size}</span>
                </div>
                <h3 className={`font-bold text-sm leading-snug mb-2 ${am?"font-ethiopic":""}`} style={{color:"#0F2A4A"}}>
                  {am?r.titleAm:r.titleEn}
                </h3>
                <p className={`text-xs text-muted-foreground mb-2 ${am?"":"font-ethiopic"}`}>{am?r.titleEn:r.titleAm}</p>
                <p className={`text-xs text-muted-foreground leading-relaxed ${am?"font-ethiopic":""}`}>{am?r.descAm:r.descEn}</p>
              </div>
              <div className="px-5 pb-4 pt-2 border-t border-border flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">{r.size}</span>
                <a href={r.href} target="_blank" rel="noreferrer"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white transition-all hover:scale-[1.03] ${am?"font-ethiopic":""}`}
                  style={{backgroundColor:r.color}}>
                  <Download className="h-3.5 w-3.5"/>
                  {am?"አውርድ":"Download PDF"}
                </a>
              </div>
            </motion.div>
          ))}
        </div>
        {filtered.length===0&&(
          <div className="text-center py-20 text-muted-foreground">
            <BarChart2 className="h-12 w-12 mx-auto mb-3 opacity-30"/>
            <p className={am?"font-ethiopic":""}>{am?"ምንም አልተገኘም":"No results found"}</p>
          </div>
        )}
        <div className="mt-8 p-4 rounded-xl border border-border bg-white flex items-center gap-3">
          <ExternalLink className="h-4 w-4 shrink-0" style={{color:"#0D9488"}}/>
          <p className={`text-xs text-muted-foreground ${am?"font-ethiopic":""}`}>
            {am?"ሁሉም ሰነዶች ኦፊሴላዊ ምንጭ — ":"Source: "}
            <a href="https://eta.gov.et/resource" target="_blank" rel="noreferrer"
              className="font-semibold hover:underline" style={{color:"#0D9488"}}>eta.gov.et/resource</a>
          </p>
        </div>
      </div>
    </div>
  );
}
