import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";

const QUICK_LINKS = [
  { to: "/",                       labelEn: "Home",             labelAm: "መነሻ" },
  { to: "/about",                  labelEn: "About ETA",        labelAm: "ስለ ኢቴአ" },
  { to: "/services/radiation-nuclear", labelEn: "Radiation & Nuclear", labelAm: "ጨረራ እና ኒውክሌር" },
  { to: "/services/industrial",    labelEn: "Industrial Sector", labelAm: "ኢንዱስትሪ ዘርፍ" },
  { to: "/news/latest",            labelEn: "Latest News",      labelAm: "አዳዲስ ዜናዎች" },
  { to: "/news/vacancies",         labelEn: "Vacancies",        labelAm: "ክፍት ቦታዎች" },
  { to: "/resources/publications", labelEn: "Publications",     labelAm: "ህትመቶች" },
  { to: "/faq",                    labelEn: "FAQ",               labelAm: "ተደጋጋሚ ጥያቄዎች" },
  { to: "/contact",                labelEn: "Contact Us",       labelAm: "ያናግሩን" },
];

// Social media links
const SOCIALS = [
  {
    label: "Telegram",
    href:  "https://t.me/EthiopianTechnologyAuthority",
    color: "#2CA5E0",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
      </svg>
    ),
  },
  {
    label: "YouTube",
    href:  "https://www.youtube.com/@EthiopianTechnologyAuthority",
    color: "#FF0000",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
  },
  {
    label: "X (Twitter)",
    href:  "https://twitter.com/ETA_Ethiopia",
    color: "#000000",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
      </svg>
    ),
  },
  {
    label: "Facebook",
    href:  "https://www.facebook.com/EthiopianTechnologyAuthority",
    color: "#1877F2",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
      </svg>
    ),
  },
  {
    label: "Instagram",
    href:  "https://www.instagram.com/eta_ethiopia",
    color: "#E1306C",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href:  "https://www.linkedin.com/company/ethiopian-technology-authority",
    color: "#0A66C2",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
      </svg>
    ),
  },
];

export default function Footer() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  return (
    <footer style={{ backgroundColor: "#0F2A4A", color: "#fff" }}>

      {/* Teal top accent line */}
      <div className="h-[1.5px] w-full" style={{ backgroundColor: "#0D9488" }} />

      <div className="mx-auto max-w-screen-xl px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* ── Col 1: Brand + Contact ── */}
          <div className="space-y-3">
            <div>
              <ETALogo size="sm" invert={true} />
            </div>

            <p className={`text-xs leading-relaxed ${am ? "font-ethiopic" : ""}`}
              style={{ color: "rgba(255,255,255,0.6)" }}>
              {am
                ? "ኢቴአ ብሔራዊ ቴክኒካዊ ቁጥጥር ባለስልጣን ነው።"
                : "ETA — Ethiopia's national technology regulatory authority."}
            </p>

            {/* Contact */}
            <div className="space-y-1.5">
              {[
                { href: "tel:+251587716770", icon: Phone, text: "+251-587716770" },
                { href: "mailto:info@eta.gov.et", icon: Mail, text: "info@eta.gov.et" },
              ].map(({ href, icon: Icon, text }) => (
                <a key={href} href={href}
                  className="flex items-center gap-2 text-xs transition-colors"
                  style={{ color: "rgba(255,255,255,0.6)" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#D97706"}
                  onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.6)"}
                >
                  <Icon className="h-3 w-3 shrink-0" style={{ color: "#0D9488" }} />
                  {text}
                </a>
              ))}
              <div className="flex items-start gap-2 text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
                <MapPin className="h-3 w-3 shrink-0 mt-0.5" style={{ color: "#0D9488" }} />
                <span className={am ? "font-ethiopic" : ""}>
                  {am ? "ቦሌ ክፍለ ከተማ፣ አዲስ አበባ" : "Bole Sub-City, Addis Ababa"}
                </span>
              </div>
            </div>

            {/* Social icons */}
            <div>
              <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${am ? "font-ethiopic" : ""}`}
                style={{ color: "#D97706" }}>
                {am ? "ተከተሉን" : "Follow Us"}
              </p>
              <div className="flex gap-2">
                {SOCIALS.map(({ label, href, color, icon }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer"
                    title={label}
                    className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:scale-110"
                    style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)" }}
                    onMouseEnter={e => { e.currentTarget.style.backgroundColor = color; e.currentTarget.style.color = "#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; }}
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* ── Col 2: Quick Links ── */}
          <div>
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-3 ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#D97706" }}>
              {am ? "ፈጣን አገናኞች" : "Quick Links"}
            </h3>
            <ul className="space-y-1.5">
              {QUICK_LINKS.map(({ to, labelEn, labelAm }) => (
                <li key={to}>
                  <Link to={to}
                    className={`flex items-center gap-1.5 text-xs transition-colors hover:text-white ${am ? "font-ethiopic" : ""}`}
                    style={{ color: "rgba(255,255,255,0.6)" }}
                  >
                    <ArrowRight className="h-2.5 w-2.5 shrink-0" style={{ color: "#0D9488" }} />
                    {am ? labelAm : labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 3: Subscribe ── */}
          <div>
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-3 ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#D97706" }}>
              {am ? "ለዜናዎቻችን ይመዝገቡ" : "Newsletter"}
            </h3>
            <p className={`text-xs mb-3 leading-relaxed ${am ? "font-ethiopic" : ""}`}
              style={{ color: "rgba(255,255,255,0.55)" }}>
              {am
                ? "ስለ አዳዲስ ደንቦች፣ ዜናዎች እና ዝግጅቶች ለማወቅ ይመዝገቡ።"
                : "Subscribe for the latest regulations, news and events from ETA."}
            </p>
            <div className="p-3 rounded-lg" style={{ backgroundColor: "rgba(13,148,136,0.12)", border: "1px solid rgba(13,148,136,0.25)" }}>
              <div className="flex gap-1.5">
                <input type="email" placeholder={am ? "ኢሜይልዎ" : "Your email"}
                  className={`flex-1 px-2 py-1.5 rounded text-[11px] text-white placeholder:text-white/30 focus:outline-none focus:ring-1 ${am ? "font-ethiopic" : ""}`}
                  style={{ backgroundColor: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
                />
                <button
                  className={`px-3 py-1.5 rounded text-[11px] font-bold transition-colors ${am ? "font-ethiopic" : ""}`}
                  style={{ backgroundColor: "#D97706", color: "#fff" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "#B45309"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "#D97706"}
                >
                  {am ? "ሂድ" : "Go"}
                </button>
              </div>
            </div>

            {/* ETA website link */}
            <a href="https://eta.gov.et" target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 mt-3 text-xs transition-colors hover:text-white"
              style={{ color: "rgba(255,255,255,0.5)" }}>
              <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              www.eta.gov.et
            </a>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="mx-auto max-w-screen-xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#0D9488" }} />
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#D97706" }} />
            </div>
            <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
              © {new Date().getFullYear()} Ethiopian Technology Authority
            </p>
          </div>
          <p className="text-[11px] font-ethiopic" style={{ color: "rgba(255,255,255,0.4)" }}>
            © {new Date().getFullYear()} የኢትዮጵያ ቴክኖሎጂ ባለስልጣን
          </p>
        </div>
      </div>

    </footer>
  );
}
