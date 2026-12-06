import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FolderOpen, Download, ExternalLink, FileCheck, ClipboardList, HelpCircle, Globe } from "lucide-react";

const fade = (d=0) => ({initial:{opacity:0,y:18},animate:{opacity:1,y:0},transition:{duration:0.4,delay:d}});

const CATEGORIES = [
  {
    id:1, icon: FileCheck, color:"#0F2A4A", bg:"rgba(15,42,74,0.08)",
    titleEn:"Application Forms",       titleAm:"የማመልከቻ ቅጾች",
    descEn:"Downloadable forms for technology licensing, inspection requests, complaints and official applications.",
    descAm:"ቴክኖሎጂ ፈቃድ፣ የኢንስፔክሽን ጥያቄ፣ አቤቱታ እና ኦፊሴላዊ ማመልከቻ ቅጾች ለማውረድ።",
    items:[
      { en:"Technology Licensing Application Form",         am:"የቴክኖሎጂ ፈቃድ ማመልከቻ ቅጽ",         href:"https://eta.gov.et/resource" },
      { en:"Radiation Safety Inspection Request Form",      am:"የጨረራ ደህንነት ኢንስፔክሽን ጥያቄ ቅጽ",   href:"https://eta.gov.et/resource" },
      { en:"Product Compliance Test Request Form",          am:"የምርት ሙከራ ጥያቄ ቅጽ",              href:"https://eta.gov.et/resource" },
      { en:"Complaint and Non-Compliance Report Form",      am:"አቤቱታ እና ያለ ሟሟቅ ሪፖርት ቅጽ",      href:"https://eta.gov.et/resource" },
      { en:"Import Notification Form — Radiation Sources",  am:"ጨረራ ምንጮች ወደ ሀገር ማስገቢያ ቅጽ",    href:"https://eta.gov.et/resource" },
    ],
  },
  {
    id:2, icon: ClipboardList, color:"#0D9488", bg:"rgba(13,148,136,0.08)",
    titleEn:"Guidelines & Procedures", titleAm:"መመሪያዎች እና ሥርዓቶች",
    descEn:"Step-by-step procedural guides for interacting with ETA services — licensing, inspections, appeals and compliance.",
    descAm:"ፈቃድ፣ ኢንስፔክሽን፣ ይግባኝ እና ተሟሟቅ ጨምሮ ከኢቴአ አገልግሎቶች ጋር ለመሥራት ደረጃ-በ-ደረጃ መመሪያዎች።",
    items:[
      { en:"Guide to Obtaining an Industrial Technology License",   am:"የኢንዱስትሪ ቴክኖሎጂ ፈቃድ ለማግኘት መምሪያ",   href:"https://eta.gov.et/resource" },
      { en:"Radiation Safety Self-Assessment Checklist",             am:"የጨረራ ደህንነት ራስ-ምርምር ዝርዝር",          href:"https://eta.gov.et/resource" },
      { en:"Market Surveillance — Trader Compliance Guide",          am:"የገበያ ቅኝት — ነጋዴ ሟሟቅ መምሪያ",           href:"https://eta.gov.et/resource" },
      { en:"Procedure for Appealing an ETA Regulatory Decision",    am:"የኢቴአ ቁጥጥር ውሳኔ ይግባኝ ሥርዓት",         href:"https://eta.gov.et/resource" },
    ],
  },
  {
    id:3, icon: HelpCircle, color:"#D97706", bg:"rgba(217,119,6,0.08)",
    titleEn:"Reference Materials",     titleAm:"የማጣቀሻ ሀብቶች",
    descEn:"Educational and reference materials on technology regulation, radiation safety, industrial standards and emerging technologies.",
    descAm:"ቴክኖሎጂ ቁጥጥር፣ የጨረራ ደህንነት፣ ኢንዱስትሪ ደረጃዎች እና አዳዲስ ቴክኖሎጂዎች ትምህርታዊ ሀብቶች።",
    items:[
      { en:"Introduction to Radiation Safety — Public Awareness Booklet", am:"ስለ ጨረራ ደህንነት ለሕዝብ ግንዛቤ ብሮሸር",   href:"https://eta.gov.et/resource" },
      { en:"Technology Regulation in Ethiopia — Overview Brochure",       am:"ኢትዮጵያ ውስጥ ቴክኖሎጂ ቁጥጥር — አጠቃላይ ብሮሸር", href:"https://eta.gov.et/resource" },
      { en:"IAEA Safety Standards — Summary for Ethiopian Operators",     am:"ለኢትዮጵያ ሰጪዎች የ IAEA ደህንነት ደረጃዎች ማጠቃለያ", href:"https://eta.gov.et/resource" },
      { en:"Nanotechnology and AI — ETA Regulatory Briefing",             am:"ናኖቴክኖሎጂ እና AI — ኢቴአ ቁጥጥር ብሪፊንግ",   href:"https://eta.gov.et/resource" },
    ],
  },
  {
    id:4, icon: Globe, color:"#0F2A4A", bg:"rgba(15,42,74,0.08)",
    titleEn:"International References", titleAm:"ዓለም አቀፍ ማጣቀሻዎች",
    descEn:"Links to key international regulatory bodies and frameworks relevant to ETA's work.",
    descAm:"ከኢቴአ ሥራ ጋር ተዛማጅ ዋና ዓለም አቀፍ ቁጥጥር አካላት እና ማዕቀፎች አገናኞች።",
    items:[
      { en:"International Atomic Energy Agency (IAEA)",                   am:"ዓለም አቀፍ አቶሚክ ኃይል ኤጀንሲ (IAEA)",       href:"https://www.iaea.org", external:true },
      { en:"International Electrotechnical Commission (IEC)",              am:"ዓለም አቀፍ ኤሌክትሮቴክኒካዊ ኮሚሽን (IEC)",      href:"https://www.iec.ch", external:true },
      { en:"International Organization for Standardization (ISO)",         am:"ዓለም አቀፍ ደረጃ ድርጅት (ISO)",               href:"https://www.iso.org", external:true },
      { en:"United Nations Environment Programme (UNEP)",                  am:"የተ.መ.ብ. አካባቢ ፕሮግራም (UNEP)",             href:"https://www.unep.org", external:true },
    ],
  },
];

