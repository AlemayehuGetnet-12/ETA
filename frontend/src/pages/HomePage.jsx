import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Network, Grid3x3, MapPin, ArrowRight,
  Building2, Users, Activity, ChevronLeft,
  ChevronRight, Images, Pause, Play,
  Zap, Factory, Newspaper, Calendar,
  Briefcase, BookOpen, Phone, Mail,
} from "lucide-react";
import DomainBadge from "@/components/ui/DomainBadge";
import { orgApi } from "@/lib/api";
import { getName, getDomainColor, cn } from "@/lib/utils";

// ── Local assets ──────────────────────────────────────────────
import img1   from "@/assets/1.jpg";
import img2   from "@/assets/2.jpg";
import img3   from "@/assets/3.jpg";
import img4   from "@/assets/4.jpg";
import img5   from "@/assets/5.jpg";
import img6   from "@/assets/6.jpg";
import img7   from "@/assets/7.jpg";
import img8   from "@/assets/8.jpg";
import img9   from "@/assets/9.jpg";
import img10  from "@/assets/10.jpg";
import img11  from "@/assets/11.jpg";
import img12  from "@/assets/12.jpg";
import img13  from "@/assets/13.jpg";
import img14  from "@/assets/14.jpg";
import imgETA from "@/assets/ETA.jpg";

// ── All 14 real ETA photos ────────────────────────────────────
const ALL_PHOTOS = [
  { id:1,  src:img1,  captionEn:"ETA Headquarters",         captionAm:"ኢቴአ ዋና መ/ቤት"       },
  { id:2,  src:img2,  captionEn:"Administration Building",   captionAm:"የአስተዳደር ሕንፃ"       },
  { id:3,  src:img3,  captionEn:"Laboratory Work",           captionAm:"ላቦራቶሪ ሥራ"           },
  { id:4,  src:img4,  captionEn:"Inspection Team",           captionAm:"ኢንስፔክሽን ቡድን"       },
  { id:5,  src:img5,  captionEn:"Technology Regulation",     captionAm:"ቴክ. ቁጥጥር"           },
  { id:6,  src:img6,  captionEn:"Quality Testing",           captionAm:"ጥራት ሙከራ"             },
  { id:7,  src:img7,  captionEn:"Radiation Safety",          captionAm:"ጨረራ ደህንነት"          },
  { id:8,  src:img8,  captionEn:"Staff Training",            captionAm:"ሠራተኞች ሥልጠና"        },
  { id:9,  src:img9,  captionEn:"Regulatory Workshop",       captionAm:"የቁጥጥር ወርክሾፕ"       },
  { id:10, src:img10, captionEn:"Field Operations",          captionAm:"የሜዳ ሥራዎች"            },
  { id:11, src:img11, captionEn:"International Cooperation", captionAm:"ዓለም አቀፍ ትብብር"      },
  { id:12, src:img12, captionEn:"Leadership Forum",          captionAm:"የአመራር ፎረም"          },
  { id:13, src:img13, captionEn:"ETA Exhibition",            captionAm:"ኢቴአ ትርኢት"           },
  { id:14, src:img14, captionEn:"Community Outreach",        captionAm:"የማህበረሰብ ተጠቃሚነት"   },
];

