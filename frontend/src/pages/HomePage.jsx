import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Network, Grid3x3, MapPin, ArrowRight,
  Building2, Users, Activity, ChevronLeft,
  ChevronRight, Images, Pause, Play,
} from "lucide-react";
import DomainBadge from "@/components/ui/DomainBadge";
import { orgApi } from "@/lib/api";
import { getName, getDomainColor, cn } from "@/lib/utils";

// ── Local assets from src/assets ─────────────────────────────
import img1      from "@/assets/1.jpg";
import img2      from "@/assets/2.jpg";
import img3      from "@/assets/3.jpg";
import img4      from "@/assets/4.jpg";
import img5      from "@/assets/5.jpg";
import img6      from "@/assets/6.jpg";
import img7      from "@/assets/7.jpg";
import img8      from "@/assets/8.jpg";
import imgETA    from "@/assets/ETA.jpg";
import imgBg     from "@/assets/bg.jpg";

// ── Hero slides — real local images ──────────────────────────
const HERO_SLIDES = [
  { id: 1, src: imgETA,  titleEn: "Ethiopian Technology Authority", titleAm: "የኢትዮጵያ ቴክኖሎጂ ባለስልጣን", catEn: "Official",    catAm: "ኦፊሴላዊ" },
  { id: 2, src: img1,    titleEn: "Regulatory Excellence",          titleAm: "የቁጥጥር ምርጥነት",          catEn: "Regulation",  catAm: "ቁጥጥር" },
  { id: 3, src: img3,    titleEn: "Laboratory & Inspection",        titleAm: "ላቦራቶሪ እና ኢንስፔክሽን",    catEn: "Lab",         catAm: "ላቦ" },
  { id: 4, src: img5,    titleEn: "Safety & Compliance",            titleAm: "ደህንነትና ተሟሟቅ",           catEn: "Compliance",  catAm: "ተሟሟቅ" },
  { id: 5, src: imgBg,   titleEn: "Technology Governance",          titleAm: "ቴክኖሎጂ አስተዳደር",         catEn: "Governance",  catAm: "አስተዳደር" },
];

// ── Photos strip on homepage — 8 from the 13 local images ────
const HOME_PHOTOS = [
  { id:1, src: img1, captionEn: "ETA Headquarters",       captionAm: "ኢቴአ ዋና መ/ቤት" },
  { id:2, src: img2, captionEn: "Administration Building", captionAm: "የአስተዳደር ሕንፃ" },
  { id:3, src: img3, captionEn: "Laboratory Work",         captionAm: "ላቦራቶሪ ሥራ" },
  { id:4, src: img4, captionEn: "Inspection Team",         captionAm: "ኢንስፔክሽን ቡድን" },
  { id:5, src: img5, captionEn: "Technology Regulation",   captionAm: "ቴክ. ቁጥጥር" },
  { id:6, src: img6, captionEn: "Quality Testing",         captionAm: "ጥራት ሙከራ" },
  { id:7, src: img7, captionEn: "Radiation Safety",        captionAm: "ጨረራ ደህንነት" },
  { id:8, src: img8, captionEn: "Staff Training",          captionAm: "ሠራተኞች ሥልጠና" },
];

const FEATURED_UNITS = [
  "director-general",
  "ddg-technical-regulation",
  "ddg-inspection-compliance",
  "ddg-admin-support",
  "research-development-directorate",
  "market-surveillance-directorate",
];

