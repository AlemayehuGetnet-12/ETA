import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, LogOut, ChevronDown, Menu, X, LogIn,
  HelpCircle, Building2, Eye, MessageSquare, Users, Network,
  Zap, Factory, Newspaper, Calendar, Briefcase,
  BookOpen, FileText, BarChart2, FolderOpen,
} from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const ABOUT_LINKS = [
  { to:"/about",               icon:Building2,    labelEn:"Overview",                 labelAm:"አጠቃላይ እይታ",        descEn:"ETA's establishment, mandate & background",   descAm:"ኢቴአ — አቋቋምና ዳራ",         accent:"#0D9488" },
  { to:"/about/vision-mission",icon:Eye,          labelEn:"Vision, Mission & Values", labelAm:"ራዕይ፣ ተልዕኮ እና እሴቶች",descEn:"What we aim for and how we operate",          descAm:"ወደፊት ያለን ራዕይ",             accent:"#0D9488" },
  { to:"/about/dg-message",    icon:MessageSquare,labelEn:"Director General's Message",labelAm:"የዋና ዳይሬክተር መልዕክት", descEn:"A message from Dr. Belete Molla",             descAm:"ከዶ/ር በለጠ ሞላ — ዋና ዳይሬክተር",accent:"#0D9488" },
  { to:"/about/leadership",    icon:Users,        labelEn:"Leadership",               labelAm:"አመራሩ",               descEn:"Executive team and senior officers",          descAm:"ሥራ አስፈጻሚ ቡድን",             accent:"#0D9488" },
  { to:"/about/structure",     icon:Network,      labelEn:"Organizational Structure", labelAm:"ድርጅታዊ መዋቅር",       descEn:"Full 7-tier org chart",                       descAm:"7 ተዋረዳዊ ደረጃዎች ያሉት ቻርት",   accent:"#0D9488" },
];
const SERVICE_LINKS = [
  { to:"/services/radiation-nuclear",icon:Zap,    labelEn:"Radiation & Nuclear Sector",labelAm:"ጨረራ እና ኒውክሌር ዘርፍ",descEn:"Licensing, regulatory control, inspection",   descAm:"ፈቃድ አሰጣጥ፣ ቁጥጥር",          accent:"#0D9488" },
  { to:"/services/industrial",       icon:Factory,labelEn:"Industrial Sector",         labelAm:"ኢንዱስትሪ ዘርፍ",       descEn:"Industrial licensing, safety standards",      descAm:"ፈቃድ አሰጣጥ፣ ደህንነት ደረጃዎች",    accent:"#D97706" },
];
const NEWS_LINKS = [
  { to:"/news/latest",   icon:Newspaper,labelEn:"Latest News",         labelAm:"አዳዲስ ዜናዎች",      descEn:"Recent announcements",                      descAm:"የቅርብ ጊዜ ማስታወቂያዎች",          accent:"#0D9488" },
  { to:"/news/events",   icon:Calendar, labelEn:"Upcoming Events",     labelAm:"መጪ ዝግጅቶች",       descEn:"Workshops and conferences",                 descAm:"ወርክሾፖች፣ ጉባኤዎች",              accent:"#D97706" },
  { to:"/news/vacancies",icon:Briefcase,labelEn:"Vacancy Announcements",labelAm:"የቅጥር ማስታወቂያዎች", descEn:"Open positions at ETA",                     descAm:"ክፍት ቦታዎች",                    accent:"#0F2A4A" },
];
const RESOURCES_LINKS = [
  { to:"/resources/publications",icon:BookOpen,  labelEn:"Publications",        labelAm:"ህትመቶች",       descEn:"Reports, guidelines and official PDFs",     descAm:"አመታዊ ሪፖርቶች፣ ፒዲኤፎች",   accent:"#0D9488" },
  { to:"/resources/regulations", icon:FileText,  labelEn:"Regulations & Standards",labelAm:"ደንቦች",     descEn:"National technology regulations",           descAm:"ብሔራዊ ደንቦችና ደረጃዎች",    accent:"#0F2A4A" },
  { to:"/resources/reports",     icon:BarChart2, labelEn:"Reports",             labelAm:"ሪፖርቶች",      descEn:"Inspection and compliance reports",         descAm:"ኢንስፔክሽን ሪፖርቶች",        accent:"#D97706" },
  { to:"/resources/other",       icon:FolderOpen,labelEn:"Other Resources",     labelAm:"ሌሎቹ ሀብቶች",  descEn:"Forms, guidelines and reference materials", descAm:"ቅጾች፣ መመሪያዎች",           accent:"#0D9488" },
];

