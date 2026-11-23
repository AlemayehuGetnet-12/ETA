import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Phone, Mail, MapPin, Globe, ArrowRight } from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";

// ── Official ETA Palette ──────────────────────────────────────
// #0F2A4A  Deep Navy Blue   — footer background
// #0D9488  Electric Teal    — icons, arrow accents
// #D97706  Warm Amber       — section headings, subscribe CTA
// white/70                  — body text on dark bg

const QUICK_LINKS = [
  { to: "/",                  labelEn: "Home",             labelAm: "መነሻ" },
  { to: "/about",             labelEn: "About ETA",        labelAm: "ስለ ኢቴአ" },
  { to: "/org-chart",         labelEn: "Org Chart",        labelAm: "ድርጅት ቻርት" },
  { to: "/directory",         labelEn: "Directory",        labelAm: "ማውጫ" },
  { to: "/regional-branches", labelEn: "Regional Offices", labelAm: "የክልል ጽ/ቤቶች" },
  { to: "/contact",           labelEn: "Contact Us",       labelAm: "ያናግሩን" },
];

const DIRECTORATES = [
  { to: "/units/internal-audit-directorate",               labelEn: "Internal Audit",      labelAm: "የውስጥ ኦዲት" },
  { to: "/units/legal-affairs-directorate",                labelEn: "Legal Affairs",        labelAm: "የህግ ጉዳዮች" },
  { to: "/units/research-development-directorate",         labelEn: "Research & Dev",       labelAm: "ምርምርና ልማት" },
  { to: "/units/market-surveillance-directorate",          labelEn: "Market Surveillance",  labelAm: "የገበያ ቅኝት" },
  { to: "/units/standardization-metrology-directorate",    labelEn: "Standardization",      labelAm: "ደረጃዎችና ሜትሮሎጂ" },
  { to: "/units/technology-transfer-innovation-directorate", labelEn: "Tech Transfer",      labelAm: "ቴክ ሽግግርና ኢኖቬሽን" },
];

