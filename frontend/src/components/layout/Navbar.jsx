import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, Menu, X, LogIn, LogOut, Bell,
  Search, Settings, User, HelpCircle,
  Building2, Eye, MessageSquare, Users, Network,
  Zap, Factory, Newspaper, Calendar, Briefcase,
  BookOpen, FileText, BarChart2, FolderOpen,
  Images, Grid3x3,
} from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

// ─── Dropdown data ──────────────────────────────────────────
const ABOUT_LINKS = [
  { to:"/about",               icon:Building2,    labelEn:"Overview",                  labelAm:"አጠቃላይ እይታ",         descEn:"ETA's mandate & background",        descAm:"ኢቴአ — አቋቋምና ዳራ",         accent:"#0D9488" },
  { to:"/about/vision-mission",icon:Eye,          labelEn:"Vision & Mission",          labelAm:"ራዕይ፣ ተልዕኮ እና እሴቶች", descEn:"What we aim for and how we operate",descAm:"ወደፊት ያለን ራዕይ",             accent:"#0D9488" },
  { to:"/about/dg-message",    icon:MessageSquare,labelEn:"DG's Message",              labelAm:"የዋና ዳይሬክተር መልዕክት",   descEn:"Message from Dr. Belete Molla",    descAm:"ከዶ/ር በለጠ ሞላ",             accent:"#D97706" },
  { to:"/about/leadership",    icon:Users,        labelEn:"Leadership",                labelAm:"አመራሩ",                descEn:"Executive team & senior officers", descAm:"ሥራ አስፈጻሚ ቡድን",             accent:"#0D9488" },
  { to:"/about/structure",     icon:Network,      labelEn:"Org Structure",             labelAm:"ድርጅታዊ መዋቅር",        descEn:"7-tier org chart",                 descAm:"7 ደረጃዎች ያሉት ቻርት",          accent:"#0D9488" },
];
const SERVICE_LINKS = [
  { to:"/services/radiation-nuclear", icon:Zap,    labelEn:"Radiation & Nuclear", labelAm:"ጨረራ እና ኒውክሌር",descEn:"Licensing, regulatory control",    descAm:"ፈቃድ አሰጣጥ፣ ቁጥጥር",       accent:"#0D9488" },
  { to:"/services/industrial",        icon:Factory,labelEn:"Industrial Sector",   labelAm:"ኢንዱስትሪ ዘርፍ",   descEn:"Industrial licensing & standards", descAm:"ፈቃድ አሰጣጥ፣ ደህንነት ደረጃዎች", accent:"#D97706" },
];
const NEWS_LINKS = [
  { to:"/news/latest",   icon:Newspaper, labelEn:"Latest News",          labelAm:"አዳዲስ ዜናዎች",      descEn:"Recent announcements",        descAm:"የቅርብ ጊዜ ማስታወቂያዎች", accent:"#0D9488" },
  { to:"/news/events",   icon:Calendar,  labelEn:"Upcoming Events",      labelAm:"መጪ ዝግጅቶች",       descEn:"Workshops & conferences",     descAm:"ወርክሾፖች፣ ጉባኤዎች",     accent:"#D97706" },
  { to:"/news/vacancies",icon:Briefcase, labelEn:"Vacancy Announcements",labelAm:"የቅጥር ማስታወቂያዎች",  descEn:"Open positions at ETA",       descAm:"ክፍት ቦታዎች",           accent:"#0D9488" },
];
const RESOURCES_LINKS = [
  { to:"/resources/publications",icon:BookOpen,  labelEn:"Publications",          labelAm:"ህትመቶች",     descEn:"Reports & official PDFs",    descAm:"አመታዊ ሪፖርቶች",    accent:"#0D9488" },
  { to:"/resources/regulations", icon:FileText,  labelEn:"Regulations & Standards",labelAm:"ደንቦች",      descEn:"National regulations",       descAm:"ብሔራዊ ደንቦች",      accent:"#0D9488" },
  { to:"/resources/reports",     icon:BarChart2, labelEn:"Reports",               labelAm:"ሪፖርቶች",     descEn:"Inspection & compliance",    descAm:"ኢንስፔክሽን ሪፖርቶች",  accent:"#D97706" },
  { to:"/resources/other",       icon:FolderOpen,labelEn:"Other Resources",       labelAm:"ሌሎቹ ሀብቶች",  descEn:"Forms & guidelines",         descAm:"ቅጾች፣ መመሪያዎች",    accent:"#0D9488" },
];

