import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, LogOut, Settings, ChevronDown,
  Building2, Eye, MessageSquare, Users, Network,
  Zap, Factory, Newspaper, Calendar, Briefcase,
} from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────
// DROPDOWN DATA
// ─────────────────────────────────────────────────────────────

const ABOUT_LINKS = [
  {
    to: "/about",
    icon: Building2,
    labelEn: "Overview",
    labelAm: "አጠቃላይ እይታ",
    descEn:  "ETA's establishment, mandate & background",
    descAm:  "ኢቴአ — አቋቋምና ዳራ",
    accent:  "#0D9488",
  },
  {
    to: "/about/vision-mission",
    icon: Eye,
    labelEn: "Vision, Mission & Values",
    labelAm: "ራዕይ፣ ተልዕኮ እና እሴቶች",
    descEn:  "What we aim for and how we operate",
    descAm:  "ወደፊት ያለን ራዕይ፣ ዕለታዊ ተልዕኮ እና እሴቶቻችን",
    accent:  "#0D9488",
  },
  {
    to: "/about/dg-message",
    icon: MessageSquare,
    labelEn: "Director General's Message",
    labelAm: "የዋና ዳይሬክተር መልዕክት",
    descEn:  "A message from Dr. Belete Molla",
    descAm:  "ከዶ/ር በለጠ ሞላ — ዋና ዳይሬክተር",
    accent:  "#0D9488",
  },
  {
    to: "/about/leadership",
    icon: Users,
    labelEn: "Leadership",
    labelAm: "አመራሩ",
    descEn:  "Executive team and senior officers",
    descAm:  "ሥራ አስፈጻሚ ቡድን እና ከፍተኛ ኃላፊዎች",
    accent:  "#0D9488",
  },
  {
    to: "/about/structure",
    icon: Network,
    labelEn: "Organizational Structure",
    labelAm: "ድርጅታዊ መዋቅር",
    descEn:  "Full 7-tier org chart with clickable units",
    descAm:  "7 ተዋረዳዊ ደረጃዎች ያሉት ድርጅታዊ ቻርት",
    accent:  "#0D9488",
  },
];

const SERVICE_LINKS = [
  {
    to: "/services/radiation-nuclear",
    icon: Zap,
    labelEn: "Radiation & Nuclear Sector",
    labelAm: "ጨረራ እና ኒውክሌር ዘርፍ",
    descEn:  "Licensing, regulatory control, inspection & research",
    descAm:  "ፈቃድ አሰጣጥ፣ ቁጥጥር፣ ኢንስፔክሽን እና ምርምር",
    accent:  "#0D9488",
  },
  {
    to: "/services/industrial",
    icon: Factory,
    labelEn: "Industrial Sector",
    labelAm: "ኢንዱስትሪ ዘርፍ",
    descEn:  "Industrial licensing, safety standards, market surveillance",
    descAm:  "ፈቃድ አሰጣጥ፣ ደህንነት ደረጃዎች፣ የገበያ ቅኝት",
    accent:  "#D97706",
  },
];