// ── Hero slides — 6 from the 14 ──────────────────────────────
const HERO_SLIDES = [
  {
    id:1, src:imgETA,
    titleEn:"Ethiopian Technology Authority",   titleAm:"የኢትዮጵያ ቴክኖሎጂ ባለስልጣን",
    subtitleEn:"Safeguarding Ethiopia's technology ecosystem since 1993.",
    subtitleAm:"ከ1993 ዓ.ም ጀምሮ የኢትዮጵያ ቴክኖሎጂ ደህንነትን ሲያስጠብቅ።",
    catEn:"Official",    catAm:"ኦፊሴላዊ",
  },
  {
    id:2, src:img1,
    titleEn:"Regulatory Excellence",           titleAm:"የቁጥጥር ምርጥነት",
    subtitleEn:"World-class technical regulation for industry and innovation.",
    subtitleAm:"ለኢንዱስትሪ እና ፈጠራ ዓለም አቀፍ ቴክኒካዊ ቁጥጥር።",
    catEn:"Regulation",  catAm:"ቁጥጥር",
  },
  {
    id:3, src:img3,
    titleEn:"Laboratory & Inspection",         titleAm:"ላቦራቶሪ እና ኢንስፔክሽን",
    subtitleEn:"State-of-the-art labs ensuring product safety and compliance.",
    subtitleAm:"ምርት ደህንነትና ተሟሟቅ ለማረጋገጥ ዘመናዊ ላቦራቶሪዎች።",
    catEn:"Lab",         catAm:"ላቦ",
  },
  {
    id:4, src:img6,
    titleEn:"Safety & Compliance",             titleAm:"ደህንነትና ተሟሟቅ",
    subtitleEn:"Protecting people, the environment and property from technology risks.",
    subtitleAm:"ሕዝብን፣ አካባቢን እና ንብረትን ከቴክኖሎጂ ጎጂ ውጤቶች ደህና ማድረግ።",
    catEn:"Compliance",  catAm:"ተሟሟቅ",
  },
  {
    id:5, src:img9,
    titleEn:"Technology Governance",           titleAm:"ቴክኖሎጂ አስተዳደር",
    subtitleEn:"Leading Ethiopia's digital and industrial technology policy.",
    subtitleAm:"የኢትዮጵያ ዲጂታልና ኢንዱስትሪያዊ ቴክኖሎጂ ፖሊሲ ማዕቀፍ።",
    catEn:"Governance",  catAm:"አስተዳደር",
  },
  {
    id:6, src:img14,
    titleEn:"Serving the Nation",              titleAm:"ለሀገር አገልግሎት",
    subtitleEn:"ETA community outreach and nationwide regulatory presence.",
    subtitleAm:"ኢቴአ የሚፈጽማቸው የማህበረሰብ ተጠቃሚነት ሥራዎች።",
    catEn:"Community",   catAm:"ማህበረሰብ",
  },
];

// ── Gallery strip — all 14 ───────────────────────────────────
const HOME_PHOTOS = ALL_PHOTOS;

const FEATURED_UNITS = [
  "director-general",
  "ddg-technical-regulation",
  "ddg-inspection-compliance",
  "ddg-admin-support",
  "research-development-directorate",
  "market-surveillance-directorate",
];

// ── fade helper ───────────────────────────────────────────────
const fade = (d = 0) => ({ initial:{ opacity:0, y:16 }, animate:{ opacity:1, y:0 }, transition:{ duration:0.4, delay:d } });

