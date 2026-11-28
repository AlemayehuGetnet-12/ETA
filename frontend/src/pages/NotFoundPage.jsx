import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Home, ArrowLeft, Search, Network, Grid3x3 } from "lucide-react";

export default function NotFoundPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
      style={{ backgroundColor: "#F8FAFC" }}>

      {/* 404 visual */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        {/* Large 404 text with ETA color accent */}
        <div className="relative select-none">
          <span className="text-[8rem] md:text-[12rem] font-black leading-none"
            style={{ color: "rgba(15,42,74,0.07)" }}>
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              {/* ETA logo mark inline SVG */}
              <svg width="64" height="64" viewBox="0 0 88 88" fill="none" className="mx-auto mb-3">
                {/* Gear */}
                {Array.from({length:12},(_,i)=>{
                  const a=(i*30-90)*(Math.PI/180);
                  return (
                    <rect key={i}
                      x={44+Math.cos(a)*37-4} y={44+Math.sin(a)*37-7}
                      width={8} height={14} rx={2}
                      transform={`rotate(${i*30} ${44+Math.cos(a)*37} ${44+Math.sin(a)*37})`}
                      fill="#0F2A4A"/>
                  );
                })}
                <circle cx="44" cy="44" r="27" fill="#0F2A4A"/>
                <circle cx="44" cy="44" r="20" fill="#274E8F"/>
                <circle cx="44" cy="44" r="5.5" fill="#0F2A4A"/>
                {/* Atom */}
                <circle cx="44" cy="44" r="4" fill="white"/>
                <ellipse cx="44" cy="44" rx="16" ry="6.5" stroke="white" strokeWidth="1.8" fill="none" transform="rotate(-40 44 44)"/>
                <ellipse cx="44" cy="44" rx="16" ry="6.5" stroke="white" strokeWidth="1.8" fill="none" transform="rotate(40 44 44)"/>
                <ellipse cx="44" cy="44" rx="6.5" ry="16" stroke="white" strokeWidth="1.5" fill="none"/>
              </svg>
              <span className="text-2xl font-black" style={{ color: "#0F2A4A" }}>404</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="max-w-md"
      >
        <h1 className={`text-2xl md:text-3xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}
          style={{ color: "#0F2A4A" }}>
          {am ? "ገጹ አልተገኘም" : "Page Not Found"}
        </h1>
        <p className={`text-muted-foreground text-sm leading-relaxed mb-2 ${am ? "font-ethiopic" : ""}`}>
          {am
            ? "እየፈለጉት ያሉት ገጽ ሊኖር ወይም ሊዛወር ወይም ሊሰረዝ ይችላል።"
            : "The page you are looking for may have been moved, renamed, or no longer exists."}
        </p>
        <p className={`text-muted-foreground text-xs font-ethiopic mb-8`}>
          {am ? "The page you are looking for may have been moved or deleted."
              : "ይፈልጉት የነበረው ገጽ ሊዛወር ወይም ሊሰረዝ ይችላል።"}
        </p>

        {/* Quick action buttons */}
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-white transition-all hover:scale-[1.03]"
            style={{ backgroundColor: "#0F2A4A" }}>
            <Home className="h-4 w-4" />
            {am ? "መነሻ" : "Go Home"}
          </Link>
          <Link to="/directory"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all border-2 hover:scale-[1.03]"
            style={{ borderColor: "#0D9488", color: "#0D9488" }}>
            <Grid3x3 className="h-4 w-4" />
            {am ? "ማውጫ" : "Directory"}
          </Link>
          <Link to="/org-chart"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all border-2 hover:scale-[1.03]"
            style={{ borderColor: "#D97706", color: "#D97706" }}>
            <Network className="h-4 w-4" />
            {am ? "ድርጅት ቻርት" : "Org Chart"}
          </Link>
        </div>
      </motion.div>

      {/* Teal bottom accent */}
      <div className="fixed bottom-0 left-0 w-full h-1" style={{ backgroundColor: "#0D9488" }} />
    </div>
  );
}