const NEWS_LINKS = [
  {
    to: "/news/latest",
    icon: Newspaper,
    labelEn: "Latest News",
    labelAm: "አዳዲስ ዜናዎች",
    descEn:  "Recent announcements and press releases",
    descAm:  "የቅርብ ጊዜ ማስታወቂያዎች እና ጋዜጣዊ መግለጫዎች",
    accent:  "#0D9488",
  },
  {
    to: "/news/events",
    icon: Calendar,
    labelEn: "Upcoming Events",
    labelAm: "መጪ ዝግጅቶች",
    descEn:  "Workshops, conferences and public consultations",
    descAm:  "ወርክሾፖች፣ ጉባኤዎች እና የሕዝብ ምክክሮች",
    accent:  "#D97706",
  },
  {
    to: "/news/vacancies",
    icon: Briefcase,
    labelEn: "Vacancy Announcements",
    labelAm: "የቅጥር ማስታወቂያዎች",
    descEn:  "Open positions at ETA headquarters and regional offices",
    descAm:  "በኢቴአ ዋና መ/ቤት እና ክልል ጽ/ቤቶች ክፍት ቦታዎች",
    accent:  "#0F2A4A",
  },
];
// ─────────────────────────────────────────────────────────────
// GENERIC DROPDOWN
// ─────────────────────────────────────────────────────────────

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

  const isActive = links.some(
    (l) => currentPath === l.to || (l.to !== "/" && currentPath.startsWith(l.to))
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150",
          isActive
            ? "bg-[#0D9488] text-white font-semibold"
            : "text-white/70 hover:text-white hover:bg-white/10"
        )}
      >
        {label}
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}>
          <ChevronDown className="h-3.5 w-3.5" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{   opacity: 0, y: -6,  scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full mt-2 w-80 rounded-2xl shadow-2xl z-50 overflow-hidden"
            style={{ backgroundColor: "#0F2A4A", border: `1px solid ${accentColor}50` }}
          >
            {/* Header */}
            <div
              className="px-4 py-3 border-b"
              style={{ borderColor: `${accentColor}30`, backgroundColor: `${accentColor}18` }}
            >
              <p
                className={`text-xs font-bold uppercase tracking-widest ${am ? "font-ethiopic" : ""}`}
                style={{ color: accentColor }}
              >
                {headerLabel}
              </p>
            </div>

            {/* Items */}
            <div className="p-2">
              {links.map(({ to, icon: Icon, labelEn, labelAm, descEn, descAm, accent }) => {
                const itemColor = accent || accentColor;
                const active =
                  currentPath === to ||
                  (to !== "/" && currentPath.startsWith(to));
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-3 px-3 py-3 rounded-xl transition-all"
                    style={{ backgroundColor: active ? `${itemColor}22` : "transparent" }}
                    onMouseEnter={(e) => {
                      if (!active) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = active ? `${itemColor}22` : "transparent";
                    }}
                  >
                    <div
                      className="rounded-lg p-2 mt-0.5 shrink-0"
                      style={{ backgroundColor: active ? `${itemColor}35` : "rgba(255,255,255,0.08)" }}
                    >
                      <Icon
                        className="h-4 w-4"
                        style={{ color: active ? itemColor : "rgba(255,255,255,0.55)" }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold leading-tight ${am ? "font-ethiopic" : ""}`}
                        style={{ color: active ? itemColor : "#fff" }}
                      >
                        {am ? labelAm : labelEn}
                      </p>
                      <p
                        className={`text-xs mt-0.5 leading-snug ${am ? "font-ethiopic" : ""}`}
                        style={{ color: "rgba(255,255,255,0.4)" }}
                      >
                        {am ? descAm : descEn}
                      </p>
                    </div>
                    {active && (
                      <div
                        className="ml-auto shrink-0 w-1.5 h-1.5 rounded-full mt-2"
                        style={{ backgroundColor: itemColor }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Footer */}
            <div
              className="px-4 py-2.5 border-t"
              style={{ borderColor: `${accentColor}20` }}
            >
              <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                {am ? "ሁሉም ገጾች ሁለት ቋንቋ ያሉ EN | አማ" : "All pages fully bilingual EN | አማ"}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SIMPLE NAV LINKS
// ─────────────────────────────────────────────────────────────

const SIMPLE_LINKS = [
  { to: "/gallery", labelKey: "nav.gallery" },
  { to: "/contact", labelKey: "nav.contact" },
];

// ─────────────────────────────────────────────────────────────
// MAIN NAVBAR
// ─────────────────────────────────────────────────────────────

export default function Navbar({ onSearchOpen }) {
  const { t, i18n }      = useTranslation();
  const { user, logout } = useAuth();
  const location         = useLocation();
  const navigate         = useNavigate();
  const am               = i18n.language === "am";

  const toggleLang   = () => i18n.changeLanguage(am ? "en" : "am");
  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <header className="sticky top-0 z-50 w-full shadow-lg" style={{ backgroundColor: "#0F2A4A" }}>
      {/* Teal accent bottom line */}
      <div className="absolute bottom-0 left-0 w-full h-[2px]" style={{ backgroundColor: "#0D9488" }} />

      <div className="mx-auto flex h-14 max-w-screen-2xl items-center gap-2 px-4 md:px-6">

        {/* Logo */}
        <div className="shrink-0">
          <ETALogo size="sm" invert={true} />
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-0.5 ml-3">

          {/* Home */}
          <Link
            to="/"
            className={cn(
              "px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150",
              location.pathname === "/"
                ? "bg-[#0D9488] text-white font-semibold"
                : "text-white/70 hover:text-white hover:bg-white/10"
            )}
          >
            {t("nav.home")}
          </Link>

          {/* About dropdown */}
          <NavDropdown
            label={am ? "ስለ ኢቴአ" : "About"}
            links={ABOUT_LINKS}
            currentPath={location.pathname}
            accentColor="#0D9488"
            headerLabel={am ? "ስለ ኢቴአ — ክፍሎች" : "About ETA — Sections"}
          />

          {/* Services dropdown */}
          <NavDropdown
            label={am ? "አገልግሎቶች" : "Services"}
            links={SERVICE_LINKS}
            currentPath={location.pathname}
            accentColor="#D97706"
            headerLabel={am ? "አገልግሎቶቻችን — ዘርፎች" : "Our Services — Sectors"}
          />

          {/* News & Announcements dropdown */}
          <NavDropdown
            label={am ? "ዜናዎችና ማስታወቂያዎች" : "News & Announcements"}
            links={NEWS_LINKS}
            currentPath={location.pathname}
            accentColor="#0D9488"
            headerLabel={am ? "ዜናዎችና ማስታወቂያዎች" : "News & Announcements"}
          />

          {/* Simple links */}
          {SIMPLE_LINKS.map(({ to, labelKey }) => {
            const active = location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-150",
                  active
                    ? "bg-[#0D9488] text-white font-semibold"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                )}
              >
                {t(labelKey)}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        {/* Search */}
        <button
          onClick={onSearchOpen}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/15 text-sm text-white/60 hover:bg-white/15 hover:text-white transition-all min-w-[160px]"
          style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
          <span className="flex-1 text-left truncate text-white/50 text-xs">
            {t("search.placeholder")}
          </span>
          <kbd
            className="text-[10px] rounded px-1.5 py-0.5 font-mono text-white/40"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Language toggle */}
        <motion.button
          onClick={toggleLang}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-bold transition-all shrink-0 group"
          style={{ border: "2px solid #D97706", backgroundColor: "rgba(217,119,6,0.12)" }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#D97706")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgba(217,119,6,0.12)")}
        >
          <span className={cn("transition-colors", !am ? "text-[#D97706]" : "text-white/40", "group-hover:text-[#0F2A4A]")}>
            EN
          </span>
          <span className="text-[#D97706]/50 group-hover:text-[#0F2A4A]">|</span>
          <span className={cn("font-ethiopic transition-colors", am ? "text-[#D97706]" : "text-white/40", "group-hover:text-[#0F2A4A]")}>
            አማ
          </span>
        </motion.button>

        {/* User menu */}
        {user ? (
          <div className="relative group shrink-0">
            <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
              <div
                className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-black text-white ring-2 ring-[#D97706]/40"
                style={{ backgroundColor: "#0D9488" }}
              >
                {(user.nameEn || "U")[0]}
              </div>
              <span className="hidden md:block text-sm font-medium text-white/90">{user.nameEn}</span>
              <ChevronDown className="h-3.5 w-3.5 text-white/50" />
            </button>

            {/* User dropdown */}
            <div
              className="absolute right-0 top-full mt-2 w-52 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden"
              style={{ backgroundColor: "#0F2A4A", border: "1px solid rgba(13,148,136,0.3)" }}
            >
              <div
                className="px-4 py-3 border-b"
                style={{ borderColor: "rgba(13,148,136,0.2)", backgroundColor: "rgba(13,148,136,0.15)" }}
              >
                <p className="text-xs font-bold text-white">{user.nameEn}</p>
                <p className="text-[11px] mt-0.5" style={{ color: "#0D9488" }}>{user.role}</p>
              </div>
              <div className="p-1.5">
                {user.role === "ADMIN" && (
                  <Link
                    to="/settings"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-white/80 hover:text-white font-medium hover:bg-white/10 transition-colors"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#0D9488]" /> {t("nav.settings")}
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-left text-white/80 hover:text-white hover:bg-red-500/15 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5 text-red-400" /> {t("auth.logout")}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <Link
            to="/login"
            className="shrink-0 px-4 py-1.5 rounded-lg text-sm font-bold transition-all shadow-md hover:scale-[1.03]"
            style={{ backgroundColor: "#D97706", color: "#fff" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#B45309")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#D97706")}
          >
            {t("auth.login")}
          </Link>
        )}
      </div>
    </header>
  );
}
