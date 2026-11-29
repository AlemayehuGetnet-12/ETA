import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, Building2, Users, MapPin,
  LayoutDashboard, Images, Zap, Factory,
  ChevronLeft, ChevronRight as ChevronRightIcon,
  Calendar, LogIn, HelpCircle, Newspaper,
  BookOpen, FileText,
} from "lucide-react";
import { orgApi } from "@/lib/api";
import { getName, getDomainColor, cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

// ─── Mini Calendar ─────────────────────────────────────────────
const DAYS_EN = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const DAYS_AM = ["እሑ","ሰኞ","ማክ","ረቡ","ሐሙ","ዓር","ቅዳ"];
const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_AM = ["ጃንዋሪ","ፌብሩዋሪ","ማርች","ኤፕሪል","ሜይ","ጁን","ጁላይ","ኦገስት","ሴፕቴምበር","ኦክቶበር","ኖቬምበር","ዲሴምበር"];

const EVENTS = {
  [`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,"0")}-${String(new Date().getDate()+2).padStart(2,"0")}`]: { label:"Board Meeting", color:"#0D9488" },
  [`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,"0")}-${String(new Date().getDate()+5).padStart(2,"0")}`]: { label:"Inspection Review", color:"#DC2626" },
  [`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,"0")}-${String(new Date().getDate()+10).padStart(2,"0")}`]: { label:"Staff Training", color:"#D97706" },
};

function MiniCalendar({ lang }) {
  const am = lang === "am";
  const today = new Date();
  const [current, setCurrent] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState(null);
  const { year, month } = current;

  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonth   = () => setCurrent(c => c.month === 0  ? { year:c.year-1, month:11 } : { ...c, month:c.month-1 });
  const nextMonth   = () => setCurrent(c => c.month === 11 ? { year:c.year+1, month:0  } : { ...c, month:c.month+1 });
  const dateKey     = (d) => `${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
  const isToday     = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  const isSelected  = (d) => selected === dateKey(d);
  const cells       = Array(firstDay).fill(null).concat(Array.from({ length: daysInMonth }, (_, i) => i + 1));
  const selectedEvent = selected && EVENTS[selected];

  return (
    <div className="border-t px-2 py-3" style={{ borderColor:"rgba(13,148,136,0.25)", backgroundColor:"rgba(0,0,0,0.25)" }}>
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" style={{ color:"#D97706" }}/>
          <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color:"#D97706" }}>
            {am ? "የቀን መቁጠሪያ" : "Calendar"}
          </span>
        </div>
        <div className="flex gap-0.5">
          <button onClick={prevMonth} className="p-0.5 rounded text-white/40 hover:text-white hover:bg-white/10 transition-colors"><ChevronLeft className="h-3.5 w-3.5"/></button>
          <button onClick={nextMonth} className="p-0.5 rounded text-white/40 hover:text-white hover:bg-white/10 transition-colors"><ChevronRightIcon className="h-3.5 w-3.5"/></button>
        </div>
      </div>
      <p className="text-center text-[11px] font-semibold mb-2 text-white/80">
        {am ? MONTHS_AM[month] : MONTHS_EN[month]} {year}
      </p>
      <div className="grid grid-cols-7 mb-1">
        {(am ? DAYS_AM : DAYS_EN).map((d, i) => (
          <div key={i} className={cn("text-center text-[9px] font-bold pb-0.5", i===0||i===6 ? "text-red-400/70" : "text-white/35")}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`}/>;
          const key   = dateKey(day);
          const event = EVENTS[key];
          const t_    = isToday(day);
          const sel   = isSelected(day);
          return (
            <button key={key} onClick={() => setSelected(sel ? null : key)}
              className={cn("relative flex flex-col items-center justify-center h-6 w-full rounded text-[10px] font-medium transition-all",
                !t_ && !sel && "text-white/65 hover:bg-white/10 hover:text-white",
                (idx%7===0||idx%7===6) && !t_ && !sel && "text-red-400/60"
              )}
              style={t_&&!sel?{backgroundColor:"#D97706",color:"#fff",fontWeight:900}:sel?{backgroundColor:"#0D9488",color:"#fff",fontWeight:900}:{}}
            >
              {day}
              {event && !sel && <span className="absolute bottom-0.5 w-1 h-1 rounded-full" style={{ backgroundColor:event.color }}/>}
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {selectedEvent && (
          <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}} className="mt-2 overflow-hidden">
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-white text-[10px] font-semibold" style={{backgroundColor:selectedEvent.color}}>
              <Calendar className="h-3 w-3 shrink-0"/>{selectedEvent.label}
            </div>
          </motion.div>
        )}
        {selected && !selectedEvent && (
          <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}} className="mt-2 overflow-hidden">
            <p className="text-[10px] text-center text-white/35 py-1.5">{am?"ምንም ዝግጅት የለም":"No events"}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Tree Node ───────────────────────────────────────────────
