import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { X, ZoomIn, ChevronLeft, ChevronRight, Images, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────
// ETA GALLERY — Free-license Unsplash images matching ETA work.
// 👉 To use real ETA photos: replace each `src` and `thumb` URL
//    with your actual photo URL. Keep the same object structure.
// ─────────────────────────────────────────────────────────────
export const GALLERY_IMAGES = [
  // ── Headquarters & Offices ────────────────────────────────
  {
    id: 1, category: "offices",
    categoryEn: "Headquarters & Offices",    categoryAm: "ዋና መ/ቤት እና ጽ/ቤቶች",
    titleEn: "ETA Headquarters — Addis Ababa", titleAm: "ኢቴአ ዋና መ/ቤት — አዲስ አበባ",
    src:   "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=500&q=75",
  },
  {
    id: 2, category: "offices",
    categoryEn: "Headquarters & Offices",    categoryAm: "ዋና መ/ቤት እና ጽ/ቤቶች",
    titleEn: "ETA Administration Building",   titleAm: "ኢቴአ የአስተዳደር ሕንፃ",
    src:   "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=500&q=75",
  },
  {
    id: 3, category: "offices",
    categoryEn: "Headquarters & Offices",    categoryAm: "ዋና መ/ቤት እና ጽ/ቤቶች",
    titleEn: "Board of Directors Meeting Room", titleAm: "የዳይሬክተሮች ቦርድ አዳራሽ",
    src:   "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=500&q=75",
  },
  // ── Laboratory & Inspection ───────────────────────────────
  {
    id: 4, category: "lab",
    categoryEn: "Laboratory & Inspection",   categoryAm: "ላቦራቶሪ እና ኢንስፔክሽን",
    titleEn: "Chemical Technology Laboratory", titleAm: "የኬሚካል ቴክኖሎጂ ላቦራቶሪ",
    src:   "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=500&q=75",
  },
  {
    id: 5, category: "lab",
    categoryEn: "Laboratory & Inspection",   categoryAm: "ላቦራቶሪ እና ኢንስፔክሽን",
    titleEn: "Electronics Safety Testing Lab", titleAm: "የኤሌክትሮኒክስ ደህንነት ሙከራ ላቦ",
    src:   "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&q=75",
  },
  {
    id: 6, category: "lab",
    categoryEn: "Laboratory & Inspection",   categoryAm: "ላቦራቶሪ እና ኢንስፔክሽን",
    titleEn: "Product Quality Compliance Testing", titleAm: "የምርት ጥራት ተሟሟቅ ሙከራ",
    src:   "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=500&q=75",
  },
  {
    id: 7, category: "lab",
    categoryEn: "Laboratory & Inspection",   categoryAm: "ላቦራቶሪ እና ኢንስፔክሽን",
    titleEn: "Radiation Safety Measurement",  titleAm: "የጨረራ ደህንነት ልኬት",
    src:   "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=500&q=75",
  },
  // ── Technology Regulation ─────────────────────────────────
  {
    id: 8, category: "regulation",
    categoryEn: "Technology Regulation",     categoryAm: "የቴክኖሎጂ ቁጥጥር",
    titleEn: "Industrial Technology Regulation", titleAm: "የኢንዱስትሪ ቴክኖሎጂ ቁጥጥር",
    src:   "https://images.unsplash.com/photo-1565514020179-026b92b84bb6?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1565514020179-026b92b84bb6?w=500&q=75",
  },
  {
    id: 9, category: "regulation",
    categoryEn: "Technology Regulation",     categoryAm: "የቴክኖሎጂ ቁጥጥር",
    titleEn: "Market Surveillance Operations", titleAm: "የገበያ ቅኝት ሥራዎች",
    src:   "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=500&q=75",
  },
  {
    id: 10, category: "regulation",
    categoryEn: "Technology Regulation",     categoryAm: "የቴክኖሎጂ ቁጥጥር",
    titleEn: "AI & Emerging Technology Governance", titleAm: "AI እና አዳዲስ ቴክኖሎጂ አስተዳደር",
    src:   "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=500&q=75",
  },
  // ── Staff & Training ──────────────────────────────────────
  {
    id: 11, category: "staff",
    categoryEn: "Staff & Training",          categoryAm: "ሠራተኞች እና ሥልጠና",
    titleEn: "ETA Technical Staff Workshop",  titleAm: "ኢቴአ ቴክኒካዊ ሠራተኞች ወርክሾፕ",
    src:   "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=500&q=75",
  },
  {
    id: 12, category: "staff",
    categoryEn: "Staff & Training",          categoryAm: "ሠራተኞች እና ሥልጠና",
    titleEn: "International Cooperation Conference", titleAm: "ዓለም አቀፍ ትብብር ጉባኤ",
    src:   "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=500&q=75",
  },
  {
    id: 13, category: "staff",
    categoryEn: "Staff & Training",          categoryAm: "ሠራተኞች እና ሥልጠና",
    titleEn: "ETA Leadership Forum",          titleAm: "ኢቴአ የአመራር ፎረም",
    src:   "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500&q=75",
  },
  // ── Field Operations ──────────────────────────────────────
  {
    id: 14, category: "field",
    categoryEn: "Field Operations",          categoryAm: "የሜዳ ሥራዎች",
    titleEn: "Regional Inspection — Adama",   titleAm: "የክልል ኢንስፔክሽን — አዳማ",
    src:   "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=500&q=75",
  },
  {
    id: 15, category: "field",
    categoryEn: "Field Operations",          categoryAm: "የሜዳ ሥራዎች",
    titleEn: "Electrical Equipment Inspection", titleAm: "የኤሌክትሪካል መሳሪያ ኢንስፔክሽን",
    src:   "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&q=75",
  },
  {
    id: 16, category: "field",
    categoryEn: "Field Operations",          categoryAm: "የሜዳ ሥራዎች",
    titleEn: "Market Surveillance — Addis Ababa", titleAm: "የገበያ ቅኝት — አዲስ አበባ",
    src:   "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1200&q=85",
    thumb: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=500&q=75",
  },
];

const CATEGORIES = [
  { id: "all",        labelEn: "All Photos",               labelAm: "ሁሉም ፎቶዎች" },
  { id: "offices",    labelEn: "Headquarters & Offices",   labelAm: "ዋና መ/ቤት እና ጽ/ቤቶች" },
  { id: "lab",        labelEn: "Lab & Inspection",         labelAm: "ላቦራቶሪ እና ኢንስፔክሽን" },
  { id: "regulation", labelEn: "Technology Regulation",    labelAm: "የቴክኖሎጂ ቁጥጥር" },
  { id: "staff",      labelEn: "Staff & Training",         labelAm: "ሠራተኞች እና ሥልጠና" },
  { id: "field",      labelEn: "Field Operations",         labelAm: "የሜዳ ሥራዎች" },
];

// ── Lightbox ─────────────────────────────────────────────────
function Lightbox({ images, index, onClose, onPrev, onNext }) {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const img = images[index];

  useEffect(() => {
    const fn = (e) => {
      if (e.key === "ArrowLeft")  onPrev();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "Escape")     onClose();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onPrev, onNext, onClose]);

  if (!img) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.96)" }}
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 py-3"
        style={{ background: "linear-gradient(to bottom,rgba(0,0,0,0.7),transparent)" }}>
        <span className="text-white/60 text-sm font-mono">{index + 1} / {images.length}</span>
        <button onClick={onClose}
          className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Prev */}
      <button onClick={(e) => { e.stopPropagation(); onPrev(); }}
        className="absolute left-3 p-3 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors z-10">
        <ChevronLeft className="h-7 w-7" />
      </button>

      {/* Image */}
      <motion.div
        key={img.id}
        initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.22 }}
        className="max-w-5xl w-full mx-16"
        onClick={(e) => e.stopPropagation()}
      >
        <img src={img.src} alt={am ? img.titleAm : img.titleEn}
          className="w-full max-h-[72vh] object-contain rounded-xl shadow-2xl" loading="lazy" />
        <div className="mt-5 text-center">
          <p className={`text-white font-semibold text-lg ${am ? "font-ethiopic" : ""}`}>
            {am ? img.titleAm : img.titleEn}
          </p>
          <p className={`text-white/45 text-sm mt-1 ${am ? "" : "font-ethiopic"}`}>
            {am ? img.titleEn : img.titleAm}
          </p>
          <span className="inline-block mt-3 px-4 py-1 rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: "#0D9488" }}>
            {am ? img.categoryAm : img.categoryEn}
          </span>
        </div>
      </motion.div>

      {/* Next */}
      <button onClick={(e) => { e.stopPropagation(); onNext(); }}
        className="absolute right-3 p-3 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors z-10">
        <ChevronRight className="h-7 w-7" />
      </button>

      {/* Thumbnail strip */}
      <div className="absolute bottom-0 left-0 right-0 py-3 px-4 overflow-x-auto flex gap-2 justify-center"
        style={{ background: "linear-gradient(to top,rgba(0,0,0,0.8),transparent)" }}>
        {images.map((im, i) => (
          <button key={im.id}
            onClick={(e) => { e.stopPropagation(); onNext(); /* jump to i */ }}
            className={cn(
              "h-12 w-16 rounded-md overflow-hidden shrink-0 ring-2 transition-all",
              i === index ? "ring-[#D97706] opacity-100 scale-110" : "ring-transparent opacity-40 hover:opacity-70"
            )}
          >
            <img src={im.thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>
    </motion.div>
  );
}

// ── Gallery Card ──────────────────────────────────────────────
function GalleryCard({ img, globalIndex, onClick, am }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: globalIndex * 0.035 }}
      onClick={() => onClick(globalIndex)}
      className="group relative cursor-pointer overflow-hidden rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1.5"
      style={{ border: "1px solid rgba(13,148,136,0.15)" }}
    >
      {/* Image */}
      <div className="aspect-[4/3] overflow-hidden bg-[#0F2A4A]/20">
        <img src={img.thumb} alt={am ? img.titleAm : img.titleEn}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy" />
      </div>

      {/* Hover overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4"
        style={{ background: "linear-gradient(to top,rgba(15,42,74,0.92) 0%,rgba(15,42,74,0.4) 60%,transparent 100%)" }}>
        <div className="flex items-center gap-1.5 mb-1.5">
          <ZoomIn className="h-3.5 w-3.5" style={{ color: "#D97706" }} />
          <span className={`text-[10px] font-bold uppercase tracking-wide ${am ? "font-ethiopic" : ""}`}
            style={{ color: "#0D9488" }}>
            {am ? img.categoryAm : img.categoryEn}
          </span>
        </div>
        <p className={`text-white font-semibold text-sm leading-snug ${am ? "font-ethiopic" : ""}`}>
          {am ? img.titleAm : img.titleEn}
        </p>
      </div>

      {/* Teal bottom accent */}
      <div className="absolute bottom-0 left-0 w-full h-[3px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
        style={{ backgroundColor: "#0D9488" }} />
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function GalleryPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const filtered = activeCategory === "all"
    ? GALLERY_IMAGES
    : GALLERY_IMAGES.filter(g => g.category === activeCategory);

  const openLightbox  = useCallback((idx) => setLightboxIdx(idx), []);
  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const prevImg = useCallback(() =>
    setLightboxIdx(i => (i - 1 + filtered.length) % filtered.length), [filtered.length]);
  const nextImg = useCallback(() =>
    setLightboxIdx(i => (i + 1) % filtered.length), [filtered.length]);

  return (
    <div className="min-h-full">

      {/* ── Hero ── */}
      <section className="relative px-6 py-16 text-white overflow-hidden"
        style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-25"
          style={{ background: "radial-gradient(ellipse at 25% 60%,#0D9488 0%,transparent 55%), radial-gradient(ellipse at 80% 20%,#D97706 0%,transparent 45%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#0D9488" }} />

        <div className="relative mx-auto max-w-screen-xl text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-5"
              style={{ backgroundColor: "rgba(13,148,136,0.2)", color: "#0D9488", border: "1px solid rgba(13,148,136,0.35)" }}>
              <Camera className="h-4 w-4" />
              {am ? "ፎቶ ማዕቀፍ" : "Photo Gallery"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ኢቴአ — ምስሎቻችን" : "ETA in Pictures"}
            </h1>
            <p className="text-lg font-ethiopic mb-2" style={{ color: "rgba(255,255,255,0.55)" }}>
              ኢቴአ — ምስሎቻችን
            </p>
            <p className={`max-w-xl mx-auto text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}
              style={{ color: "rgba(255,255,255,0.65)" }}>
              {am
                ? "ቢሮዎቻችን፣ ላቦራቶሪዎቻችን፣ የሜዳ ሥራዎቻችን እና ሠራተኞቻችን — ኢቴአ የኢትዮጵያ ቴክኖሎጂ ደህንነትን ሲያስጠብቅ።"
                : "Our offices, laboratories, field operations and staff — ETA safeguarding Ethiopia's technology ecosystem since 1993."}
            </p>
          </motion.div>

          {/* Stat chips */}
          <div className="flex flex-wrap justify-center gap-5 mt-8">
            {[
              { n: GALLERY_IMAGES.length, en: "Photos",     am: "ፎቶዎች" },
              { n: CATEGORIES.length - 1, en: "Categories", am: "ምድቦች" },
              { n: "HD",                  en: "Quality",    am: "ጥራት" },
            ].map(({ n, en, am: amLabel }) => (
              <div key={en} className="text-center px-5 py-2 rounded-xl"
                style={{ backgroundColor: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <p className="text-2xl font-black" style={{ color: "#D97706" }}>{n}</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>{am ? amLabel : en}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sticky filter bar ── */}
      <div className="sticky top-14 z-20 border-b shadow-lg"
        style={{ backgroundColor: "#0F2A4A", borderColor: "rgba(13,148,136,0.2)" }}>
        <div className="mx-auto max-w-screen-xl px-6">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-thin py-2.5">
            {CATEGORIES.map(cat => {
              const active = activeCategory === cat.id;
              const count  = cat.id === "all" ? GALLERY_IMAGES.length : GALLERY_IMAGES.filter(g => g.category === cat.id).length;
              return (
                <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                  className={cn("px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all shrink-0", am ? "font-ethiopic" : "")}
                  style={active
                    ? { backgroundColor: "#D97706", color: "#fff", fontWeight: 700 }
                    : { color: "rgba(255,255,255,0.65)", backgroundColor: "transparent" }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}
                >
                  {am ? cat.labelAm : cat.labelEn}
                  <span className="ml-1.5 text-[11px] opacity-55">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Grid ── */}
      <div className="mx-auto max-w-screen-xl px-6 py-10 bg-[#F8FAFC]">
        <AnimatePresence mode="wait">
          <motion.div key={activeCategory}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {filtered.map((img, idx) => (
              <GalleryCard key={img.id} img={img} globalIndex={idx} onClick={openLightbox} am={am} />
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-24" style={{ color: "#94a3b8" }}>
            <Images className="h-14 w-14 mx-auto mb-4 opacity-25" />
            <p>{am ? "ምንም ምስሎች አልተገኙም" : "No photos found"}</p>
          </div>
        )}
      </div>

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <Lightbox images={filtered} index={lightboxIdx}
            onClose={closeLightbox} onPrev={prevImg} onNext={nextImg} />
        )}
      </AnimatePresence>
    </div>
  );
}