function NavDropdown({ label, links, currentPath, accentColor, headerLabel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  useEffect(() => {
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const isActive = links.some(l => currentPath === l.to || (l.to !== "/" && currentPath.startsWith(l.to)));

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className={cn("flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all",
          isActive ? "bg-[#0D9488] text-white font-semibold" : "text-white/70 hover:text-white hover:bg-white/10")}
      >
        {label}
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}>
          <ChevronDown className="h-3 w-3" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:-6, scale:0.97 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:-6, scale:0.97 }}
            transition={{ duration:0.15 }}
            className="absolute left-0 top-full mt-2 w-72 rounded-2xl shadow-2xl z-50 overflow-hidden"
            style={{ backgroundColor:"#0F2A4A", border:`1px solid ${accentColor}50` }}
          >
            <div className="px-4 py-2.5 border-b" style={{ borderColor:`${accentColor}30`, backgroundColor:`${accentColor}18` }}>
              <p className={`text-[11px] font-bold uppercase tracking-widest ${am?"font-ethiopic":""}`} style={{ color:accentColor }}>
                {headerLabel}
              </p>
            </div>
            <div className="p-2">
              {links.map(({ to, icon:Icon, labelEn, labelAm, descEn, descAm, accent }) => {
                const c = accent || accentColor;
                const active = currentPath === to || (to !== "/" && currentPath.startsWith(to));
                return (
                  <Link key={to} to={to} onClick={() => setOpen(false)}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-xl transition-all"
                    style={{ backgroundColor: active ? `${c}22` : "transparent" }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor="rgba(255,255,255,0.08)"; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = active ? `${c}22` : "transparent"; }}
                  >
                    <div className="rounded-lg p-2 mt-0.5 shrink-0" style={{ backgroundColor: active ? `${c}35` : "rgba(255,255,255,0.08)" }}>
                      <Icon className="h-4 w-4" style={{ color: active ? c : "rgba(255,255,255,0.55)" }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold ${am?"font-ethiopic":""}`} style={{ color: active ? c : "#fff" }}>
                        {am ? labelAm : labelEn}
                      </p>
                      <p className={`text-xs mt-0.5 ${am?"font-ethiopic":""}`} style={{ color:"rgba(255,255,255,0.4)" }}>
                        {am ? descAm : descEn}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Navbar({ onSearchOpen }) {
  const { t, i18n }      = useTranslation();
  const { user, logout } = useAuth();
  const location         = useLocation();
  const navigate         = useNavigate();
  const am               = i18n.language === "am";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashOpen,   setDashOpen]   = useState(false);
  const dashRef = useRef(null);

  const toggleLang   = () => i18n.changeLanguage(am ? "en" : "am");
  const handleLogout = () => { logout(); navigate("/login"); setMobileOpen(false); setDashOpen(false); };

  useEffect(() => {
    const fn = (e) => { if (dashRef.current && !dashRef.current.contains(e.target)) setDashOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const MOBILE_LINKS = [
    { to:"/", label:t("nav.home"), section:null },
    { to:"/about",                label:am?"ስለ ኢቴአ — አጠቃላይ":"About — Overview",    section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/vision-mission", label:am?"ራዕይ፣ ተልዕኮ":"Vision & Mission",         section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/dg-message",     label:am?"የዋና ዳይሬክተር":"DG Message",              section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/leadership",     label:am?"አመራሩ":"Leadership",                    section:am?"ስለ ኢቴአ":"About" },
    { to:"/about/structure",      label:am?"ድርጅታዊ መዋቅር":"Org Structure",          section:am?"ስለ ኢቴአ":"About" },
    { to:"/services/radiation-nuclear",label:am?"ጨረራ እና ኒውክሌር":"Radiation & Nuclear",section:am?"አገልግሎቶች":"Services" },
    { to:"/services/industrial",  label:am?"ኢንዱስትሪ":"Industrial Sector",          section:am?"አገልግሎቶች":"Services" },
    { to:"/news/latest",          label:am?"አዳዲስ ዜናዎች":"Latest News",             section:am?"ዜናዎች":"News" },
    { to:"/news/events",          label:am?"ዝግጅቶች":"Events",                       section:am?"ዜናዎች":"News" },
    { to:"/news/vacancies",       label:am?"ክፍት ቦታዎች":"Vacancies",               section:am?"ዜናዎች":"News" },
    { to:"/resources/publications",label:am?"ህትመቶች":"Publications",               section:am?"ሀብቶች":"Resources" },
    { to:"/resources/regulations", label:am?"ደንቦች":"Regulations",                  section:am?"ሀብቶች":"Resources" },
    { to:"/resources/reports",    label:am?"ሪፖርቶች":"Reports",                      section:am?"ሀብቶች":"Resources" },
    { to:"/resources/other",      label:am?"ሌሎቹ ሀብቶች":"Other Resources",         section:am?"ሀብቶች":"Resources" },
    { to:"/org-chart",            label:t("nav.orgChart"),          section:null },
    { to:"/directory",            label:t("nav.directory"),         section:null },
    { to:"/regional-branches",    label:t("nav.regionalBranches"),  section:null },
    { to:"/gallery",              label:t("nav.gallery"),           section:null },
    { to:"/faq",                  label:t("nav.faq"),               section:null },
    { to:"/contact",              label:t("nav.contact"),           section:null },
  ];

  return (
    <>
      <header
        className="sticky top-0 z-50 w-full shadow-sm border-b"
        style={{ backgroundColor:"#0F2A4A", borderBottomColor:"rgba(13,148,136,0.4)" }}
      >
        <div className="absolute bottom-0 left-0 w-full h-[1.5px]" style={{ backgroundColor:"#0D9488" }} />

        <div className="mx-auto flex h-9 max-w-screen-xl items-center gap-1 px-2 md:px-4">

          {/* Mobile hamburger */}
          <button className="md:hidden p-1.5 rounded-lg text-white/80 hover:bg-white/10 transition-colors mr-1"
            onClick={() => setMobileOpen(o => !o)}>
            {mobileOpen ? <X className="h-5 w-5"/> : <Menu className="h-5 w-5"/>}
          </button>

          {/* Logo */}
          <div className="shrink-0">
            <ETALogo size="sm" invert={true} />
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0 ml-2">
            <Link to="/"
              className={cn("px-2 py-1 rounded-md text-xs font-medium transition-all",
                location.pathname === "/" ? "bg-[#0D9488] text-white font-semibold" : "text-white/70 hover:text-white hover:bg-white/10")}>
              {t("nav.home")}
            </Link>

            <NavDropdown label={am?"ስለ ኢቴአ":"About"} links={ABOUT_LINKS}
              currentPath={location.pathname} accentColor="#0D9488"
              headerLabel={am?"ስለ ኢቴአ — ክፍሎች":"About ETA — Sections"} />

            <NavDropdown label={am?"አገልግሎቶች":"Services"} links={SERVICE_LINKS}
              currentPath={location.pathname} accentColor="#D97706"
              headerLabel={am?"አገልግሎቶቻችን":"Our Services"} />

            <NavDropdown label={am?"ዜናዎች":"News & Announcements"} links={NEWS_LINKS}
              currentPath={location.pathname} accentColor="#0D9488"
              headerLabel={am?"ዜናዎችና ማስታወቂያዎች":"News & Announcements"} />

            <NavDropdown label={am?"ሀብቶች":"Resources"} links={RESOURCES_LINKS}
              currentPath={location.pathname} accentColor="#0D9488"
              headerLabel={am?"ሀብቶች — ሰነዶች":"Resources"} />

            <Link to="/gallery"
              className={cn("px-2 py-1 rounded-md text-xs font-medium transition-all",
                location.pathname.startsWith("/gallery") ? "bg-[#0D9488] text-white font-semibold" : "text-white/70 hover:text-white hover:bg-white/10")}>
              {t("nav.gallery")}
            </Link>
            <Link to="/faq"
              className={cn("px-2 py-1 rounded-md text-xs font-medium transition-all",
                location.pathname.startsWith("/faq") ? "bg-[#0D9488] text-white font-semibold" : "text-white/70 hover:text-white hover:bg-white/10")}>
              {t("nav.faq")}
            </Link>
            <Link to="/contact"
              className={cn("px-2 py-1 rounded-md text-xs font-medium transition-all",
                location.pathname.startsWith("/contact") ? "bg-[#0D9488] text-white font-semibold" : "text-white/70 hover:text-white hover:bg-white/10")}>
              {t("nav.contact")}
            </Link>

            {/* ── 3-line Dashboard dropdown — after Contact Us ── */}
            <div ref={dashRef} className="relative ml-1">
              <button
                onClick={() => setDashOpen(o => !o)}
                className="flex flex-col items-center justify-center gap-[3px] p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                title={am ? "ምናሌ" : "Quick menu"}
              >
                <span className="block h-[2px] w-4 rounded-full bg-white/70" />
                <span className="block h-[2px] w-4 rounded-full bg-white/70" />
                <span className="block h-[2px] w-4 rounded-full bg-white/70" />
              </button>

              <AnimatePresence>
                {dashOpen && (
                  <motion.div
                    initial={{ opacity:0, y:-6, scale:0.97 }}
                    animate={{ opacity:1, y:0, scale:1 }}
                    exit={{ opacity:0, y:-6, scale:0.97 }}
                    transition={{ duration:0.15 }}
                    className="absolute right-0 top-full mt-1.5 z-50 w-64 rounded-xl overflow-hidden shadow-2xl"
                    style={{ backgroundColor:"#0F2A4A", border:"1px solid rgba(13,148,136,0.3)" }}
                  >
                    <div className="px-4 py-2.5 border-b" style={{ borderColor:"rgba(13,148,136,0.2)", backgroundColor:"rgba(13,148,136,0.1)" }}>
                      <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color:"#0D9488" }}>
                        {am ? "ፈጣን ምናሌ" : "Quick Menu"}
                      </p>
                    </div>

                    <div className="p-2 space-y-0.5">
                      {/* Search */}
                      <button onClick={() => { setDashOpen(false); onSearchOpen(); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-white/10 transition-colors">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor:"rgba(13,148,136,0.2)" }}>
                          <Search className="h-3.5 w-3.5" style={{ color:"#0D9488" }} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{am?"ፈልግ":"Search"}</p>
                          <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.4)" }}>Ctrl+K / ⌘K</p>
                        </div>
                      </button>

                      {/* Language */}
                      <button onClick={() => { toggleLang(); setDashOpen(false); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-white/10 transition-colors">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor:"rgba(217,119,6,0.2)" }}>
                          <span className="text-xs font-black" style={{ color:"#D97706" }}>Aa</span>
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-white">{am?"ቋንቋ ቀይር":"Switch Language"}</p>
                          <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.4)" }}>{am?"→ English":"→ አማርኛ"}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor:"rgba(217,119,6,0.2)", color:"#D97706" }}>
                          {am?"EN":"አማ"}
                        </span>
                      </button>

                      {/* FAQ */}
                      <Link to="/faq" onClick={() => setDashOpen(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor:"rgba(13,148,136,0.2)" }}>
                          <HelpCircle className="h-3.5 w-3.5" style={{ color:"#0D9488" }} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">{am?"ተደጋጋሚ ጥያቄዎች":"FAQ"}</p>
                          <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.4)" }}>{am?"ተደጋጋሚ ጥያቄዎችና መልሶች":"Frequently asked questions"}</p>
                        </div>
                      </Link>

                      <div className="h-px mx-2" style={{ backgroundColor:"rgba(255,255,255,0.08)" }} />

                      {/* Login / Logout */}
                      {user ? (
                        <>
                          <div className="flex items-center gap-3 px-3 py-2 rounded-lg" style={{ backgroundColor:"rgba(13,148,136,0.1)" }}>
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0" style={{ backgroundColor:"#0D9488" }}>
                              {(user.nameEn||"U")[0]}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-white truncate">{user.nameEn}</p>
                              <p className="text-[10px] truncate" style={{ color:"#0D9488" }}>{user.role}</p>
                            </div>
                          </div>
                          <button onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-red-500/10 transition-colors"
                            style={{ color:"#f87171" }}>
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor:"rgba(248,113,113,0.1)" }}>
                              <svg className="h-3.5 w-3.5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                              </svg>
                            </div>
                            <span className="text-xs font-semibold">{am?"ውጣ":"Logout"}</span>
                          </button>
                        </>
                      ) : (
                        <Link to="/login" onClick={() => setDashOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor:"rgba(217,119,6,0.2)" }}>
                            <LogIn className="h-3.5 w-3.5" style={{ color:"#D97706" }} />
                          </div>
                          <div>
                            <p className="text-xs font-bold" style={{ color:"#D97706" }}>{am?"ስግባ":"Login"}</p>
                            <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.4)" }}>{am?"ወደ ሒሳብዎ ይግቡ":"Sign in to your account"}</p>
                          </div>
                        </Link>
                      )}
                    </div>

                    <div className="px-4 py-2 border-t" style={{ borderColor:"rgba(13,148,136,0.15)" }}>
                      <p className="text-[10px]" style={{ color:"rgba(255,255,255,0.3)" }}>Ethiopian Technology Authority</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="flex-1" />

          {/* EN|አማ pill */}
          <motion.button onClick={toggleLang} whileTap={{ scale:0.95 }}
            className="flex items-center gap-0.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all shrink-0 group"
            style={{ border:"1.5px solid #D97706", backgroundColor:"rgba(217,119,6,0.12)" }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor="#D97706"}
            onMouseLeave={e => e.currentTarget.style.backgroundColor="rgba(217,119,6,0.12)"}
          >
            <span className={cn("transition-colors group-hover:text-[#0F2A4A]", !am?"text-[#D97706]":"text-white/40")}>EN</span>
            <span className="text-[#D97706]/50 group-hover:text-[#0F2A4A]">|</span>
            <span className={cn("font-ethiopic transition-colors group-hover:text-[#0F2A4A]", am?"text-[#D97706]":"text-white/40")}>አማ</span>
          </motion.button>

          {/* Login/User */}
          {!user ? (
            <Link to="/login"
              className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all shrink-0"
              style={{ backgroundColor:"#D97706", color:"#fff" }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor="#B45309"}
              onMouseLeave={e => e.currentTarget.style.backgroundColor="#D97706"}
            >
              <LogIn className="h-3.5 w-3.5" />
              {am ? "ስግባ" : "Login"}
            </Link>
          ) : (
            <div className="hidden md:flex items-center gap-1 pl-1 shrink-0">
              <div className="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black text-white"
                style={{ backgroundColor:"#0D9488" }}>
                {(user.nameEn||"U")[0]}
              </div>
              <span className="text-xs text-white/80 max-w-[70px] truncate">{user.nameEn}</span>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              className="fixed inset-0 z-40 bg-black/60 md:hidden"
              onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x:"-100%" }} animate={{ x:0 }} exit={{ x:"-100%" }}
              transition={{ type:"tween", duration:0.25 }}
              className="fixed left-0 top-0 z-50 h-full w-72 flex flex-col md:hidden overflow-y-auto"
              style={{ backgroundColor:"#0F2A4A" }}
            >
              <div className="flex items-center justify-between px-4 py-4 border-b" style={{ borderColor:"rgba(13,148,136,0.3)" }}>
                <ETALogo size="sm" invert={true} showText={false} />
                <div className="flex items-center gap-2">
                  <button onClick={toggleLang}
                    className="px-2.5 py-1 rounded-full text-xs font-bold border-2"
                    style={{ borderColor:"#D97706", color:"#D97706" }}>
                    {am ? "EN" : "አማ"}
                  </button>
                  <button onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-lg text-white/70 hover:bg-white/10">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-3 space-y-0.5">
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
                        className={cn("flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all", item.section?"pl-5":"", am?"font-ethiopic":"")}
                        style={active?{backgroundColor:"#D97706",color:"#fff",fontWeight:700}:{color:"rgba(255,255,255,0.75)"}}
                        onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor="rgba(255,255,255,0.08)"; }}
                        onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor="transparent"; }}
                      >
                        {item.label}
                      </Link>
                    );
                  });
                })()}
              </div>

              <div className="p-3 border-t" style={{ borderColor:"rgba(255,255,255,0.08)" }}>
                {user ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor:"rgba(13,148,136,0.1)" }}>
                      <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0" style={{ backgroundColor:"#0D9488" }}>
                        {(user.nameEn||"U")[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{user.nameEn}</p>
                        <p className="text-[10px] truncate" style={{ color:"#0D9488" }}>{user.role}</p>
                      </div>
                    </div>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left"
                      style={{ color:"#f87171" }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor="rgba(248,113,113,0.1)"}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor="transparent"}>
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      {am?"ውጣ":"Logout"}
                    </button>
                  </div>
                ) : (
                  <Link to="/login" onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold w-full"
                    style={{ backgroundColor:"#D97706", color:"#fff" }}>
                    <LogIn className="h-4 w-4" />
                    {am ? "ስግባ" : "Login"}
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
