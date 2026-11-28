import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FileText, Download, Search, ExternalLink } from "lucide-react";

const fade = (d = 0) => ({ initial:{opacity:0,y:18}, animate:{opacity:1,y:0}, transition:{duration:0.4,delay:d} });

const REGULATIONS = [
  {
    id:1, year:2021, refNo:"Proc. No. 1263/2021", color:"#0F2A4A",
    catEn:"Proclamation", catAm:"አዋጅ",
    titleEn:"Proclamation No. 1263/2021 — Establishment of ETA",
    titleAm:"አዋጅ ቁጥር 1263/2021 — ኢቴአ ማቋቋሚያ አዋጅ",
    descEn:"The founding proclamation establishing the Ethiopian Technology Authority, defining its mandate, powers, organizational structure and operational procedures.",
    descAm:"የኢቴአን ያቋቋመ አዋጅ — ሥልጣኑን፣ ሀይሉን፣ ድርጅታዊ መዋቅሩን እና አሠራሩን ያስቀምጣል።",
    href:"https://eta.gov.et/resource",
  },
  {
    id:2, year:2023, refNo:"Reg. No. 014/2023", color:"#0D9488",
    catEn:"Regulation", catAm:"ደንብ",
    titleEn:"Radiation and Nuclear Technology Safety Regulation",
    titleAm:"የጨረራና ኒውክሌር ቴክኖሎጂ ደህንነት ደንብ",
    descEn:"Detailed regulations governing the safe use, import, export, storage, transport and disposal of radiation-emitting devices and nuclear materials in Ethiopia.",
    descAm:"ኢትዮጵያ ውስጥ ጨረራ አመንጪ መሳሪያዎችና ኒውክሌር ቁሶችን ደህናዉ አጠቃቀም፣ ማስገቢያ፣ ማስወጫ፣ ማቆያ እና ማስወገጃ ደንቦች።",
    href:"https://eta.gov.et/resource",
  },
  {
    id:3, year:2023, refNo:"Reg. No. 015/2023", color:"#D97706",
    catEn:"Regulation", catAm:"ደንብ",
    titleEn:"Industrial Technology Licensing and Inspection Regulation",
    titleAm:"የኢንዱስትሪ ቴክኖሎጂ ፈቃድ አሰጣጥ እና ኢንስፔክሽን ደንብ",
    descEn:"Regulations setting out the procedures for applying for, obtaining and renewing industrial technology operating licenses, and the inspection requirements for licensed facilities.",
    descAm:"የኢንዱስትሪ ቴክኖሎጂ ፈቃዶችን ለማመልከት፣ ለማግኘት፣ ለማደስ እና ለፈቃዱ ተቋማት ኢንስፔክሽን ሁኔታዎችን የሚያስቀምጡ ደንቦች።",
    href:"https://eta.gov.et/resource",
  },
  {
    id:4, year:2024, refNo:"Std. No. ETA-001/2024", color:"#0F2A4A",
    catEn:"Standard", catAm:"ደረጃ",
    titleEn:"National Electronics Safety Standard — ES 001:2024",
    titleAm:"ሀገራዊ ኤሌክትሮኒክስ ደህንነት ደረጃ — ES 001:2024",
    descEn:"Mandatory national safety standard for all electronic products marketed in Ethiopia, covering electromagnetic compatibility, electrical safety and product markings.",
    descAm:"ኢትዮጵያ ውስጥ ለሚሸጡ ሁሉም ኤሌክትሮኒክ ምርቶች አስገዳጅ ሀገራዊ ደህንነት ደረጃ።",
    href:"https://eta.gov.et/resource",
  },
  {
    id:5, year:2024, refNo:"Std. No. ETA-002/2024", color:"#0D9488",
    catEn:"Standard", catAm:"ደረጃ",
    titleEn:"Electrical Equipment Safety Standard — ES 002:2024",
    titleAm:"ኤሌክትሪካዊ መሳሪያዎች ደህንነት ደረጃ — ES 002:2024",
    descEn:"National standard for electrical installation equipment, wiring accessories, circuit protection devices and power supplies marketed in Ethiopia.",
    descAm:"ኢትዮጵያ ውስጥ ለሚሸጡ ኤሌክትሪካዊ ተከላ መሳሪያዎች፣ ሽቦ ተቀጥቅጦዎች፣ ዙር ጥበቃ መሳሪያዎች ሀገራዊ ደረጃ።",
    href:"https://eta.gov.et/resource",
  },
  {
    id:6, year:2024, refNo:"Dir. No. ETA-003/2024", color:"#D97706",
    catEn:"Directive", catAm:"መመሪያ",
    titleEn:"Chemical Technology Import Control Directive",
    titleAm:"የኬሚካል ቴክኖሎጂ ማስገቢያ ቁጥጥር መመሪያ",
    descEn:"Directive governing the importation of regulated chemical substances and chemical technology equipment into Ethiopia, including permitted uses and declaration requirements.",
    descAm:"ደንቡ የሚቆጣጠራቸው ኬሚካሎችን እና ኬሚካዊ ቴክኖሎጂ መሳሪያዎችን ወደ ኢትዮጵያ ማስገባትን የሚቆጣጠር መመሪያ።",
    href:"https://eta.gov.et/resource",
  },
  {
    id:7, year:2025, refNo:"Std. No. ETA-004/2025", color:"#0F2A4A",
    catEn:"Standard", catAm:"ደረጃ",
    titleEn:"Radiation Protection Standards for Healthcare Facilities",
    titleAm:"ለጤና ተቋማት የጨረራ ጥበቃ ደረጃዎች",
    descEn:"Standards specifying radiation protection requirements for hospitals, diagnostic imaging centres, dental clinics and veterinary facilities operating radiation-emitting equipment.",
    descAm:"ጨረራ አመንጭ መሳሪያዎችን ለሚጠቀሙ ሆስፒታሎች፣ ምርመራ ማዕከሎችና የሕክምና ተቋማት የጨረራ ጥበቃ ሁኔታዎችን የሚያስቀምጡ ደረጃዎች።",
    href:"https://eta.gov.et/resource",
  },
  {
    id:8, year:2025, refNo:"Dir. No. ETA-005/2025", color:"#0D9488",
    catEn:"Directive", catAm:"መመሪያ",
    titleEn:"AI and Emerging Technology Governance Directive",
    titleAm:"AI እና አዳዲስ ቴክኖሎጂዎች አስተዳደር መመሪያ",
    descEn:"Directive establishing governance requirements for artificial intelligence systems, nanotechnology applications and other emerging technologies deployed in Ethiopian industries.",
    descAm:"ሰው ሰራሽ ማሰብ ሥርዓቶች፣ ናኖቴክኖሎጂ አፕሊኬሽኖችና ሌሎቹ አዳዲስ ቴክኖሎጂዎች አስተዳደር ሁኔታዎችን የሚያቋቁም መመሪያ።",
    href:"https://eta.gov.et/resource",
  },
];