// Simple links shown directly in nav bar
const SIMPLE_NAV = [
  { to:"/org-chart", keyEn:"Org Chart",  keyAm:"ቻርት"   },
  { to:"/directory", keyEn:"Directory",  keyAm:"ማውጫ"   },
  { to:"/gallery",   keyEn:"Gallery",    keyAm:"ምስሎች"  },
  { to:"/faq",       keyEn:"FAQ",        keyAm:"FAQ"    },
  { to:"/contact",   keyEn:"Contact",    keyAm:"ያናግሩን" },
];

// ─── NavDropdown ────────────────────────────────────────────
function NavDropdown({ label, links, currentPath, accentColor, headerLabel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const isActive = links.some(l => currentPath === l.to || (l.to !== "/" && currentPath.startsWith(l.to)));

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className={cn(
          "flex items-center gap-0.5 px-2 py-1.5 rounded-md text-[11px] font-semibold transition-all whitespace-nowrap",
          isActive ? "text-[#5EEAD4]" : "text-white/80 hover:text-white hover:bg-white/8"
        )}
        style={isActive ? { backgroundColor:"rgba(13,148,136,0.18)" } : {}}
      >
        {label}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.16 }}>
          <ChevronDown className="h-3 w-3 ml-0.5 opacity-70" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:-6, scale:0.97 }}
            animate={{ opacity:1, y:0,  scale:1   }}
            exit={{   opacity:0, y:-6,  scale:0.97}}
            transition={{ duration:0.13 }}
            className="absolute left-0 top-full mt-1 z-50 rounded-2xl shadow-2xl overflow-hidden"
            style={{
              width: links.length > 3 ? 280 : 260,
              backgroundColor:"#0A1628",
              border:`1px solid ${accentColor}35`,
            }}
          >
            {/* Header */}
            <div className="px-3.5 py-2 border-b"
              style={{ borderColor:`${accentColor}20`, background:`linear-gradient(135deg,${accentColor}12,transparent)` }}>
              <p className={`text-[10px] font-bold uppercase tracking-widest ${am?"font-ethiopic":""}`} style={{ color:accentColor }}>
                {headerLabel}
              </p>
            </div>

            {/* Items */}
            <div className="p-1">
              {links.map(({ to, icon:Icon, labelEn, labelAm:labelAmL, descEn, descAm, accent }) => {
                const c = accent || accentColor;
                const active = currentPath === to || (to !== "/" && currentPath.startsWith(to));
                return (
                  <Link key={to} to={to} onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-all"
                    style={{ background: active ? `${c}18` : "transparent" }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = active ? `${c}18` : "transparent"; }}
                  >
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: active ? `${c}28` : "rgba(255,255,255,0.07)" }}>
                      <Icon className="h-3.5 w-3.5" style={{ color: active ? c : "rgba(255,255,255,0.45)" }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-[12px] font-semibold leading-tight ${am?"font-ethiopic":""}`}
                        style={{ color: active ? c : "rgba(255,255,255,0.9)" }}>
                        {am ? labelAmL : labelEn}
                      </p>
                      <p className={`text-[10px] mt-0.5 leading-snug truncate ${am?"font-ethiopic":""}`}
                        style={{ color:"rgba(255,255,255,0.35)" }}>
                        {am ? descAm : descEn}
                      </p>
                    </div>
                    {active && <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background:c }} />}
                  </Link>
                );
              })}
            </div>

            {/* Footer hint */}
            <div className="px-3.5 py-1.5 border-t" style={{ borderColor:`${accentColor}15` }}>
              <p className="text-[9px]" style={{ color:"rgba(255,255,255,0.22)" }}>
                {am ? "ሁሉም ገጾች ሁለት ቋንቋ ያሉ" : "All pages bilingual — EN | አማ"}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Notification Bell ──────────────────────────────────────
function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const NOTES = [
    { id:1, color:"#0D9488", titleEn:"New inspection scheduled",    titleAm:"አዲስ ኢንስፔክሽን ተይዟል", time:"2m ago" },
    { id:2, color:"#D97706", titleEn:"License application pending", titleAm:"ፈቃድ ማመልከቻ ይጠብቃል",  time:"1h ago" },
    { id:3, color:"#DC2626", titleEn:"Q4 report due in 3 days",     titleAm:"Q4 ሪፖርት ቀኑ ቀርቧል",   time:"3h ago" },
  ];

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="relative p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors">
        <Bell className="h-4 w-4" />
        <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full" style={{ backgroundColor:"#DC2626" }} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:-6, scale:0.97 }}
            animate={{ opacity:1, y:0,  scale:1   }}
            exit={{   opacity:0, y:-6,  scale:0.97}}
            transition={{ duration:0.13 }}
            className="absolute right-0 top-full mt-1 w-72 rounded-2xl shadow-2xl z-50 overflow-hidden"
            style={{ backgroundColor:"#0A1628", border:"1px solid rgba(13,148,136,0.3)" }}
          >
            <div className="px-4 py-2.5 border-b flex items-center justify-between"
              style={{ borderColor:"rgba(13,148,136,0.2)", background:"rgba(13,148,136,0.1)" }}>
              <p className="text-xs font-bold text-white">{am?"ማሳወቂያዎች":"Notifications"}</p>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold text-white"
                style={{ backgroundColor:"#DC2626" }}>{NOTES.length}</span>
            </div>
            <div className="p-1.5 space-y-0.5">
              {NOTES.map(n => (
                <div key={n.id} className="flex items-start gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors"
                  onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,0.06)"}
                  onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                  <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor:n.color }} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-medium text-white/90 leading-snug ${am?"font-ethiopic":""}`}>
                      {am ? n.titleAm : n.titleEn}
                    </p>
                    <p className="text-[10px] mt-0.5" style={{ color:"rgba(255,255,255,0.35)" }}>{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-2 border-t" style={{ borderColor:"rgba(255,255,255,0.08)" }}>
              <button className="text-[11px] font-semibold w-full text-center transition-colors"
                style={{ color:"#0D9488" }}
                onMouseEnter={e => e.currentTarget.style.color="#fff"}
                onMouseLeave={e => e.currentTarget.style.color="#0D9488"}>
                {am?"ሁሉንም ይመልከቱ":"View all"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Navbar ────────────────────────────────────────────
export default function Navbar({ onSearchOpen }) {
  const { t, i18n }      = useTranslation();
  const { user, logout, hasRole } = useAuth();
const isAdminUser = hasRole("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "ADMIN");
  const location         = useLocation();
  const navigate         = useNavigate();
  const am               = i18n.language === "am";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashOpen,   setDashOpen]   = useState(false);
  const dashRef = useRef(null);

  const toggleLang   = () => i18n.changeLanguage(am ? "en" : "am");
  const handleLogout = () => { logout(); navigate("/login"); setMobileOpen(false); setDashOpen(false); };

  useEffect(() => {
    const fn = e => { if (dashRef.current && !dashRef.current.contains(e.target)) setDashOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const MOBILE_LINKS = [
    { to:"/",                          label: am?"መነሻ":"Home",                   section:null },
    { to:"/about",                     label: am?"ስለ ኢቴአ — አጠቃላይ":"About — Overview",    section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/vision-mission",      label: am?"ራዕይ፣ ተልዕኮ":"Vision & Mission",          section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/dg-message",          label: am?"የዋና ዳይሬክተር":"DG Message",               section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/leadership",          label: am?"አመራሩ":"Leadership",                     section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/structure",           label: am?"ድርጅታዊ መዋቅር":"Org Structure",           section:am?"ስለ ኢቴአ":"About" },
    { to:"/services/radiation-nuclear",label: am?"ጨረራ እና ኒውክሌር":"Radiation & Nuclear",   section:am?"አገልግሎቶች":"Services" },
    { to:"/services/industrial",       label: am?"ኢንዱስትሪ ዘርፍ":"Industrial Sector",       section:am?"አገልግሎቶች":"Services" },
    { to:"/news/latest",               label: am?"አዳዲስ ዜናዎች":"Latest News",              section:am?"ዜናዎች":"News" },
    { to:"/news/events",               label: am?"ዝግጅቶች":"Events",                        section:am?"ዜናዎች":"News" },
    { to:"/news/vacancies",            label: am?"ክፍት ቦታዎች":"Vacancies",                 section:am?"ዜናዎች":"News" },
    { to:"/resources/publications",    label: am?"ህትመቶች":"Publications",                 section:am?"ሀብቶች":"Resources" },
    { to:"/resources/regulations",     label: am?"ደንቦች":"Regulations",                    section:am?"ሀብቶች":"Resources" },
    { to:"/resources/reports",         label: am?"ሪፖርቶች":"Reports",                       section:am?"ሀብቶች":"Resources" },
    { to:"/resources/other",           label: am?"ሌሎቹ ሀብቶች":"Other Resources",           section:am?"ሀብቶች":"Resources" },
    { to:"/org-chart",                 label: am?"ድርጅት ቻርት":"Org Chart",                  section:null },
    { to:"/directory",                 label: am?"ማውጫ":"Directory",                        section:null },
    { to:"/gallery",                   label: am?"ምስሎች":"Gallery",                          section:null },
    { to:"/faq",                       label: "FAQ",                                         section:null },
    { to:"/contact",                   label: am?"ያናግሩን":"Contact",                        section:null },
  ];

  return (
    <>
      {/* ══ Top bar ════════════════════════════════════════ */}
      <header
        className="sticky top-0 z-50 w-full"
        style={{
          background: "linear-gradient(90deg,#0F2A4A 0%,#0d2440 100%)",
          borderBottom: "1px solid rgba(13,148,136,0.2)",
          boxShadow: "0 2px 16px rgba(0,0,0,0.35)",
        }}
      >
        {/* Teal bottom accent line */}
        <div className="absolute bottom-0 left-0 w-full h-[2px]"
          style={{ background:"linear-gradient(90deg,transparent,#0D9488 25%,#5EEAD4 50%,#0D9488 75%,transparent)" }} />

        <div className="mx-auto flex h-11 max-w-screen-2xl items-center gap-1.5 px-3 md:px-4">

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-1.5 rounded-lg text-white/70 hover:bg-white/10 transition-colors mr-1"
            onClick={() => setMobileOpen(o => !o)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5 text-white" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* ── ETA Logo + name ── */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group select-none" aria-label="ETA Home">
            <div className="rounded-lg overflow-hidden transition-transform duration-200 group-hover:scale-105 shrink-0"
              style={{ padding:"2px", background:"linear-gradient(135deg,#0D9488,#5EEAD4,#D97706)" }}>
              <div className="rounded-md" style={{ background:"#0F2A4A", padding:"1px" }}>
                <ETALogo size="sm" showText={false} invert={true} />
              </div>
            </div>
            <div className="hidden lg:flex flex-col leading-none">
              <span className="font-ethiopic font-semibold text-[9px]" style={{ color:"#5EEAD4" }}>
                የኢትዮጵያ ቴክኖሎጂ ባለስልጣን
              </span>
              <span className="font-bold text-[10px] tracking-wide text-white">
                Ethiopian Technology Authority
              </span>
            </div>
            <span className="hidden md:block lg:hidden font-bold text-xs text-white">ETA</span>
          </Link>

          {/* ── Desktop nav ── */}
          <nav className="hidden md:flex items-center gap-0.5 ml-1 flex-1 min-w-0">
            {/* Home */}
            <Link to="/"
              className={cn(
                "px-2 py-1.5 rounded-md text-[11px] font-semibold transition-all whitespace-nowrap",
                location.pathname === "/" ? "text-[#5EEAD4]" : "text-white/80 hover:text-white hover:bg-white/8"
              )}
              style={location.pathname === "/" ? { backgroundColor:"rgba(13,148,136,0.18)" } : {}}
            >
              {am ? "መነሻ" : "Home"}
            </Link>

            {/* Dropdowns */}
            <NavDropdown
              label={am?"ስለ ኢቴአ":"About"}
              links={ABOUT_LINKS}
              currentPath={location.pathname}
              accentColor="#0D9488"
              headerLabel={am?"ስለ ኢቴአ — ክፍሎች":"About ETA"}
            />
            <NavDropdown
              label={am?"አገልግሎቶች":"Services"}
              links={SERVICE_LINKS}
              currentPath={location.pathname}
              accentColor="#D97706"
              headerLabel={am?"አገልግሎቶቻችን":"Our Services"}
            />
            <NavDropdown
              label={am?"ዜናዎች":"News"}
              links={NEWS_LINKS}
              currentPath={location.pathname}
              accentColor="#0D9488"
              headerLabel={am?"ዜናዎችና ማስታወቂያዎች":"News & Events"}
            />
            <NavDropdown
              label={am?"ሀብቶች":"Resources"}
              links={RESOURCES_LINKS}
              currentPath={location.pathname}
              accentColor="#0D9488"
              headerLabel={am?"ሀብቶች — ሰነዶች":"Resources"}
            />

            {/* Simple links */}
            {SIMPLE_NAV.map(({ to, keyEn, keyAm }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link key={to} to={to}
                  className={cn(
                    "px-2 py-1.5 rounded-md text-[11px] font-semibold transition-all whitespace-nowrap",
                    active ? "text-[#5EEAD4]" : "text-white/80 hover:text-white hover:bg-white/8"
                  )}
                  style={active ? { backgroundColor:"rgba(13,148,136,0.18)" } : {}}
                >
                  {am ? keyAm : keyEn}
                </Link>
              );
            })}

            {/* ── 3-line quick menu ── */}
            <div ref={dashRef} className="relative ml-0.5">
              <button
                onClick={() => setDashOpen(o => !o)}
                className="flex flex-col items-center justify-center gap-[3px] p-2 rounded-lg hover:bg-white/10 transition-colors"
                title={am?"ፈጣን ምናሌ":"Quick menu"}
              >
                <span className="block h-[2px] w-[14px] rounded-full bg-white/60" />
                <span className="block h-[2px] w-[14px] rounded-full bg-white/60" />
                <span className="block h-[2px] w-[14px] rounded-full bg-white/60" />
              </button>

              <AnimatePresence>
                {dashOpen && (
                  <motion.div
                    initial={{ opacity:0, y:-6, scale:0.97 }}
                    animate={{ opacity:1, y:0,  scale:1   }}
                    exit={{   opacity:0, y:-6,  scale:0.97}}
                    transition={{ duration:0.13 }}
                    className="absolute right-0 top-full mt-1 w-60 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    style={{ backgroundColor:"#0A1628", border:"1px solid rgba(13,148,136,0.3)" }}
                  >
                    <div className="px-3.5 py-2 border-b" style={{ borderColor:"rgba(13,148,136,0.2)", background:"rgba(13,148,136,0.1)" }}>
                      <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color:"#0D9488" }}>
                        {am?"ፈጣን ምናሌ":"Quick Menu"}
                      </p>
                    </div>
                    <div className="p-1 space-y-0.5">
                      {/* Search */}
                      <button onClick={() => { setDashOpen(false); onSearchOpen?.(); }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors hover:bg-white/8">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background:"rgba(13,148,136,0.2)" }}>
                          <Search className="h-3.5 w-3.5" style={{ color:"#0D9488" }} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{am?"ፈልግ":"Search"}</p>
                          <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.35)" }}>Ctrl+K</p>
                        </div>
                      </button>
                      {/* Language */}
                      <button onClick={() => { toggleLang(); setDashOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors hover:bg-white/8">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background:"rgba(217,119,6,0.2)" }}>
                          <span className="text-xs font-black" style={{ color:"#D97706" }}>Aa</span>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-white">{am?"ቋንቋ ቀይር":"Switch Language"}</p>
                          <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.35)" }}>{am?"→ English":"→ አማርኛ"}</p>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background:"rgba(217,119,6,0.2)", color:"#D97706" }}>
                          {am?"EN":"አማ"}
                        </span>
                      </button>
                      {/* FAQ */}
                      <Link to="/faq" onClick={() => setDashOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-colors hover:bg-white/8">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background:"rgba(13,148,136,0.2)" }}>
                          <HelpCircle className="h-3.5 w-3.5" style={{ color:"#0D9488" }} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{am?"ተደጋጋሚ ጥያቄዎች":"FAQ"}</p>
                          <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.35)" }}>{am?"ጥያቄዎችና መልሶች":"Frequently asked questions"}</p>
                        </div>
                      </Link>
                      <div className="h-px mx-2 my-0.5" style={{ background:"rgba(255,255,255,0.08)" }} />
                      {/* Login / User */}
                      {user ? (
                        <>
                          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl" style={{ background:"rgba(13,148,136,0.1)" }}>
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0" style={{ background:"#0D9488" }}>
                              {(user.nameEn||"U")[0]}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-white truncate">{user.nameEn}</p>
                              <p className="text-[10px] truncate" style={{ color:"#0D9488" }}>{user.role}</p>
                            </div>
                          </div>
                          <button onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors hover:bg-red-500/10"
                            style={{ color:"#f87171" }}>
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background:"rgba(248,113,113,0.1)" }}>
                              <LogOut className="h-3.5 w-3.5 text-red-400" />
                            </div>
                            <span className="text-xs font-semibold">{am?"ውጣ":"Logout"}</span>
                          </button>
                        </>
                      ) : (
                        <Link to="/login" onClick={() => setDashOpen(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl transition-colors hover:bg-white/8">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background:"rgba(217,119,6,0.2)" }}>
                            <LogIn className="h-3.5 w-3.5" style={{ color:"#D97706" }} />
                          </div>
                          <div>
                            <p className="text-xs font-bold" style={{ color:"#D97706" }}>{am?"ስግባ":"Login"}</p>
                            <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.35)" }}>{am?"ወደ ሒሳብዎ ይግቡ":"Sign in to your account"}</p>
                          </div>
                        </Link>
                      )}
                    </div>
                    <div className="px-3.5 py-1.5 border-t" style={{ borderColor:"rgba(13,148,136,0.15)" }}>
                      <p className="text-[9px]" style={{ color:"rgba(255,255,255,0.22)" }}>Ethiopian Technology Authority</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* ── Right controls ── */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Search button */}
            <button onClick={() => onSearchOpen?.()}
              className="hidden md:flex p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              title="Search (Ctrl+K)">
              <Search className="h-4 w-4" />
            </button>

            {/* Notifications */}
            <NotificationBell />

            {/* EN | አማ */}
            <button onClick={toggleLang}
              className="flex items-center gap-0.5 px-2 py-1 rounded-full text-[11px] font-bold transition-all"
              style={{ border:"1.5px solid rgba(217,119,6,0.55)", background:"rgba(217,119,6,0.1)", color:"#D97706" }}
              onMouseEnter={e => { e.currentTarget.style.background="#D97706"; e.currentTarget.style.color="#0F2A4A"; }}
              onMouseLeave={e => { e.currentTarget.style.background="rgba(217,119,6,0.1)"; e.currentTarget.style.color="#D97706"; }}
            >
              <span style={{ opacity: !am ? 1 : 0.4 }}>EN</span>
              <span className="opacity-25 mx-0.5">|</span>
              <span className="font-ethiopic" style={{ opacity: am ? 1 : 0.4 }}>አማ</span>
            </button>

            {/* User / Login */}
            {user ? (
              <div className="relative group shrink-0">
                <button className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors">
                  <div className="h-6 w-6 rounded-full overflow-hidden flex items-center justify-center text-[10px] font-black text-white ring-1 ring-[#0D9488]/50"
                    style={{ background:"linear-gradient(135deg,#0D9488,#0a7a70)" }}>
                    {user.avatarUrl
                      ? <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                      : (user.nameEn||"U")[0]}
                  </div>
                  <ChevronDown className="h-3 w-3 text-white/40 hidden md:block" />
                </button>
                {/* Profile dropdown */}
                <div className="absolute right-0 top-full mt-1 w-48 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden"
                  style={{ backgroundColor:"#0A1628", border:"1px solid rgba(13,148,136,0.3)" }}>
                  <div className="px-4 py-3 border-b" style={{ borderColor:"rgba(13,148,136,0.2)", background:"rgba(13,148,136,0.1)" }}>
                    <p className="text-xs font-bold text-white truncate">{user.nameEn}</p>
                    <p className="text-[10px] truncate" style={{ color:"#5EEAD4" }}>{user.role}</p>
                  </div>
                  <div className="p-1.5">
                    <Link to="/profile" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                      <User className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"መገለጫዬ":"My Profile"}
                    </Link>
                    <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                      <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"ዳሽቦርዴ":"Dashboard"}
                    </Link>
                    {isAdminUser && (
                      <>
                        <Link to="/admin/users" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                          <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"ተጠቃሚዎች":"Users"}
                        </Link>
                        <Link to="/admin/roles" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                          <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"ሚናዎች እና ፈቃዶች":"Roles & Permissions"}
                        </Link>
                        <Link to="/admin/employees" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                          <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"ሠራተኞች":"Employees"}
                        </Link>
                        <Link to="/admin/content" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                          <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"ይዘት (CMS)":"Content (CMS)"}
                        </Link>
                        <Link to="/admin/departments" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                          <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"መምሪያዎች":"Departments"}
                        </Link>
                        <Link to="/settings" className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-white/75 hover:text-white hover:bg-white/8 transition-colors">
                          <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {am?"ቅንብሮች":"Settings"}
                        </Link>
                      </>
                    )}
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-left text-red-400/80 hover:text-red-300 hover:bg-red-500/10 transition-colors">
                      <LogOut className="h-3.5 w-3.5" /> {am?"ውጣ":"Logout"}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link to="/login"
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                style={{ background:"linear-gradient(135deg,#D97706,#b45309)", color:"#fff" }}
                onMouseEnter={e => e.currentTarget.style.opacity="0.85"}
                onMouseLeave={e => e.currentTarget.style.opacity="1"}
              >
                <LogIn className="h-3.5 w-3.5" />
                {am?"ስግባ":"Login"}
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ══ Mobile Drawer ══════════════════════════════════ */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x:"-100%" }} animate={{ x:0 }} exit={{ x:"-100%" }}
              transition={{ type:"tween", duration:0.22 }}
              className="fixed left-0 top-0 z-50 h-full w-72 flex flex-col md:hidden overflow-y-auto"
              style={{ background:"linear-gradient(180deg,#0F2A4A 0%,#0a1f38 100%)" }}
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-4 py-3 border-b"
                style={{ borderColor:"rgba(13,148,136,0.25)" }}>
                <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
                  <ETALogo size="sm" invert={true} showText={false} />
                  <div className="flex flex-col">
                    <span className="text-[9px] font-ethiopic" style={{ color:"#5EEAD4" }}>የኢትዮጵያ ቴክኖሎጂ ባለስልጣን</span>
                    <span className="text-[10px] font-bold text-white">Ethiopian Technology Authority</span>
                  </div>
                </Link>
                <div className="flex items-center gap-1.5">
                  <button onClick={toggleLang}
                    className="px-2 py-0.5 rounded-full text-[11px] font-bold border"
                    style={{ borderColor:"#D97706", color:"#D97706" }}>
                    {am?"EN":"አማ"}
                  </button>
                  <button onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-lg text-white/60 hover:bg-white/10 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Drawer links */}
              <div className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                {(() => {
                  const sections = [];
                  const seen = new Set();
                  MOBILE_LINKS.forEach(link => {
                    if (link.section && !seen.has(link.section)) {
                      seen.add(link.section);
                      sections.push({ type:"header", label:link.section });
                    }
                    sections.push({ type:"link", ...link });
                  });
                  return sections.map((item, i) => {
                    if (item.type === "header") return (
                      <p key={`h-${i}`} className={`px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest ${am?"font-ethiopic":""}`}
                        style={{ color:"rgba(13,148,136,0.8)" }}>{item.label}</p>
                    );
                    const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
                    return (
                      <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)}
                        className={cn("flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all", item.section?"pl-6":"", am?"font-ethiopic":"")}
                        style={active?{background:"rgba(13,148,136,0.2)",color:"#5EEAD4",fontWeight:700}:{color:"rgba(255,255,255,0.72)"}}
                        onMouseEnter={e => { if (!active) e.currentTarget.style.background="rgba(255,255,255,0.07)"; }}
                        onMouseLeave={e => { if (!active) e.currentTarget.style.background="transparent"; }}
                      >{item.label}</Link>
                    );
                  });
                })()}
              </div>

              {/* Drawer footer */}
              <div className="p-3 border-t" style={{ borderColor:"rgba(255,255,255,0.08)" }}>
                {user ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl" style={{ background:"rgba(13,148,136,0.1)" }}>
                      <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0"
                        style={{ background:"linear-gradient(135deg,#0D9488,#0a7a70)" }}>
                        {(user.nameEn||"U")[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{user.nameEn}</p>
                        <p className="text-[10px] truncate" style={{ color:"#5EEAD4" }}>{user.role}</p>
                      </div>
                    </div>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-left transition-colors"
                      style={{ color:"#f87171" }}
                      onMouseEnter={e => e.currentTarget.style.background="rgba(248,113,113,0.1)"}
                      onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                      <LogOut className="h-4 w-4" /> {am?"ውጣ":"Logout"}
                    </button>
                  </div>
                ) : (
                  <Link to="/login" onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold w-full"
                    style={{ background:"linear-gradient(135deg,#D97706,#b45309)", color:"#fff" }}>
                    <LogIn className="h-4 w-4" />
                    {am?"ስግባ":"Login"}
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
