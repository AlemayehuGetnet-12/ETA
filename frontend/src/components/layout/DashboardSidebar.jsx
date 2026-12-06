import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Building2, Zap, Factory,
  Newspaper, Calendar, Briefcase,
  BookOpen, FileText, BarChart2, FolderOpen,
  Images, HelpCircle, Users, MapPin,
  Network, Grid3x3, LogIn, LogOut, UserCog, Shield,
  ClipboardList, GraduationCap, TrendingUp, GitBranch,
  ChevronRight, ChevronLeft, ChevronDown,
  Search, Calendar as CalendarIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { orgApi } from "@/lib/api";
import { getName, getDomainColor, cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

// ─────────────────────────────────────────────────────────────
// NAV_GROUPS
// Each group has a header label and an items array.
// Items with `isDropdown:true` render as an accordion.
// Items with `children` define the sub-links inside the accordion.
// ─────────────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    groupEn: null, groupAm: null,
    items: [
      { to: "/", icon: LayoutDashboard, labelEn: "Home", labelAm: "መነሻ" },
      {
        icon: TrendingUp, labelEn: "My Workspace", labelAm: "የእኔ ስፍራ",
        isDropdown: true,
        matchPrefixes: ["/dashboard", "/profile", "/inspections", "/competencies", "/workflows", "/companies"],
        children: [
          { to: "/dashboard",    icon: TrendingUp,    labelEn: "My Dashboard",      labelAm: "ዳሽቦርዴ" },
          { to: "/profile",      icon: UserCog,       labelEn: "My Profile",        labelAm: "መገለጫዬ" },
          { to: "/inspections",  icon: ClipboardList, labelEn: "Inspections",       labelAm: "ኢንስፔክሽኖች" },
          { to: "/competencies", icon: GraduationCap, labelEn: "Competency Matrix", labelAm: "የክህሎት ማትሪክስ" },
          { to: "/workflows",    icon: GitBranch,     labelEn: "Workflows",         labelAm: "ሥራ ፍሰቶች" },
          { to: "/companies",    icon: Building2,     labelEn: "Companies",         labelAm: "ኩባንያዎች" },
        ],
      },
      {
        icon: Briefcase, labelEn: "Recruitment", labelAm: "ምልምላ",
        isDropdown: true, matchPrefix: "/recruitment",
        children: [
          { to: "/recruitment",     icon: LayoutDashboard, labelEn: "Overview",     labelAm: "ዳሽቦርድ" },
          { to: "/recruitment/new", icon: Briefcase,       labelEn: "Post Vacancy", labelAm: "ቦታ ፍጠር" },
        ],
      },
    ],
  },
  {
    groupEn: null, groupAm: null, // About dropdown is self-labeled
    items: [
      {
        icon: Building2, labelEn: "About ETA", labelAm: "ስለ ኢቴአ",
        isDropdown: true, matchPrefix: "/about",
        children: [
          { to: "/about",                icon: Building2,    labelEn: "Overview",        labelAm: "አጠቃላይ እይታ" },
          { to: "/about/vision-mission", icon: ChevronRight, labelEn: "Vision & Mission", labelAm: "ራዕይ እና ተልዕኮ" },
          { to: "/about/dg-message",     icon: ChevronRight, labelEn: "DG Message",       labelAm: "የዋና ዳይሬክተር" },
          { to: "/about/leadership",     icon: ChevronRight, labelEn: "Leadership",       labelAm: "አመራሩ" },
          { to: "/about/structure",      icon: Network,      labelEn: "Org Structure",    labelAm: "ድርጅታዊ መዋቅር" },
        ],
      },
    ],
  },
  {
    groupEn: null, groupAm: null, // Services dropdown is self-labeled
    items: [
      {
        icon: Zap, labelEn: "Services", labelAm: "አገልግሎቶች",
        isDropdown: true, matchPrefix: "/services",
        children: [
          { to: "/services/radiation-nuclear", icon: Zap,     labelEn: "Radiation & Nuclear", labelAm: "ጨረራ እና ኒውክሌር" },
          { to: "/services/industrial",        icon: Factory,  labelEn: "Industrial Sector",   labelAm: "ኢንዱስትሪ ዘርፍ" },
        ],
      },
    ],
  },
  {
    groupEn: null, groupAm: null, // News dropdown is self-labeled
    items: [
      {
        icon: Newspaper, labelEn: "News & Media", labelAm: "ዜናዎች",
        isDropdown: true, matchPrefix: "/news",
        children: [
          { to: "/news/latest",    icon: Newspaper, labelEn: "Latest News",  labelAm: "አዳዲስ ዜናዎች" },
          { to: "/news/events",    icon: Calendar,  labelEn: "Events",        labelAm: "ዝግጅቶች" },
          { to: "/news/vacancies", icon: Briefcase, labelEn: "Job Vacancies", labelAm: "ክፍት ቦታዎች" },
        ],
      },
    ],
  },
  {
    groupEn: null, groupAm: null, // Resources dropdown is self-labeled
    items: [
      {
        icon: BookOpen, labelEn: "Resources", labelAm: "ሀብቶች",
        isDropdown: true, matchPrefix: "/resources",
        children: [
          { to: "/resources/publications", icon: BookOpen,   labelEn: "Publications",    labelAm: "ህትመቶች" },
          { to: "/resources/regulations",  icon: FileText,   labelEn: "Regulations",     labelAm: "ደንቦች" },
          { to: "/resources/reports",      icon: BarChart2,  labelEn: "Reports",         labelAm: "ሪፖርቶች" },
          { to: "/resources/other",        icon: FolderOpen, labelEn: "Other Resources", labelAm: "ሌሎቹ ሀብቶች" },
        ],
      },
    ],
  },
  {
    groupEn: null, groupAm: null, // Explore dropdown is self-labeled
    items: [
      {
        icon: Grid3x3, labelEn: "Explore", labelAm: "ያስሱ",
        isDropdown: true, matchPrefix: "/explore",
        children: [
          { to: "/org-chart", icon: Network,      labelEn: "Org Chart",   labelAm: "ድርጅት ቻርት" },
          { to: "/directory", icon: Grid3x3,      labelEn: "Directory",   labelAm: "ማውጫ" },
          { to: "/gallery",   icon: Images,       labelEn: "Gallery",     labelAm: "ምስሎች" },
          { to: "/faq",       icon: HelpCircle,   labelEn: "FAQ",         labelAm: "ተደጋጋሚ ጥያቄዎች" },
          { to: "/contact",   icon: Users,        labelEn: "Contact Us",  labelAm: "ያናግሩን" },
        ],
      },
    ],
  },
  {
    groupEn: "Administration", groupAm: "አስተዳደር",
    adminOnly: true,
    items: [
      { to: "/admin/users",       icon: UserCog,   labelEn: "User Management",    labelAm: "የተጠቃሚዎች አስተዳደር" },
      { to: "/admin/roles",       icon: Shield,    labelEn: "Roles & Permissions", labelAm: "ሚናዎች እና ፈቃዶች" },
      { to: "/admin/employees",   icon: Users,     labelEn: "Employees",           labelAm: "ሠራተኞች" },
      { to: "/admin/departments", icon: Building2, labelEn: "Departments",         labelAm: "መምሪያዎች" },
      { to: "/admin/content",     icon: Newspaper, labelEn: "Content (CMS)",       labelAm: "ይዘት አስተዳደር" },
    ],
  },
];

