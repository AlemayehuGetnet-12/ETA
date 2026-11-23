import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, X } from "lucide-react";
import { orgApi } from "@/lib/api";
import { getName, getDomainColor, cn } from "@/lib/utils";

export default function CommandPalette({ open, onClose }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(0);
  const inputRef = useRef(null);

  // Focus input when opened
  useEffect(() => {
    if (open) { setQuery(""); setSelected(0); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  // Search with debounce
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await orgApi.list({ search: query });
        setResults(data.slice(0, 12));
        setSelected(0);
      } catch { setResults([]); }
      finally { setLoading(false); }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setSelected((s) => Math.min(s + 1, results.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)); }
      if (e.key === "Enter" && results[selected]) { go(results[selected]); }
      if (e.key === "Escape") { onClose(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, results, selected]);

  // Global ⌘K / Ctrl+K
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); open ? onClose() : null; }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const go = (unit) => {
    const isRegional = unit.tier === "REGIONAL";
    navigate(isRegional ? `/regional-branches/${unit.slug}` : `/units/${unit.slug}`);
    onClose();
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[15vh]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -10 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-xl mx-4 bg-card rounded-xl border border-border shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {query && (
              <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            )}
            <kbd className="hidden md:block text-xs bg-muted border border-border rounded px-1.5 py-0.5 font-mono text-muted-foreground">ESC</kbd>
          </div>

          {/* Results */}
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {loading && (
              <div className="p-6 text-center text-sm text-muted-foreground">{t("common.loading")}</div>
            )}
            {!loading && query && results.length === 0 && (
              <div className="p-6 text-center text-sm text-muted-foreground">{t("search.noResults")}</div>
            )}
            {!loading && results.map((unit, i) => {
              const color = getDomainColor(unit.domain);
              const isActive = i === selected;
              return (
                <button
                  key={unit.id}
                  onMouseEnter={() => setSelected(i)}
                  onClick={() => go(unit)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors",
                    isActive ? "bg-accent" : "hover:bg-accent"
                  )}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: color.bg }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{getName(unit, lang)}</p>
                    {lang !== "am" && unit.nameAm && (
                      <p className="text-xs text-muted-foreground font-ethiopic truncate">{unit.nameAm}</p>
                    )}
                    {lang === "am" && unit.nameEn && (
                      <p className="text-xs text-muted-foreground truncate">{unit.nameEn}</p>
                    )}
                  </div>
                  <span
                    className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: color.bg }}
                  >
                    {t(`tiers.${unit.tier}`)}
                  </span>
                  {isActive && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                </button>
              );
            })}
            {!query && (
              <div className="p-4 text-center text-sm text-muted-foreground">
                {t("search.hint")}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
