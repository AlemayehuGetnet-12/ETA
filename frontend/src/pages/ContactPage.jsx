import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  MapPin, Phone, Mail, Clock, Send, CheckCircle2,
  Building2, Globe, MessageSquare
} from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

const OFFICES = [
  {
    nameEn: "Addis Ababa Headquarters",
    nameAm: "አዲስ አበባ ዋና መ/ቤት",
    addressEn: "Bole Sub-City, Woreda 03, Addis Ababa, Ethiopia",
    addressAm: "ቦሌ ክፍለ ከተማ፣ ወረዳ 03፣ አዲስ አበባ፣ ኢትዮጵያ",
    phone: "+251-587716770",
    email: "info@eta.gov.et",
    isHQ: true,
  },
  {
    nameEn: "Adama Branch",
    nameAm: "አዳማ ቅርንጫፍ",
    addressEn: "Adama, Oromia Region",
    addressAm: "አዳማ፣ ኦሮሚያ ክልል",
    phone: "+251-22-111-0001",
    email: "adama@eta.gov.et",
  },
  {
    nameEn: "Bahir Dar Branch",
    nameAm: "ባህር ዳር ቅርንጫፍ",
    addressEn: "Bahir Dar, Amhara Region",
    addressAm: "ባህር ዳር፣ አማራ ክልል",
    phone: "+251-58-220-0001",
    email: "bahirdar@eta.gov.et",
  },
  {
    nameEn: "Hawassa Branch",
    nameAm: "ሀዋሳ ቅርንጫፍ",
    addressEn: "Hawassa, Sidama Region",
    addressAm: "ሀዋሳ፣ ሲዳማ ክልል",
    phone: "+251-46-220-0001",
    email: "hawassa@eta.gov.et",
  },
];

const DEPARTMENTS = [
  { nameEn: "General Inquiries", nameAm: "አጠቃላይ ጥያቄዎች", email: "info@eta.gov.et", color: "#15803D" },
  { nameEn: "Technical Regulation", nameAm: "ቴክኒካዊ ቁጥጥር", email: "technical@eta.gov.et", color: "#059669" },
  { nameEn: "Inspection & Compliance", nameAm: "ኢንስፔክሽን", email: "inspection@eta.gov.et", color: "#DC2626" },
  { nameEn: "Legal Affairs", nameAm: "የህግ ጉዳዮች", email: "legal@eta.gov.et", color: "#CA8A04" },
  { nameEn: "Media & PR", nameAm: "ሚዲያ እና ህዝብ ግንኙነት", email: "media@eta.gov.et", color: "#65A30D" },
];