export default function Footer() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  return (
    <footer style={{ backgroundColor: "#0F2A4A", color: "#fff" }}>

      {/* Teal top accent line */}
      <div className="h-[3px] w-full" style={{ backgroundColor: "#0D9488" }} />

      <div className="mx-auto max-w-screen-xl px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* ── Col 1: Brand + Contact ── */}
          <div className="lg:col-span-1 space-y-5">
            {/* Logo — white on dark navy */}
            <div>
              <ETALogo size="md" invert={true} />
            </div>

            <p className={`text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}
              style={{ color: "rgba(255,255,255,0.65)" }}>
              {am
                ? "ኢቴአ ደህናና ፈጠራ-ተኮር ቴክኖሎጂ ስነ-ምህዳር ለኢትዮጵያ ሕዝብ ለማቅረብ የሚሠራ ብሔራዊ ቴክኒካዊ ቁጥጥር ባለስልጣን ነው።"
                : "ETA is Ethiopia's national technology regulatory authority — ensuring every technology in use is safe, certified, and contributing to national development."}
            </p>

            <div className="space-y-2.5 pt-1">
              {[
                { href: "tel:+251587716770", icon: Phone, text: "+251-587716770" },
                { href: "mailto:info@eta.gov.et", icon: Mail, text: "info@eta.gov.et" },
                { href: "https://eta.gov.et", icon: Globe, text: "www.eta.gov.et", external: true },
              ].map(({ href, icon: Icon, text, external }) => (
                <a key={href} href={href} {...(external ? { target:"_blank", rel:"noreferrer" } : {})}
                  className="flex items-center gap-2.5 text-sm transition-colors group"
                  style={{ color: "rgba(255,255,255,0.65)" }}
                  onMouseEnter={e => e.currentTarget.style.color = "#D97706"}
                  onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.65)"}
                >
                  <Icon className="h-4 w-4 shrink-0 transition-colors" style={{ color: "#0D9488" }} />
                  {text}
                </a>
              ))}
              <div className="flex items-start gap-2.5 text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                <MapPin className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "#0D9488" }} />
                <span className={am ? "font-ethiopic" : ""}>
                  {am ? "ቦሌ ክፍለ ከተማ፣ አዲስ አበባ፣ ኢትዮጵያ" : "Bole Sub-City, Addis Ababa, Ethiopia"}
                </span>
              </div>
            </div>
          </div>

          {/* ── Col 2: Quick Links ── */}
          <div>
            <h3 className={`text-sm font-bold uppercase tracking-widest mb-5 ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#D97706" }}>
              {am ? "ፈጣን አገናኞች" : "Quick Links"}
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map(({ to, labelEn, labelAm }) => (
                <li key={to}>
                  <Link to={to}
                    className={`flex items-center gap-1.5 text-sm transition-all ${am ? "font-ethiopic" : ""}`}
                    style={{ color: "rgba(255,255,255,0.65)" }}
                    onMouseEnter={e => { e.currentTarget.style.color="#fff"; e.currentTarget.style.gap="10px"; }}
                    onMouseLeave={e => { e.currentTarget.style.color="rgba(255,255,255,0.65)"; e.currentTarget.style.gap="6px"; }}
                  >
                    <ArrowRight className="h-3 w-3 shrink-0" style={{ color: "#0D9488" }} />
                    {am ? labelAm : labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 3: Directorates ── */}
          <div>
            <h3 className={`text-sm font-bold uppercase tracking-widest mb-5 ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#D97706" }}>
              {am ? "ዳይሬክቶሬቶች" : "Key Directorates"}
            </h3>
            <ul className="space-y-2.5">
              {DIRECTORATES.map(({ to, labelEn, labelAm }) => (
                <li key={to}>
                  <Link to={to}
                    className={`flex items-center gap-1.5 text-sm transition-all ${am ? "font-ethiopic" : ""}`}
                    style={{ color: "rgba(255,255,255,0.65)" }}
                    onMouseEnter={e => { e.currentTarget.style.color="#fff"; e.currentTarget.style.gap="10px"; }}
                    onMouseLeave={e => { e.currentTarget.style.color="rgba(255,255,255,0.65)"; e.currentTarget.style.gap="6px"; }}
                  >
                    <ArrowRight className="h-3 w-3 shrink-0" style={{ color: "#0D9488" }} />
                    {am ? labelAm : labelEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Col 4: Office Hours + Subscribe ── */}
          <div>
            <h3 className={`text-sm font-bold uppercase tracking-widest mb-5 ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#D97706" }}>
              {am ? "ሰዓቶች" : "Office Hours"}
            </h3>

            <div className="space-y-2.5 text-sm mb-6">
              {[
                { day: am ? "ሰኞ–አርብ" : "Mon – Fri", time: "8:30 AM – 5:30 PM", closed: false },
                { day: am ? "ቅዳሜ"    : "Saturday",  time: "9:00 AM – 1:00 PM", closed: false },
                { day: am ? "እሑድ"    : "Sunday",    time: am ? "ዝጉ" : "Closed", closed: true },
              ].map(({ day, time, closed }) => (
                <div key={day} className="flex justify-between items-center">
                  <span className={am ? "font-ethiopic" : ""} style={{ color: "rgba(255,255,255,0.6)" }}>{day}</span>
                  <span className="font-semibold" style={{ color: closed ? "#f87171" : "#fff" }}>{time}</span>
                </div>
              ))}
            </div>

            {/* Subscribe box */}
            <div className="p-4 rounded-xl" style={{ backgroundColor: "rgba(13,148,136,0.15)", border: "1px solid rgba(13,148,136,0.3)" }}>
              <p className={`text-xs font-semibold mb-2.5 ${am ? "font-ethiopic" : ""}`} style={{ color: "#D97706" }}>
                {am ? "ለዜናዎቻችን ይመዝገቡ" : "Subscribe to our updates"}
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder={am ? "ኢሜይልዎ" : "Your email"}
                  className="flex-1 px-3 py-2 rounded-lg text-xs text-white placeholder:text-white/30 focus:outline-none focus:ring-1"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    focusRingColor: "#0D9488",
                  }}
                />
                <button className="px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                  style={{ backgroundColor: "#D97706", color: "#fff" }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = "#B45309"}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = "#D97706"}
                >
                  {am ? "ሂድ" : "Go"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="mx-auto max-w-screen-xl px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Teal + Amber dots = ETA brand accent */}
            <div className="flex gap-1.5 items-center">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#0D9488" }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#D97706" }} />
            </div>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
              © {new Date().getFullYear()} Ethiopian Technology Authority · All rights reserved
            </p>
          </div>
          <p className="text-xs font-ethiopic" style={{ color: "rgba(255,255,255,0.4)" }}>
            © {new Date().getFullYear()} የኢትዮጵያ ቴክኖሎጂ ባለስልጣን · መብቱ በህግ የተጠበቀ ነው
          </p>
        </div>
      </div>
    </footer>
  );
}