// ── Hero Slider ───────────────────────────────────────────────
function HeroSlider({ am }) {
  const [idx, setIdx]       = useState(0);
  const [paused, setPaused] = useState(false);

  const prev = useCallback(() => setIdx(i => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length), []);
  const next = useCallback(() => setIdx(i => (i + 1) % HERO_SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [paused, next]);

  const slide = HERO_SLIDES[idx];

  return (
    <section className="relative overflow-hidden" style={{ height:"86vh", minHeight:480, maxHeight:720 }}>

      {/* Background crossfade */}
      <AnimatePresence mode="sync">
        <motion.div
          key={slide.id}
          initial={{ opacity:0, scale:1.05 }}
          animate={{ opacity:1,  scale:1    }}
          exit={{   opacity:0 }}
          transition={{ duration:0.9 }}
          className="absolute inset-0"
        >
          <img src={slide.src} alt={am ? slide.titleAm : slide.titleEn}
            className="w-full h-full object-cover" />
          {/* Gradient overlay */}
          <div className="absolute inset-0"
            style={{ background:"linear-gradient(120deg,rgba(15,42,74,0.92) 0%,rgba(15,42,74,0.6) 55%,rgba(15,42,74,0.25) 100%)" }} />
        </motion.div>
      </AnimatePresence>

      {/* Bottom teal accent */}
      <div className="absolute bottom-0 left-0 w-full h-[3px] z-10"
        style={{ background:"linear-gradient(90deg,#0D9488,#5EEAD4,#0D9488)" }} />

      {/* Content */}
      <div className="absolute inset-0 z-10 flex flex-col justify-center px-8 md:px-16"
        style={{ maxWidth:900 }}>
        <AnimatePresence mode="wait">
          <motion.div key={slide.id + "-t"}
            initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:-12 }} transition={{ duration:0.5 }}>

            {/* Category chip */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-5"
              style={{ backgroundColor:"rgba(13,148,136,0.28)", color:"#5EEAD4", border:"1px solid rgba(13,148,136,0.45)" }}>
              <Images className="h-3 w-3" />
              {am ? slide.catAm : slide.catEn}
            </span>

            {/* Main title */}
            <h1 className={`text-4xl md:text-6xl font-black text-white leading-tight mb-3 ${am?"font-ethiopic":""}`}>
              {am ? slide.titleAm : slide.titleEn}
            </h1>

            {/* Bilingual sub-title */}
            <p className={`text-lg mb-1.5 ${am?"":"font-ethiopic"}`} style={{ color:"rgba(255,255,255,0.5)" }}>
              {am ? slide.titleEn : slide.titleAm}
            </p>

            {/* Description */}
            <p className={`text-sm max-w-lg leading-relaxed mb-8 ${am?"font-ethiopic":""}`}
              style={{ color:"rgba(255,255,255,0.75)" }}>
              {am ? slide.subtitleAm : slide.subtitleEn}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              <Link to="/about"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all hover:scale-[1.03]"
                style={{ backgroundColor:"#D97706", color:"#fff" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor="#B45309"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor="#D97706"}>
                {am?"ስለ ኢቴአ":"About ETA"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/services/radiation-nuclear"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all"
                style={{ backgroundColor:"rgba(13,148,136,0.22)", color:"#5EEAD4", border:"1px solid rgba(13,148,136,0.45)" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor="rgba(13,148,136,0.38)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor="rgba(13,148,136,0.22)"}>
                <Zap className="h-4 w-4" />
                {am?"አገልግሎቶቻችን":"Our Services"}
              </Link>
              <Link to="/gallery"
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all"
                style={{ backgroundColor:"rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.85)", border:"1px solid rgba(255,255,255,0.2)" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.18)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.1)"}>
                <Images className="h-4 w-4" />
                {am?"ምስሎቻችን":"Gallery"}
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide dots + pause */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3">
        <div className="flex gap-1.5">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className="rounded-full transition-all duration-200"
              style={{ width:i===idx?22:8, height:8, backgroundColor:i===idx?"#D97706":"rgba(255,255,255,0.35)" }} />
          ))}
        </div>
        <button onClick={() => setPaused(p => !p)}
          className="p-1.5 rounded-full transition-colors"
          style={{ backgroundColor:"rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.65)" }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.2)"}
          onMouseLeave={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.1)"}>
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Prev / Next */}
      {[{ fn:prev, dir:"left",  Icon:ChevronLeft  },
        { fn:next, dir:"right", Icon:ChevronRight }].map(({ fn, dir, Icon }) => (
        <button key={dir} onClick={fn}
          className={`absolute ${dir}-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full transition-colors`}
          style={{ backgroundColor:"rgba(255,255,255,0.08)", color:"rgba(255,255,255,0.65)" }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.2)"}
          onMouseLeave={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.08)"}>
          <Icon className="h-6 w-6" />
        </button>
      ))}
    </section>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function HomePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const am   = lang === "am";
  const [units, setUnits] = useState([]);
  const [stats, setStats] = useState({ units:0, departments:0 });

  useEffect(() => {
    orgApi.list().then(({ data }) => {
      setUnits(data);
      setStats({ units:data.length, departments:data.filter(u => u.tier==="DEPARTMENT").length });
    }).catch(() => {});
  }, []);

  const featured = FEATURED_UNITS.map(slug => units.find(u => u.slug===slug)).filter(Boolean);

  return (
    <div className="min-h-full">

      {/* ── Hero ── */}
      <HeroSlider am={am} />

      {/* ── Stats bar ── */}
      <section className="bg-white border-b border-border shadow-sm">
        <div className="mx-auto max-w-screen-xl px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label:t("home.stats.units"),       value:stats.units||"56+", icon:Building2, color:"#0F2A4A" },
            { label:t("home.stats.departments"), value:stats.departments||"10", icon:Users, color:"#0D9488" },
            { label:t("home.stats.regions"),     value:"8",                 icon:MapPin,   color:"#D97706" },
            { label:am?"ነቃ ሥራዎች":"Active Tasks", value:"48",              icon:Activity,  color:"#0F2A4A" },
          ].map(({ label, value, icon:Icon, color }) => (
            <motion.div key={label} {...fade(0)} className="flex items-center gap-3">
              <div className="rounded-lg p-2.5" style={{ backgroundColor:`${color}15` }}>
                <Icon className="h-5 w-5" style={{ color }} />
              </div>
              <div>
                <p className="text-xl font-bold" style={{ color }}>{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-screen-xl px-6 py-10 space-y-14 bg-[#F8FAFC]">

        {/* ── Services section ── */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className={`text-xl font-bold ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
                {am?"አገልግሎቶቻችን":"Our Services"}
              </h2>
              <p className={`text-xs mt-0.5 ${am?"font-ethiopic":""}`} style={{ color:"#64748b" }}>
                {am?"ኢቴአ የሚያቀርባቸው ዋና ዋና ቴክኒካዊ አገልግሎቶች":"Key technical regulation services provided by ETA"}
              </p>
            </div>
            <Link to="/services/radiation-nuclear"
              className="flex items-center gap-1 text-sm font-semibold transition-colors"
              style={{ color:"#0D9488" }}
              onMouseEnter={e => e.currentTarget.style.color="#0F2A4A"}
              onMouseLeave={e => e.currentTarget.style.color="#0D9488"}>
              {am?"ሁሉንም":"View All"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                to:"/services/radiation-nuclear",
                icon:Zap, color:"#0D9488",
                titleEn:"Radiation & Nuclear Sector",   titleAm:"ጨረራ እና ኒውክሌር ዘርፍ",
                descEn:"Licensing, regulatory control, safety inspection and monitoring of radiation and nuclear technologies.",
                descAm:"ጨረራ እና ኒውክሌር ቴክኖሎጂዎችን ፈቃድ አሰጣጥ፣ ቁጥጥር፣ ደህንነት ኢንስፔክሽን እና ክትትል።",
                items:["Licensing & Permits","Safety Inspection","Radiation Monitoring","Emergency Response"],
              },
              {
                to:"/services/industrial",
                icon:Factory, color:"#D97706",
                titleEn:"Industrial Sector",             titleAm:"ኢንዱስትሪ ዘርፍ",
                descEn:"Industrial technology licensing, standards compliance, product safety testing and market surveillance.",
                descAm:"የኢንዱስትሪ ቴክኖሎጂ ፈቃድ፣ ደረጃ ተሟሟቅ፣ የምርት ደህንነት ሙከራ እና የገበያ ቅኝት።",
                items:["Industrial Licensing","Standards Compliance","Product Safety Testing","Market Surveillance"],
              },
            ].map(({ to, icon:Icon, color, titleEn, titleAm, descEn, descAm, items }) => (
              <motion.div key={to} {...fade(0.05)}>
                <Link to={to}
                  className="group flex flex-col h-full p-6 rounded-2xl bg-white hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  style={{ border:`1px solid ${color}25`, borderLeft:`4px solid ${color}` }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor:`${color}15` }}>
                      <Icon className="h-6 w-6" style={{ color }} />
                    </div>
                    <div>
                      <h3 className={`font-bold text-sm ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
                        {am ? titleAm : titleEn}
                      </h3>
                      <p className={`text-[11px] ${am?"":"font-ethiopic"}`} style={{ color:"#94a3b8" }}>
                        {am ? titleEn : titleAm}
                      </p>
                    </div>
                  </div>
                  <p className={`text-xs leading-relaxed mb-4 flex-1 ${am?"font-ethiopic":""}`} style={{ color:"#475569" }}>
                    {am ? descAm : descEn}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {items.map(item => (
                      <span key={item} className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ backgroundColor:`${color}12`, color }}>
                        {item}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold transition-colors group-hover:gap-2"
                    style={{ color }}>
                    {am?"ሙሉ መረጃ ይመልከቱ":"Learn more"} <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── Quick links ── */}
        <section>
          <h2 className={`text-xl font-bold mb-5 ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
            {am?"ፈጣን አሰሳ":"Quick Navigation"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { to:"/org-chart",  icon:Network,  color:"#0F2A4A", labelEn:"Org Chart",  labelAm:"ድርጅት ቻርት",  descEn:"Interactive visual org diagram", descAm:"መስተጋብራዊ ቻርት" },
              { to:"/directory",  icon:Grid3x3,  color:"#0D9488", labelEn:"Directory",   labelAm:"ማውጫ",         descEn:"Searchable unit directory",      descAm:"የሚፈለጉ ክፍሎች ማውጫ" },
              { to:"/gallery",    icon:Images,   color:"#D97706", labelEn:"Gallery",     labelAm:"ምስሎች",        descEn:"Photo gallery of ETA",           descAm:"የኢቴአ ፎቶ ማዕቀፍ" },
              { to:"/contact",    icon:Phone,    color:"#0F2A4A", labelEn:"Contact Us",  labelAm:"ያናግሩን",       descEn:"Get in touch with ETA",          descAm:"ኢቴአ ያናግሩን" },
            ].map(({ to, icon:Icon, color, labelEn, labelAm, descEn, descAm }) => (
              <Link key={to} to={to}
                className="group flex items-center gap-3 p-4 rounded-xl bg-white hover:shadow-lg transition-all hover:-translate-y-0.5"
                style={{ border:`1px solid ${color}20` }}>
                <div className="rounded-xl p-2.5 shrink-0" style={{ backgroundColor:`${color}12` }}>
                  <Icon className="h-5 w-5" style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold text-sm ${am?"font-ethiopic":""}`} style={{ color:"#1E293B" }}>
                    {am ? labelAm : labelEn}
                  </p>
                  <p className={`text-xs text-muted-foreground truncate ${am?"font-ethiopic":""}`}>
                    {am ? descAm : descEn}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:translate-x-1 transition-transform" style={{ color }} />
              </Link>
            ))}
          </div>
        </section>

        {/* ── Latest News preview ── */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className={`text-xl font-bold ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
                {am?"አዳዲስ ዜናዎችና ዝግጅቶች":"Latest News & Events"}
              </h2>
              <p className={`text-xs mt-0.5 ${am?"font-ethiopic":""}`} style={{ color:"#64748b" }}>
                {am?"ኢቴአ ከሚናቸው ዝርዝር ዜናዎች":"Recent announcements from ETA"}
              </p>
            </div>
            <Link to="/news/latest"
              className="flex items-center gap-1 text-sm font-semibold transition-colors"
              style={{ color:"#0D9488" }}
              onMouseEnter={e => e.currentTarget.style.color="#0F2A4A"}
              onMouseLeave={e => e.currentTarget.style.color="#0D9488"}>
              {am?"ሁሉንም":"View All"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                type:"news", icon:Newspaper, color:"#0D9488",
                dateEn:"21 Nov 2025", dateAm:"21 ህዳር 2018",
                titleEn:"ETA Launches New Industrial Safety Standards",
                titleAm:"ኢቴአ አዲስ የኢንዱስትሪ ደህንነት ደረጃዎችን አስጀምሯል",
                descEn:"The authority has officially published updated industrial safety regulations.",
                descAm:"ባለስልጣኑ የተዘመኑ የኢንዱስትሪ ደህንነት ደንቦችን ይፋ አድርጓል።",
                to:"/news/latest",
              },
              {
                type:"event", icon:Calendar, color:"#D97706",
                dateEn:"5 Dec 2025", dateAm:"5 ታህሳስ 2018",
                titleEn:"Annual Technology Safety Conference 2025",
                titleAm:"አመታዊ የቴክኖሎጂ ደህንነት ጉባኤ 2025",
                descEn:"Join ETA's annual conference on emerging technology risk governance.",
                descAm:"ስለ አዳዲስ ቴክኖሎጂ ስጋቶች አስተዳደር ዓመታዊ ጉባኤ ላይ ይሳተፉ።",
                to:"/news/events",
              },
              {
                type:"vacancy", icon:Briefcase, color:"#0F2A4A",
                dateEn:"Deadline: 30 Nov 2025", dateAm:"ቀነ-ቁርጥ: 30 ህዳር 2018",
                titleEn:"Vacancy: Senior Radiation Safety Inspector",
                titleAm:"ክፍት ቦታ: ከፍተኛ ጨረራ ደህንነት ኢንስፔክተር",
                descEn:"ETA is hiring a Senior Radiation Safety Inspector. Apply now.",
                descAm:"ኢቴአ ከፍተኛ ጨረራ ደህንነት ኢንስፔክተር ቀጣሪ ነው። አሁን ያመልክቱ።",
                to:"/news/vacancies",
              },
            ].map(({ type, icon:Icon, color, dateEn, dateAm, titleEn, titleAm, descEn, descAm, to }) => (
              <Link key={to + type} to={to}
                className="group flex flex-col p-5 rounded-xl bg-white hover:shadow-lg transition-all hover:-translate-y-0.5"
                style={{ border:`1px solid ${color}18`, borderTop:`3px solid ${color}` }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor:`${color}15` }}>
                    <Icon className="h-3.5 w-3.5" style={{ color }} />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wide ${am?"font-ethiopic":""}`}
                    style={{ color }}>
                    {am ? dateAm : dateEn}
                  </span>
                </div>
                <h3 className={`font-bold text-sm mb-2 line-clamp-2 leading-snug ${am?"font-ethiopic":""}`}
                  style={{ color:"#0F2A4A" }}>
                  {am ? titleAm : titleEn}
                </h3>
                <p className={`text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1 ${am?"font-ethiopic":""}`}>
                  {am ? descAm : descEn}
                </p>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold group-hover:gap-2 transition-all"
                  style={{ color }}>
                  {am?"ሙሉ መረጃ":"Read more"} <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Gallery preview ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-xl font-bold ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
              {am?"ምስሎቻችን":"Photo Gallery"}
            </h2>
            <Link to="/gallery"
              className="flex items-center gap-1.5 text-sm font-semibold transition-colors"
              style={{ color:"#0D9488" }}
              onMouseEnter={e => e.currentTarget.style.color="#0F2A4A"}
              onMouseLeave={e => e.currentTarget.style.color="#0D9488"}>
              {am?"ሁሉንም ይመልከቱ":"View All"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {HOME_PHOTOS.map((photo, i) => (
              <Link key={photo.id} to="/gallery"
                className="group relative overflow-hidden rounded-xl aspect-square block"
                style={{ border:"1px solid rgba(13,148,136,0.18)" }}>
                <motion.img
                  src={photo.src}
                  alt={am ? photo.captionAm : photo.captionEn}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:i*0.06 }}
                  loading="lazy"
                />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end pb-2 px-1.5"
                  style={{ background:"linear-gradient(to top,rgba(15,42,74,0.9),transparent)" }}>
                  <p className={`text-white text-[10px] font-semibold leading-tight ${am?"font-ethiopic":""}`}>
                    {am ? photo.captionAm : photo.captionEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Featured org units ── */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className={`text-xl font-bold ${am?"font-ethiopic":""}`} style={{ color:"#0F2A4A" }}>
                {am?"ዋና ድርጅታዊ ክፍሎች":"Key Organizational Units"}
              </h2>
              <p className={`text-xs mt-0.5 ${am?"font-ethiopic":""}`} style={{ color:"#64748b" }}>
                {am?"56 ድርጅታዊ ክፍሎች — ሁሉንም ለማሰሳ":"56 units — explore the full directory"}
              </p>
            </div>
            <Link to="/directory"
              className="flex items-center gap-1 text-sm font-semibold"
              style={{ color:"#0D9488" }}
              onMouseEnter={e => e.currentTarget.style.color="#0F2A4A"}
              onMouseLeave={e => e.currentTarget.style.color="#0D9488"}>
              {t("common.viewAll")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map((unit, i) => {
              const color = getDomainColor(unit.domain);
              return (
                <motion.div key={unit.id} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }}>
                  <Link to={`/units/${unit.slug}`}
                    className="block p-5 rounded-xl bg-white hover:shadow-lg transition-all hover:-translate-y-0.5 group h-full"
                    style={{ border:"1px solid #e2e8f0", borderLeft:`3px solid ${color.bg}` }}>
                    <div className="flex items-start justify-between mb-3">
                      <DomainBadge domain={unit.domain} tier={unit.tier} />
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <h3 className={`font-semibold text-sm mb-1 line-clamp-2 leading-snug ${am?"font-ethiopic":""}`} style={{ color:"#1E293B" }}>
                      {getName(unit, lang)}
                    </h3>
                    {lang !== "am" && (
                      <p className="text-xs text-muted-foreground font-ethiopic line-clamp-1">{unit.nameAm}</p>
                    )}
                    {unit.mandateEn && (
                      <p className={`text-xs text-muted-foreground mt-2 line-clamp-2 ${am?"font-ethiopic":""}`}>
                        {lang==="am" ? unit.mandateAm : unit.mandateEn}
                      </p>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Contact CTA banner ── */}
        <section>
          <div className="rounded-2xl overflow-hidden relative"
            style={{ background:"linear-gradient(135deg,#0F2A4A 0%,#0d2440 60%,#0a1f38 100%)" }}>
            <div className="absolute inset-0 opacity-20"
              style={{ background:"radial-gradient(ellipse at 20% 50%,#0D9488,transparent 55%),radial-gradient(ellipse at 85% 30%,#D97706,transparent 50%)" }} />
            <div className="relative px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className={`text-2xl font-bold text-white mb-2 ${am?"font-ethiopic":""}`}>
                  {am?"ኢቴአ ያናግሩን":"Get in Touch with ETA"}
                </h3>
                <p className={`text-sm max-w-md ${am?"font-ethiopic":""}`} style={{ color:"rgba(255,255,255,0.65)" }}>
                  {am
                    ? "ስለ ደንቦች፣ ፈቃዶች፣ ወይም አጠቃላይ መረጃ ለማግኘት ቢሮዎቻችን ወይም ድሬ ቢሮ ያናግሩን።"
                    : "For inquiries on regulations, licensing, or general information, contact our offices or regional branches."}
                </p>
                <div className="flex flex-wrap gap-4 mt-4">
                  <a href="tel:+251587716770" className="flex items-center gap-2 text-sm" style={{ color:"#5EEAD4" }}>
                    <Phone className="h-4 w-4" /> +251-587716770
                  </a>
                  <a href="mailto:info@eta.gov.et" className="flex items-center gap-2 text-sm" style={{ color:"#5EEAD4" }}>
                    <Mail className="h-4 w-4" /> info@eta.gov.et
                  </a>
                </div>
              </div>
              <div className="flex gap-3 shrink-0">
                <Link to="/contact"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all"
                  style={{ backgroundColor:"#D97706", color:"#fff" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor="#B45309"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor="#D97706"}>
                  {am?"ያናግሩን":"Contact Us"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/faq"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all"
                  style={{ backgroundColor:"rgba(255,255,255,0.1)", color:"#fff", border:"1px solid rgba(255,255,255,0.2)" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.18)"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor="rgba(255,255,255,0.1)"}>
                  {am?"ተደጋጋሚ ጥያቄዎች":"FAQ"}
                </Link>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