export default function ContactPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const am = lang === "am";

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate send
    setTimeout(() => { setLoading(false); setSent(true); }, 1200);
  };

  return (
    <div className="min-h-full">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-[#15803D] px-6 py-16 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 -right-10 w-72 h-72 bg-[#EAB308] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#DC2626] rounded-full blur-3xl" />
        </div>
        {/* Flag tricolor top bar */}
        <div className="absolute top-0 left-0 w-full flex h-2">
          <div className="flex-1 bg-[#15803D]" />
          <div className="flex-1 bg-[#EAB308]" />
          <div className="flex-1 bg-[#DC2626]" />
        </div>
        <div className="relative mx-auto max-w-screen-lg text-center">
          <motion.div {...fadeUp(0)}>
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
              <MessageSquare className="h-4 w-4" />
              {am ? "ያግኙን" : "Get in Touch"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ያናግሩን" : "Contact Us"}
            </h1>
            <p className="text-white/70 font-ethiopic text-lg mb-1">ያናግሩን</p>
            <p className={`text-white/70 max-w-xl mx-auto ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ለጥያቄዎ፣ ቅሬታዎ ወይም ለትብብር ሀሳቦ ቡድናችን ሁልጊዜ ዝግጁ ነው።"
                : "Our team is always ready to assist with your inquiries, complaints, or partnership proposals."}
            </p>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-screen-xl px-6 py-14 grid lg:grid-cols-5 gap-10">
        {/* ── Left: Info ── */}
        <div className="lg:col-span-2 space-y-8">
          {/* HQ Contact */}
          <motion.div {...fadeUp(0.1)}>
            <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${am ? "font-ethiopic" : ""}`}>
              <Building2 className="h-5 w-5 text-[#15803D]" />
              {am ? "ዋና መ/ቤት" : "Headquarters"}
            </h2>
            <div className="rounded-2xl border-2 border-[#15803D] bg-[#DCFCE7]/30 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#15803D] mt-0.5 shrink-0" />
                <div>
                  <p className={`text-sm font-semibold ${am ? "font-ethiopic" : ""}`}>
                    {am ? "አዲስ አበባ ዋና መ/ቤት" : "Addis Ababa Headquarters"}
                  </p>
                  <p className={`text-sm text-muted-foreground mt-0.5 ${am ? "font-ethiopic" : ""}`}>
                    {am
                      ? "ቦሌ ክፍለ ከተማ፣ ወረዳ 03፣ አዲስ አበባ፣ ኢትዮጵያ"
                      : "Bole Sub-City, Woreda 03, Addis Ababa, Ethiopia"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-[#15803D] shrink-0" />
                <div>
                  <p className="text-sm font-semibold">+251-587716770</p>
                  <p className="text-xs text-muted-foreground">
                    {am ? "ዋና ስልክ" : "Main Line"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-[#15803D] shrink-0" />
                <div>
                  <p className="text-sm font-semibold">info@eta.gov.et</p>
                  <p className="text-xs text-muted-foreground">
                    {am ? "ዋና ኢሜይል" : "General Email"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-[#15803D] shrink-0" />
                <div>
                  <p className="text-sm font-semibold">
                    {am ? "ሰኞ–አርብ: 8:30AM–5:30PM" : "Mon–Fri: 8:30 AM–5:30 PM"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {am ? "የሥራ ሰዓት (EAT)" : "Office Hours (EAT)"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-[#15803D] shrink-0" />
                <a href="https://eta.gov.et" target="_blank" rel="noreferrer"
                  className="text-sm font-semibold text-[#15803D] hover:underline">
                  www.eta.gov.et
                </a>
              </div>
            </div>
          </motion.div>

          {/* Department emails */}
          <motion.div {...fadeUp(0.2)}>
            <h2 className={`text-lg font-bold mb-4 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ክፍሎች" : "Department Contacts"}
            </h2>
            <div className="space-y-2">
              {DEPARTMENTS.map((d) => (
                <div key={d.email}
                  className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors"
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${am ? "font-ethiopic" : ""}`}>
                      {am ? d.nameAm : d.nameEn}
                    </p>
                  </div>
                  <a href={`mailto:${d.email}`}
                    className="text-xs text-[#15803D] hover:underline font-mono shrink-0">
                    {d.email}
                  </a>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── Right: Form ── */}
        <div className="lg:col-span-3">
          <motion.div {...fadeUp(0.15)}>
            <h2 className={`text-lg font-bold mb-6 ${am ? "font-ethiopic" : ""}`}>
              {am ? "መልዕክት ይላኩ" : "Send a Message"}
            </h2>

            {sent ? (
              <div className="rounded-2xl border-2 border-[#15803D] bg-[#DCFCE7]/40 p-12 text-center">
                <CheckCircle2 className="h-14 w-14 text-[#15803D] mx-auto mb-4" />
                <h3 className={`text-xl font-bold text-[#15803D] mb-2 ${am ? "font-ethiopic" : ""}`}>
                  {am ? "መልዕክትዎ ተልኳል!" : "Message Sent!"}
                </h3>
                <p className={`text-muted-foreground ${am ? "font-ethiopic" : ""}`}>
                  {am
                    ? "ቡድናችን በ24-48 ሰዓታት ውስጥ ምላሽ ይሰጥዎታል።"
                    : "Our team will respond within 24–48 business hours."}
                </p>
                <button onClick={() => setSent(false)}
                  className="mt-6 px-5 py-2 bg-[#15803D] text-white rounded-lg hover:bg-[#166534] transition-colors text-sm font-semibold">
                  {am ? "ሌላ መልዕክት ላኩ" : "Send Another"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${am ? "font-ethiopic" : ""}`}>
                      {am ? "ሙሉ ስም *" : "Full Name *"}
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder={am ? "አለማየሁ ጌኖ" : "Alemayehu Geno"}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D] transition-all"
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${am ? "font-ethiopic" : ""}`}>
                      {am ? "ኢሜይል *" : "Email Address *"}
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder="alemayehu@example.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${am ? "font-ethiopic" : ""}`}>
                    {am ? "ርዕስ *" : "Subject *"}
                  </label>
                  <input
                    required
                    value={form.subject}
                    onChange={e => setForm({ ...form, subject: e.target.value })}
                    placeholder={am ? "የጥያቄዎ ርዕስ" : "Subject of your inquiry"}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D] transition-all"
                  />
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${am ? "font-ethiopic" : ""}`}>
                    {am ? "መልዕክት *" : "Message *"}
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    placeholder={am ? "መልዕክትዎን እዚህ ይጻፉ..." : "Write your message here..."}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D] transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#15803D] text-white font-semibold rounded-xl hover:bg-[#166534] transition-colors disabled:opacity-60 text-base"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      {am ? "በመላክ ላይ..." : "Sending..."}
                    </span>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {am ? "ላክ" : "Send Message"}
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>

      {/* ── Branch Offices Grid ── */}
      <section className="bg-muted/30 px-6 py-14 border-t border-border">
        <div className="mx-auto max-w-screen-xl">
          <h2 className={`text-xl font-bold mb-8 text-center ${am ? "font-ethiopic" : ""}`}>
            {am ? "ሌሎቹ ቅርንጫፎቻችን" : "Branch & Regional Offices"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFICES.filter(o => !o.isHQ).map((o, i) => (
              <motion.div key={o.nameEn} {...fadeUp(i * 0.07)}
                className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4 text-[#15803D] shrink-0" />
                  <h3 className={`font-semibold text-sm ${am ? "font-ethiopic" : ""}`}>
                    {am ? o.nameAm : o.nameEn}
                  </h3>
                </div>
                <p className={`text-xs text-muted-foreground mb-3 ${am ? "font-ethiopic" : ""}`}>
                  {am ? o.addressAm : o.addressEn}
                </p>
                <div className="space-y-1">
                  <a href={`tel:${o.phone}`} className="flex items-center gap-2 text-xs hover:text-[#15803D] transition-colors">
                    <Phone className="h-3.5 w-3.5" /> {o.phone}
                  </a>
                  <a href={`mailto:${o.email}`} className="flex items-center gap-2 text-xs hover:text-[#15803D] transition-colors">
                    <Mail className="h-3.5 w-3.5" /> {o.email}
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