const TYPES = ["All","Proclamation","Regulation","Standard","Directive"];
const TYPES_AM = ["ሁሉም","አዋጅ","ደንብ","ደረጃ","መመሪያ"];

export default function RegulationsPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const [search, setSearch] = useState("");
  const [type, setType]   = useState("All");

  const filtered = REGULATIONS.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !search || r.titleEn.toLowerCase().includes(q) || r.titleAm.includes(search);
    const matchType   = type === "All" || r.catEn === type;
    return matchSearch && matchType;
  });

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{backgroundColor:"#0F2A4A"}}>
        <div className="absolute inset-0 opacity-20" style={{background:"radial-gradient(ellipse at 20% 60%,#0D9488,transparent 55%),radial-gradient(ellipse at 80% 15%,#D97706,transparent 50%)"}}/>
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{backgroundColor:"#0D9488"}}/>
        <div className="relative mx-auto max-w-screen-lg">
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{color:"rgba(255,255,255,0.5)"}}>
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <span style={{color:"#0D9488"}}>{am?"ሀብቶች":"Resources"}</span><span>/</span>
            <span className="text-white">{am?"ደንቦች እና ደረጃዎች":"Regulations & Standards"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{backgroundColor:"rgba(13,148,136,0.2)",color:"#0D9488",border:"1px solid rgba(13,148,136,0.3)"}}>
              <FileText className="h-3.5 w-3.5"/>
              {am?"ደንቦች እና ደረጃዎች":"Regulations & Standards"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am?"font-ethiopic":""}`}>
              {am?"ደንቦች እና ደረጃዎች":"Regulations & Standards"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am?"font-ethiopic":""}`}>
              {am?"ብሔራዊ አዋጆች፣ ደንቦች፣ ደረጃዎች እና መመሪያዎች ሁሉ — ፒዲኤፍ ለማውረድ።"
                 :"All national proclamations, regulations, standards and directives — available to download as PDF."}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Search + Type filter */}
      <div className="sticky top-14 z-20 border-b shadow-sm bg-white">
        <div className="mx-auto max-w-screen-lg px-6 py-3 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"/>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder={am?"ደንቦችን ፈልግ...":"Search regulations..."}
              className={`w-full pl-9 pr-4 py-2 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488] ${am?"font-ethiopic":""}`}/>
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
                    style={{backgroundColor:r.color}}>{am?TYPES_AM[TYPES.indexOf(r.catEn)]:r.catEn}</span>
                  <span className="text-[11px] text-muted-foreground font-mono">{r.refNo}</span>
                  <span className="text-[11px] text-muted-foreground">· {r.year}</span>
                </div>
                <h3 className={`font-bold text-sm leading-snug mb-2 ${am?"font-ethiopic":""}`} style={{color:"#0F2A4A"}}>
                  {am?r.titleAm:r.titleEn}
                </h3>
                <p className={`text-xs text-muted-foreground mb-2 ${am?"":"font-ethiopic"}`}>{am?r.titleEn:r.titleAm}</p>
                <p className={`text-xs text-muted-foreground leading-relaxed ${am?"font-ethiopic":""}`}>{am?r.descAm:r.descEn}</p>
              </div>
              <div className="px-5 pb-4 pt-2 border-t border-border flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground font-mono">{r.refNo}</span>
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
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-30"/>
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