// ─── Dropdown Nav Item ────────────────────────────────────────
function DropdownNavItem({ Icon, labelEn, labelAm, children, collapsed, am, location }) {
  const anyActive = children.some((c) =>
    c.to === "/" ? location.pathname === "/" : location.pathname.startsWith(c.to)
  );
  const [open, setOpen] = useState(anyActive);

  // Auto-open when a child becomes active (e.g. on initial render)
  useEffect(() => { if (anyActive) setOpen(true); }, [anyActive]);

  if (collapsed) {
    // In collapsed mode show just the icon with tooltip
    return (
      <div className="relative group/tip mx-1.5 my-0.5">
        <button className="w-full flex items-center justify-center rounded-lg px-1.5 py-2 transition-all"
          style={{ color: anyActive ? "#D97706" : "rgba(255,255,255,0.65)" }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
          <Icon className="h-4 w-4 shrink-0" style={{ color: anyActive ? "#D97706" : "#0D9488" }} />
        </button>
        {/* Tooltip with sub-links */}
        <div className="absolute left-full top-0 ml-2 z-50 hidden group-hover/tip:block min-w-[160px]
          bg-[#0F2A4A] border border-[#0D9488]/30 rounded-xl shadow-xl overflow-hidden py-1">
          <p className="px-3 py-1 text-[9px] font-bold uppercase tracking-widest" style={{ color: "#0D9488" }}>
            {am ? labelAm : labelEn}
          </p>
          {children.map((c) => {
            const ChildIcon = c.icon;
            const active = c.to === "/" ? location.pathname === "/" : location.pathname.startsWith(c.to);
            return (
              <Link key={c.to} to={c.to}
                className="flex items-center gap-2 px-3 py-1.5 text-xs transition-colors"
                style={{ color: active ? "#D97706" : "rgba(255,255,255,0.7)" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                <ChildIcon className="h-3 w-3 shrink-0" />
                {am ? c.labelAm : c.labelEn}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-1.5 my-0.5">
      {/* Trigger */}
      <button onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg transition-all"
        style={{ color: anyActive ? "#D97706" : "rgba(255,255,255,0.65)" }}
        onMouseEnter={e => { if (!anyActive) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"; }}
        onMouseLeave={e => { if (!anyActive) e.currentTarget.style.backgroundColor = "transparent"; }}>
        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: anyActive ? "#D97706" : "#0D9488" }} />
        <span className={cn("flex-1 text-left text-xs truncate leading-tight", am ? "font-ethiopic" : "")}>
          {am ? labelAm : labelEn}
        </span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-3 w-3 shrink-0 opacity-50" />
        </motion.div>
      </button>

      {/* Sub-links */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden">
            <div className="ml-3 border-l border-white/10 pl-2 mt-0.5 mb-1 space-y-0.5">
              {children.map((c) => {
                const ChildIcon = c.icon;
                const active = c.to === "/" ? location.pathname === "/" : location.pathname.startsWith(c.to);
                return (
                  <Link key={c.to} to={c.to}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all"
                    style={active
                      ? { backgroundColor: "rgba(217,119,6,0.15)", color: "#D97706", fontWeight: 700 }
                      : { color: "rgba(255,255,255,0.55)" }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.07)"; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}>
                    <ChildIcon className="h-3 w-3 shrink-0" style={{ color: active ? "#D97706" : "#0D9488" }} />
                    <span className={cn("truncate leading-tight", am ? "font-ethiopic" : "")}>
                      {am ? c.labelAm : c.labelEn}
                    </span>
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

// ─── Mini Calendar ────────────────────────────────────────────
const DAYS_EN   = ["S","M","T","W","T","F","S"];
const MONTHS_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function MiniCalendar() {
  const today = new Date();
  const [cur, setCur] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const { y, m } = cur;
  const firstDay = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = Array(firstDay).fill(null).concat(Array.from({ length: days }, (_, i) => i + 1));
  const isToday = (d) => d === today.getDate() && m === today.getMonth() && y === today.getFullYear();

  return (
    <div className="px-2 py-3 border-t" style={{ borderColor: "rgba(13,148,136,0.2)", backgroundColor: "rgba(0,0,0,0.2)" }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <CalendarIcon className="h-3 w-3" style={{ color: "#D97706" }} />
          <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: "#D97706" }}>
            {MONTHS_EN[m]} {y}
          </span>
        </div>
        <div className="flex gap-0.5">
          <button onClick={() => setCur(c => c.m === 0 ? { y: c.y - 1, m: 11 } : { ...c, m: c.m - 1 })}
            className="p-0.5 rounded text-white/40 hover:text-white hover:bg-white/10 text-[10px]">‹</button>
          <button onClick={() => setCur(c => c.m === 11 ? { y: c.y + 1, m: 0 } : { ...c, m: c.m + 1 })}
            className="p-0.5 rounded text-white/40 hover:text-white hover:bg-white/10 text-[10px]">›</button>
        </div>
      </div>
      <div className="grid grid-cols-7 mb-1">
        {DAYS_EN.map((d, i) => (
          <div key={i} className={cn("text-center text-[9px] font-bold", i===0||i===6 ? "text-red-400/60" : "text-white/30")}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((day, idx) => !day ? <div key={`e-${idx}`} /> : (
          <div key={idx}
            className={cn("flex items-center justify-center h-5 w-full rounded text-[10px] font-medium transition-all cursor-default",
              isToday(day) ? "text-white font-black" : "text-white/55 hover:bg-white/10",
              idx%7===0 || idx%7===6 ? "text-red-400/50" : ""
            )}
            style={isToday(day) ? { backgroundColor: "#D97706" } : {}}>
            {day}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Org Tree Node ────────────────────────────────────────────
function TreeNode({ node, depth, lang }) {
  const [open, setOpen] = useState(depth < 1);
  const location = useLocation();
  const isActive = location.pathname === `/units/${node.slug}`;
  const hasChildren = node.children?.length > 0;
  const color = getDomainColor(node.domain);

  return (
    <div>
      <div className="flex items-center gap-1 rounded-lg cursor-pointer transition-all"
        style={{
          paddingLeft: `${8 + depth * 8}px`, paddingRight: 4, paddingTop: 3, paddingBottom: 3,
          ...(isActive ? { backgroundColor: "rgba(13,148,136,0.2)", borderLeft: "2px solid #0D9488" } : {}),
        }}
        onMouseEnter={e => { if (!isActive) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.06)"; }}
        onMouseLeave={e => { if (!isActive) e.currentTarget.style.backgroundColor = "transparent"; }}>
        {hasChildren ? (
          <button onClick={() => setOpen(p => !p)} className="p-0.5 rounded shrink-0">
            <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.15 }}>
              <ChevronRight className="h-2.5 w-2.5 text-white/25" />
            </motion.div>
          </button>
        ) : <span className="w-3.5 shrink-0" />}
        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color.bg }} />
        <Link to={`/units/${node.slug}`}
          className={cn("flex-1 truncate text-[11px] leading-tight py-0.5 transition-colors",
            isActive ? "text-[#0D9488] font-semibold" : "text-white/55 hover:text-white/80")}>
          {getName(node, lang)}
        </Link>
      </div>
      <AnimatePresence initial={false}>
        {open && hasChildren && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
            {node.children.map(c => <TreeNode key={c.id} node={c} depth={depth + 1} lang={lang} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Sidebar ─────────────────────────────────────────────
export default function DashboardSidebar({ open, onClose, collapsed, onToggleCollapse }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const am = lang === "am";
  const { user, logout, hasRole } = useAuth();
  const isAdminUser = hasRole("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "ADMIN");
  const navigate = useNavigate();
  const location = useLocation();
  const [tree, setTree] = useState([]);
  const [treeOpen, setTreeOpen] = useState(false);

  useEffect(() => { orgApi.tree().then(r => setTree(r.data)).catch(() => {}); }, []);
  useEffect(() => { onClose?.(); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate("/login"); };
  const W = collapsed ? "w-14" : "w-60";

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={onClose} />
        )}
      </AnimatePresence>

      {/* Sidebar panel */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen flex flex-col shrink-0 transition-all duration-200",
          "md:static md:z-auto", W,
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
        style={{
          backgroundColor: "#0F2A4A",
          backgroundImage: "linear-gradient(180deg,#0F2A4A 0%,#0c2340 100%)",
          borderRight: "1px solid rgba(13,148,136,0.2)",
        }}>

        {/* Header */}
        <div className="h-12 flex items-center justify-between px-3 shrink-0 border-b"
          style={{ borderColor: "rgba(13,148,136,0.2)" }}>
          {!collapsed && (
            <div className="flex flex-col leading-tight min-w-0 flex-1">
              <span className="font-ethiopic text-[9px] font-semibold truncate" style={{ color: "#5EEAD4" }}>
                የኢትዮጵያ ቴክኖሎጂ ባለስልጣን
              </span>
              <span className="text-[8px] font-bold truncate" style={{ color: "rgba(255,255,255,0.45)" }}>
                Ethiopian Technology Authority
              </span>
            </div>
          )}
          <button onClick={onToggleCollapse}
            className="hidden md:flex p-1.5 rounded-lg text-white/50 hover:bg-white/10 hover:text-white transition-colors shrink-0 ml-1"
            title={collapsed ? "Expand" : "Collapse"}>
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Scrollable nav */}
        <div className="flex-1 overflow-y-auto scrollbar-thin py-2 min-h-0"
          style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>

          {NAV_GROUPS.map((group, gi) => {
            if (group.adminOnly && !isAdminUser) return null;
            return (
              <div key={gi} className={cn("mb-1", gi > 0 && "mt-2")}>
                {/* Group header label */}
                {group.groupEn && !collapsed && (
                  <p className={cn("px-3 pt-2 pb-1 text-[9px] font-bold uppercase tracking-widest", am ? "font-ethiopic" : "")}
                    style={{ color: "rgba(13,148,136,0.7)" }}>
                    {am ? group.groupAm : group.groupEn}
                  </p>
                )}

                {/* Items */}
                {group.items.map((item) => {
                  if (item.isDropdown) {
                    return (
                      <DropdownNavItem
                        key={item.labelEn}
                        Icon={item.icon}
                        labelEn={item.labelEn}
                        labelAm={item.labelAm}
                        children={item.children}
                        collapsed={collapsed}
                        am={am}
                        location={location}
                      />
                    );
                  }

                  const { to, icon: Icon, labelEn, labelAm, indent } = item;
                  const active = to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
                  return (
                    <Link key={to} to={to}
                      className={cn(
                        "flex items-center rounded-lg mx-1.5 my-0.5 transition-all",
                        collapsed ? "justify-center px-1.5 py-2" : indent ? "px-3 py-1.5 ml-4" : "px-2.5 py-1.5",
                      )}
                      style={active
                        ? { backgroundColor: "#D97706", color: "#fff", fontWeight: 700 }
                        : { color: "rgba(255,255,255,0.65)" }}
                      onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"; }}
                      onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}
                      title={collapsed ? (am ? labelAm : labelEn) : undefined}>
                      <Icon className={cn("shrink-0", collapsed ? "h-4 w-4" : indent ? "h-3 w-3 mr-2" : "h-3.5 w-3.5 mr-2.5")}
                        style={{ color: active ? "#fff" : "#0D9488" }} />
                      {!collapsed && (
                        <span className={cn("text-xs truncate leading-tight", am && !indent ? "font-ethiopic" : "")}>
                          {am ? labelAm : labelEn}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}

          {/* Org Unit Tree */}
          {!collapsed && (
            <div className="mt-2 mx-1.5">
              <button onClick={() => setTreeOpen(o => !o)}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.06)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                <Grid3x3 className="h-3.5 w-3.5 shrink-0" style={{ color: "#0D9488" }} />
                <span className="flex-1 text-left uppercase tracking-widest text-[9px]" style={{ color: "rgba(13,148,136,0.7)" }}>
                  {am ? "ድርጅታዊ ክፍሎች" : "Org Units"}
                </span>
                <motion.div animate={{ rotate: treeOpen ? 90 : 0 }} transition={{ duration: 0.15 }}>
                  <ChevronRight className="h-3 w-3" style={{ color: "rgba(13,148,136,0.5)" }} />
                </motion.div>
              </button>
              <AnimatePresence initial={false}>
                {treeOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                    <div className="mt-1">
                      {tree.map(node => <TreeNode key={node.id} node={node} depth={0} lang={lang} />)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Bottom: user + calendar */}
        {!collapsed && (
          <>
            <div className="px-2 py-2 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              {user ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
                    style={{ backgroundColor: "rgba(13,148,136,0.1)" }}>
                    <div className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0"
                      style={{ backgroundColor: "#0D9488" }}>
                      {(user.nameEn || "U")[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white/90 truncate">{user.nameEn}</p>
                      <p className="text-[10px] truncate" style={{ color: "#0D9488" }}>{user.role}</p>
                    </div>
                  </div>
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
                    style={{ color: "rgba(248,113,113,0.9)" }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(248,113,113,0.1)"}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = "transparent"}>
                    <LogOut className="h-3.5 w-3.5 shrink-0" />
                    {am ? "ውጣ" : "Logout"}
                  </button>
                </div>
              ) : (
                <Link to="/login"
                  className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold w-full transition-all"
                  style={{ backgroundColor: "rgba(217,119,6,0.15)", color: "#D97706", border: "1px solid rgba(217,119,6,0.3)" }}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = "#D97706"; e.currentTarget.style.color = "#fff"; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = "rgba(217,119,6,0.15)"; e.currentTarget.style.color = "#D97706"; }}>
                  <LogIn className="h-3.5 w-3.5" />
                  {am ? "ስግባ" : "Login"}
                </Link>
              )}
            </div>
            <MiniCalendar />
          </>
        )}
      </aside>
    </>
  );
}