// ── Animated Hero Slider ──────────────────────────────────────
function HeroSlider({ am, t }) {
  const [idx, setIdx]       = useState(0);
  const [paused, setPaused] = useState(false);

  const prev = useCallback(() => setIdx(i => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length), []);
  const next = useCallback(() => setIdx(i => (i + 1) % HERO_SLIDES.length), []);

  // Auto-advance every 4 s
  useEffect(() => {
    if (paused) return;
    const id = setInterval(next, 4000);
    return () => clearInterval(id);
  }, [paused, next]);

  const slide = HERO_SLIDES[idx];

  return (
    <section className="relative overflow-hidden" style={{ height: "88vh", minHeight: 480, maxHeight: 760 }}>

      {/* Background image with crossfade */}
      <AnimatePresence mode="sync">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          className="absolute inset-0"
        >
          <img
            src={slide.src}
            alt={am ? slide.titleAm : slide.titleEn}
            className="w-full h-full object-cover"
          />
          {/* Deep navy overlay */}
          <div className="absolute inset-0"
            style={{ background: "linear-gradient(135deg,rgba(15,42,74,0.88) 0%,rgba(15,42,74,0.55) 60%,rgba(15,42,74,0.3) 100%)" }} />
        </motion.div>
      </AnimatePresence>

      {/* Teal bottom accent */}
      <div className="absolute bottom-0 left-0 w-full h-[3px] z-10" style={{ backgroundColor: "#0D9488" }} />

      {/* Text content */}
      <div className="absolute inset-0 z-10 flex flex-col justify-center px-8 md:px-16 max-w-screen-xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id + "-text"}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5 }}
          >
            {/* Category pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-5"
              style={{ backgroundColor: "rgba(13,148,136,0.3)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.4)" }}>
              <Images className="h-3.5 w-3.5" />
              {am ? slide.catAm : slide.catEn}
            </div>

            {/* Title */}
            <h1 className={`text-4xl md:text-6xl font-black text-white leading-tight max-w-3xl mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "የኢትዮጵያ ቴክኖሎጂ ባለስልጣን" : "Ethiopian Technology Authority"}
            </h1>
            <p className={`text-xl ${am ? "" : "font-ethiopic"} mb-2`} style={{ color: "rgba(255,255,255,0.65)" }}>
              {am ? "Ethiopian Technology Authority" : "የኢትዮጵያ ቴክኖሎጂ ባለስልጣን"}
            </p>
            <p className={`text-base max-w-xl leading-relaxed mb-8 ${am ? "font-ethiopic" : ""}`}
              style={{ color: "rgba(255,255,255,0.75)" }}>
              {am
                ? "ሕዝብን፣ አካባቢን እና ንብረትን ከቴክኖሎጂ ጎጂ ውጤቶች ደህና ለማድረግ — ከ1993 ዓ.ም ጀምሮ።"
                : "Ensuring the safety of people, the environment and property from harmful effects of technology — since 1993."}
            </p>

            {/* CTA row */}
            <div className="flex flex-wrap gap-3">
              <Link to="/about"
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all hover:scale-[1.03]"
                style={{ backgroundColor: "#D97706", color: "#fff" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "#B45309"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "#D97706"}
              >
                {am ? "ስለ ኢቴአ" : "About ETA"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/gallery"
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all"
                style={{ backgroundColor: "rgba(255,255,255,0.12)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.12)"}
              >
                <Images className="h-4 w-4" />
                {am ? "ምስሎቻችን" : "View Gallery"}
              </Link>
              <Link to="/directory"
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all"
                style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.4)" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(13,148,136,0.35)"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(13,148,136,0.2)"}
              >
                <Network className="h-4 w-4" />
                {am ? "ማውጫ" : "Explore Units"}
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide counter + controls */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3">
        {/* Dots */}
        <div className="flex gap-1.5">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className="rounded-full transition-all"
              style={{
                width: i === idx ? 20 : 8, height: 8,
                backgroundColor: i === idx ? "#D97706" : "rgba(255,255,255,0.4)",
              }} />
          ))}
        </div>
        {/* Pause / play */}
        <button onClick={() => setPaused(p => !p)}
          className="p-1.5 rounded-full transition-colors"
          style={{ backgroundColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)" }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)"}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.12)"}
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Prev / Next arrows */}
      <button onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full transition-colors"
        style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)"}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)"}
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full transition-colors"
        style={{ backgroundColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)"}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.1)"}
      >
        <ChevronRight className="h-6 w-6" />
      </button>
    </section>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function HomePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const am = lang === "am";
  const [units, setUnits]   = useState([]);
  const [stats, setStats]   = useState({ units: 0, departments: 0 });

  useEffect(() => {
    orgApi.list().then(({ data }) => {
      setUnits(data);
      setStats({ units: data.length, departments: data.filter(u => u.tier === "DEPARTMENT").length });
    }).catch(() => {});
  }, []);

  const featured = FEATURED_UNITS.map(slug => units.find(u => u.slug === slug)).filter(Boolean);

  return (
    <div className="min-h-full">

      {/* ── Animated hero slider ── */}
      <HeroSlider am={am} t={t} />

      {/* ── Stats bar ── */}
      <section className="border-b border-border bg-white shadow-sm">
        <div className="mx-auto max-w-screen-xl px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: t("home.stats.units"),       value: stats.units || "56+", icon: Building2, color: "#0F2A4A" },
            { label: t("home.stats.departments"), value: stats.departments || "10", icon: Users,     color: "#0D9488" },
            { label: t("home.stats.regions"),     value: "8",                  icon: MapPin,     color: "#D97706" },
            { label: "Active Tasks",              value: "48",                 icon: Activity,   color: "#0F2A4A" },
          ].map(({ label, value, icon: Icon, color }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3">
              <div className="rounded-lg p-2.5" style={{ backgroundColor: `${color}15` }}>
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

      <div className="mx-auto max-w-screen-xl px-6 py-10 space-y-12 bg-[#F8FAFC]">

        {/* ── Quick links ── */}
        <section>
          <h2 className="text-lg font-bold mb-4" style={{ color: "#0F2A4A" }}>{t("home.quickLinks")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { to: "/org-chart",          icon: Network,   labelKey: "nav.orgChart",         color: "#0F2A4A", desc: am ? "መስተጋብራዊ ድርጅት ቻርት" : "Interactive visual org diagram" },
              { to: "/directory",          icon: Grid3x3,   labelKey: "nav.directory",         color: "#0D9488", desc: am ? "የሚፈለጉ ክፍሎች ማውጫ" : "Searchable unit directory" },
            ].map(({ to, icon: Icon, labelKey, color, desc }) => (
              <Link key={to} to={to}
                className="group flex items-center gap-4 p-5 rounded-xl bg-white hover:shadow-lg transition-all hover:-translate-y-0.5"
                style={{ border: `1px solid ${color}25` }}>
                <div className="rounded-xl p-3" style={{ backgroundColor: `${color}12` }}>
                  <Icon className="h-6 w-6" style={{ color }} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm" style={{ color: "#1E293B" }}>{t(labelKey)}</p>
                  <p className={`text-xs text-muted-foreground ${am ? "font-ethiopic" : ""}`}>{desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" style={{ color }} />
              </Link>
            ))}
          </div>
        </section>

        {/* ── Gallery preview strip ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold" style={{ color: "#0F2A4A" }}>
              {am ? "ምስሎቻችን" : "Photo Gallery"}
            </h2>
            <Link to="/gallery"
              className="flex items-center gap-1.5 text-sm font-semibold transition-colors"
              style={{ color: "#0D9488" }}
              onMouseEnter={e => e.currentTarget.style.color = "#0F2A4A"}
              onMouseLeave={e => e.currentTarget.style.color = "#0D9488"}
            >
              {am ? "ሁሉንም ይመልከቱ" : "View All"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {HOME_PHOTOS.map((photo, i) => (
              <Link key={photo.id} to="/gallery"
                className="group relative overflow-hidden rounded-xl aspect-square block"
                style={{ border: "1px solid rgba(13,148,136,0.2)" }}>
                <motion.img
                  src={photo.src}
                  alt={am ? photo.captionAm : photo.captionEn}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }}
                  loading="lazy"
                />
                {/* Caption overlay on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-end pb-3 px-2"
                  style={{ background: "linear-gradient(to top,rgba(15,42,74,0.85),transparent)" }}>
                  <p className={`text-white text-xs font-semibold text-center ${am ? "font-ethiopic" : ""}`}>
                    {am ? photo.captionAm : photo.captionEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Featured units ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold" style={{ color: "#0F2A4A" }}>
              {am ? "ዋና ድርጅታዊ ክፍሎች" : "Key Organizational Units"}
            </h2>
            <Link to="/directory"
              className="flex items-center gap-1 text-sm font-semibold"
              style={{ color: "#0D9488" }}>
              {t("common.viewAll")} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map((unit, i) => {
              const color = getDomainColor(unit.domain);
              return (
                <motion.div key={unit.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}>
                  <Link to={`/units/${unit.slug}`}
                    className="block p-5 rounded-xl bg-white hover:shadow-lg transition-all hover:-translate-y-0.5 group h-full"
                    style={{ borderLeft: `3px solid ${color.bg}`, border: "1px solid #e2e8f0", borderLeftWidth: 3, borderLeftColor: color.bg }}>
                    <div className="flex items-start justify-between mb-3">
                      <DomainBadge domain={unit.domain} tier={unit.tier} />
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <h3 className={`font-semibold text-sm mb-1 line-clamp-2 leading-snug ${am ? "font-ethiopic" : ""}`}
                      style={{ color: "#1E293B" }}>
                      {getName(unit, lang)}
                    </h3>
                    {lang !== "am" && <p className="text-xs text-muted-foreground font-ethiopic line-clamp-1">{unit.nameAm}</p>}
                    {unit.mandateEn && (
                      <p className={`text-xs text-muted-foreground mt-2 line-clamp-2 ${am ? "font-ethiopic" : ""}`}>
                        {lang === "am" ? unit.mandateAm : unit.mandateEn}
                      </p>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Domain color legend ── */}
        <section className="rounded-xl bg-white p-5 border border-border">
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
            {am ? "የክፍፍል ቀለም ማብራሪያ" : "Division Color Legend"}
          </h2>
          <div className="flex flex-wrap gap-4">
            {[
              ["GOVERNANCE","Executive & Governance"],
              ["EXECUTIVE_SUPPORT","Executive Support"],
              ["TECHNICAL_REGULATION","Technical Regulation"],
              ["INSPECTION_COMPLIANCE","Inspection & Compliance"],
              ["ADMIN_SUPPORT","Admin & Support"],
              ["CROSS_CUTTING","Cross-Cutting"],
              ["REGIONAL","Regional Offices"],
            ].map(([domain, label]) => {
              const c = getDomainColor(domain);
              return (
                <div key={domain} className="flex items-center gap-2 text-xs" style={{ color: "#1E293B" }}>
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.bg }} />
                  {am ? t(`domains.${domain}`) : label}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