function TreeNode({ node, depth = 0, lang }) {
  const [open, setOpen] = useState(depth < 1);
  const location = useLocation();
  const isActive = location.pathname === `/units/${node.slug}`;
  const hasChildren = node.children?.length > 0;
  const color = getDomainColor(node.domain);

  return (
    <div>
      <div
        className={cn("flex items-center gap-1 rounded-lg cursor-pointer select-none transition-all", !isActive && "hover:bg-white/8")}
        style={{ paddingLeft:`${8+depth*10}px`, paddingRight:6, paddingTop:4, paddingBottom:4,
          ...(isActive ? { backgroundColor:"rgba(13,148,136,0.25)", borderLeft:"2px solid #0D9488" } : {}) }}
      >
        {hasChildren ? (
          <button onClick={() => setOpen(p => !p)} className="p-0.5 rounded hover:bg-white/10 shrink-0">
            <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration:0.15 }}>
              <ChevronRight className="h-3 w-3 text-white/30"/>
            </motion.div>
          </button>
        ) : <span className="w-4 shrink-0"/>}
        <span className="w-1.5 h-1.5 rounded-full shrink-0 ring-1 ring-white/15" style={{ backgroundColor:color.bg }}/>
        <Link to={`/units/${node.slug}`}
          className={cn("flex-1 truncate text-xs py-0.5 leading-tight transition-colors",
            isActive ? "text-[#0D9488] font-semibold" : "text-white/65 hover:text-white/90")}>
          {getName(node, lang)}
        </Link>
      </div>
      <AnimatePresence initial={false}>
        {open && hasChildren && (
          <motion.div initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={{duration:0.2}} className="overflow-hidden">
            {node.children.map(child => <TreeNode key={child.id} node={child} depth={depth+1} lang={lang}/>)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sidebar ────────────────────────────────────────────────
export default function Sidebar({ open, onClose }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const am   = lang === "am";
  const { user } = useAuth();
  const [tree, setTree] = useState([]);
  const location = useLocation();

  useEffect(() => { orgApi.tree().then(r => setTree(r.data)).catch(() => {}); }, []);
  useEffect(() => { onClose?.(); }, [location.pathname]);

  // ── Sidebar nav links — NO org-chart / directory / regional-branches
  const topLinks = [
    { to: "/",                           icon: LayoutDashboard, label: t("nav.home") },
    { to: "/about",                      icon: Building2,       label: t("nav.about") },
    { to: "/services/radiation-nuclear", icon: Zap,             label: t("nav.serviceRadiation") },
    { to: "/services/industrial",        icon: Factory,         label: t("nav.serviceIndustrial") },
    { to: "/news/latest",                icon: Newspaper,       label: t("nav.news") || (am ? "ዜናዎች" : "News") },
    { to: "/resources/publications",     icon: BookOpen,        label: t("nav.resources") || (am ? "ሀብቶች" : "Resources") },
    { to: "/gallery",                    icon: Images,          label: t("nav.gallery") },
    { to: "/faq",                        icon: HelpCircle,      label: t("nav.faq") || "FAQ" },
    { to: "/contact",                    icon: Users,           label: t("nav.contact") },
  ];

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={onClose}/>
        )}
      </AnimatePresence>

      {/* Sidebar panel */}
      <aside
        className={cn(
          "fixed left-0 top-14 z-40 h-[calc(100vh-3.5rem)] w-64 flex flex-col",
          "transform transition-transform duration-200",
          "md:translate-x-0 md:static md:z-auto",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
        style={{
          backgroundColor: "#0F2A4A",
          backgroundImage: "linear-gradient(180deg,#0F2A4A 0%,#0c2340 60%,#0a1f38 100%)",
          borderRight: "1px solid rgba(13,148,136,0.2)",
        }}
      >
        {/* Nav links */}
        <nav className="p-2 shrink-0" style={{ borderBottom:"1px solid rgba(255,255,255,0.08)" }}>
          {topLinks.map(({ to, icon: Icon, label }) => {
            const active = to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
            return (
              <Link key={to} to={to}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                style={active ? {backgroundColor:"#D97706",color:"#fff",fontWeight:700} : {color:"rgba(255,255,255,0.7)"}}
                onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor="rgba(255,255,255,0.08)"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor="transparent"; }}
              >
                <Icon className="h-4 w-4 shrink-0" style={{ color: active ? "#fff" : "#0D9488" }}/>
                {label}
              </Link>
            );
          })}

          {/* ── Login / user section ── */}
          <div className="mt-1 pt-1" style={{ borderTop:"1px solid rgba(255,255,255,0.06)" }}>
            {user ? (
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg">
                <div className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0"
                  style={{ backgroundColor:"#0D9488" }}>
                  {(user.nameEn||"U")[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white/90 truncate">{user.nameEn}</p>
                  <p className="text-[10px] truncate" style={{ color:"#0D9488" }}>{user.role}</p>
                </div>
              </div>
            ) : (
              <Link to="/login"
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-bold transition-all"
                style={{ backgroundColor:"rgba(217,119,6,0.15)", color:"#D97706", border:"1px solid rgba(217,119,6,0.3)" }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor="#D97706"; e.currentTarget.style.color="#fff"; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor="rgba(217,119,6,0.15)"; e.currentTarget.style.color="#D97706"; }}
              >
                <LogIn className="h-4 w-4 shrink-0"/>
                {am ? "ስግባ" : "Login"}
              </Link>
            )}
          </div>
        </nav>

        {/* Org tree label */}
        <div className="px-4 pt-3 pb-1 shrink-0">
          <p className="text-[10px] uppercase font-bold tracking-widest" style={{ color:"rgba(13,148,136,0.7)" }}>
            {t("directory.title")}
          </p>
        </div>

        {/* Org tree */}
        <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-0"
          style={{ scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.15) transparent" }}>
          {tree.map(node => <TreeNode key={node.id} node={node} depth={0} lang={lang}/>)}
        </div>

        {/* Calendar */}
        <div className="shrink-0">
          <MiniCalendar lang={lang}/>
        </div>
      </aside>
    </>
  );
}