export default function OtherResourcesPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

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
            <span className="text-white">{am?"ሌሎቹ ሀብቶች":"Other Resources"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{backgroundColor:"rgba(13,148,136,0.2)",color:"#0D9488",border:"1px solid rgba(13,148,136,0.3)"}}>
              <FolderOpen className="h-3.5 w-3.5"/>
              {am?"ሌሎቹ ሀብቶች":"Other Resources"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am?"font-ethiopic":""}`}>
              {am?"ሌሎቹ ሀብቶች":"Other Resources"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am?"font-ethiopic":""}`}>
              {am?"ቅጾች፣ መመሪያዎች፣ ትምህርታዊ ሀብቶች እና ዓለም አቀፍ ማጣቀሻዎች።"
                 :"Application forms, procedural guides, educational materials and international references."}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-screen-lg px-6 py-10 space-y-10">
        {CATEGORIES.map((cat, ci) => {
          const Icon = cat.icon;
          return (
            <motion.section key={cat.id} {...fade(ci*0.08)}>
              {/* Section header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="rounded-xl p-2.5 shrink-0" style={{backgroundColor:cat.bg}}>
                  <Icon className="h-5 w-5" style={{color:cat.color}}/>
                </div>
                <div>
                  <h2 className={`text-base font-bold ${am?"font-ethiopic":""}`} style={{color:cat.color}}>
                    {am?cat.titleAm:cat.titleEn}
                  </h2>
                  <p className={`text-xs text-muted-foreground mt-0.5 ${am?"font-ethiopic":""}`}>
                    {am?cat.descAm:cat.descEn}
                  </p>
                </div>
              </div>

              {/* Items list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-11">
                {cat.items.map((item, ii) => (
                  <motion.a
                    key={ii}
                    href={item.href}
                    target={item.external?"_blank":"_blank"}
                    rel="noreferrer"
                    {...fade(ci*0.08 + ii*0.04)}
                    className="group flex items-center justify-between gap-3 p-4 rounded-xl bg-white border border-border hover:shadow-md transition-all hover:-translate-y-0.5"
                    style={{borderLeftWidth:3,borderLeftColor:cat.color}}
                  >
                    <span className={`text-sm font-medium leading-snug flex-1 ${am?"font-ethiopic":""}`}
                      style={{color:"#1E293B"}}>
                      {am?item.am:item.en}
                    </span>
                    {item.external
                      ? <ExternalLink className="h-4 w-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{color:cat.color}}/>
                      : <Download    className="h-4 w-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{color:cat.color}}/>
                    }
                  </motion.a>
                ))}
              </div>
            </motion.section>
          );
        })}

        {/* Source note */}
        <div className="p-4 rounded-xl border border-border bg-white flex items-center gap-3">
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
