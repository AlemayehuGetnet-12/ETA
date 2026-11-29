import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Menu, Search, Bell, LogIn, LogOut,
  ChevronDown, Settings, User,
} from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export default function DashboardNavbar({ onMenuClick, onSearchOpen }) {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const am = i18n.language === "am";
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const toggleLang   = () => i18n.changeLanguage(am ? "en" : "am");
  const handleLogout = () => { logout(); navigate("/login"); setUserMenuOpen(false); };

  return (
    <header
      className="sticky top-0 z-30 w-full flex items-center gap-3 px-4 h-12 shrink-0"
      style={{
        backgroundColor: "#0F2A4A",
        borderBottom: "1px solid rgba(13,148,136,0.3)",
        boxShadow: "0 1px 8px rgba(0,0,0,0.25)",
      }}
    >
      {/* ── Hamburger (mobile) ── */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-1.5 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors shrink-0"
        aria-label="Toggle sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* ── Logo (mobile only — desktop logo is in sidebar) ── */}
      <div className="md:hidden shrink-0 [&_span]:!text-white [&_.w-px]:!bg-white/20">
        <ETALogo size="sm" showText={false} />
      </div>

      {/* ── Search bar ── */}
      <button
        onClick={onSearchOpen}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all flex-1 max-w-xs"
        style={{
          backgroundColor: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.55)",
        }}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.14)"}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"}
      >
        <Search className="h-3.5 w-3.5 shrink-0" style={{ color: "#0D9488" }} />
        <span className="hidden sm:block flex-1 text-left truncate">
          {am ? "ፈልግ... (Ctrl+K)" : "Search... (Ctrl+K)"}
        </span>
        <kbd
          className="hidden sm:block text-[10px] font-mono rounded px-1.5 py-0.5"
          style={{ backgroundColor: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.4)" }}
        >⌘K</kbd>
      </button>

      <div className="flex-1" />

      {/* ── Right controls ── */}
      <div className="flex items-center gap-1.5 shrink-0">

        {/* Notification bell */}
        <button
          className="relative p-1.5 rounded-lg text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {/* Dot indicator */}
          <span
            className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: "#DC2626" }}
          />
        </button>

        {/* Language toggle */}
        <motion.button
          onClick={toggleLang}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-0.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all"
          style={{ border: "1.5px solid #D97706", backgroundColor: "rgba(217,119,6,0.12)" }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = "#D97706"}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = "rgba(217,119,6,0.12)"}
        >
          <span style={{ color: !am ? "#D97706" : "rgba(255,255,255,0.4)" }}
            className="group-hover:text-white transition-colors">EN</span>
          <span style={{ color: "rgba(217,119,6,0.5)" }}>|</span>
          <span className="font-ethiopic" style={{ color: am ? "#D97706" : "rgba(255,255,255,0.4)" }}>አማ</span>
        </motion.button>

        {/* User menu / Login */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(o => !o)}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <div
                className="h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-black text-white shrink-0"
                style={{ backgroundColor: "#0D9488" }}
              >
                {(user.nameEn || "U")[0]}
              </div>
              <span className="hidden sm:block text-xs font-medium text-white/90 max-w-[80px] truncate">
                {user.nameEn}
              </span>
              <ChevronDown className="h-3 w-3 text-white/50" />
            </button>

            {/* Dropdown */}
            {userMenuOpen && (
              <div
                className="absolute right-0 top-full mt-1.5 w-48 rounded-xl overflow-hidden shadow-2xl z-50"
                style={{ backgroundColor: "#0F2A4A", border: "1px solid rgba(13,148,136,0.3)" }}
              >
                {/* User info */}
                <div className="px-4 py-3 border-b" style={{ borderColor: "rgba(13,148,136,0.2)", backgroundColor: "rgba(13,148,136,0.12)" }}>
                  <p className="text-xs font-bold text-white truncate">{user.nameEn}</p>
                  <p className="text-[11px] mt-0.5 truncate" style={{ color: "#0D9488" }}>{user.role}</p>
                </div>
                <div className="p-1.5 space-y-0.5">
                  <Link to="/login" onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/80 hover:text-white hover:bg-white/10 transition-colors">
                    <User className="h-3.5 w-3.5 text-[#0D9488]" />
                    {am ? "መገለጫ" : "Profile"}
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link to="/settings" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/80 hover:text-white hover:bg-white/10 transition-colors">
                      <Settings className="h-3.5 w-3.5 text-[#0D9488]" />
                      {am ? "ቅንብሮች" : "Settings"}
                    </Link>
                  )}
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left text-white/80 hover:text-white hover:bg-red-500/15 transition-colors">
                    <LogOut className="h-3.5 w-3.5 text-red-400" />
                    {am ? "ውጣ" : "Logout"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            style={{ backgroundColor: "#D97706", color: "#fff" }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = "#B45309"}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = "#D97706"}
          >
            <LogIn className="h-3.5 w-3.5" />
            {am ? "ስግባ" : "Login"}
          </Link>
        )}
      </div>
    </header>
  );
}
