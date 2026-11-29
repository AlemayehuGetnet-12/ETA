import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Clock, ArrowRight, Users } from "lucide-react";

const fade = (d = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: d } });

const EVENTS = [
  {
    id: 1, status: "upcoming", color: "#D97706",
    dateEn: "December 10–11, 2026", dateAm: "ታኅሳስ 1–2, 2019",
    titleEn: "National Technology Safety Forum 2026",
    titleAm: "2026 ሀገራዊ የቴክኖሎጂ ደህንነት ፎረም",
    venueEn: "Addis Ababa Sheraton Hotel, Addis Ababa",
    venueAm: "አዲስ አበባ ሸራተን ሆቴል፣ አዲስ አበባ",
    timeEn: "8:30 AM – 5:00 PM",
    descEn: "Annual national forum bringing together government bodies, the private sector, academia and international partners to review Ethiopia's technology regulatory landscape.",
    descAm: "መንግሥት፣ ግሉ ዘርፍ፣ ትምህርት ተቋማትና ዓለም አቀፍ አጋሮችን አቀናጅቶ የቴክኖሎጂ ቁጥጥር ሥርዓቱን የሚያስቃኝ አመታዊ ፎረም።",
    attendeesEn: "300+ expected", attendeesAm: "300+ ተሳታፊዎች",
  },
  {
    id: 2, status: "upcoming", color: "#0D9488",
    dateEn: "December 18, 2026", dateAm: "ታኅሳስ 9, 2019",
    titleEn: "Radiation Safety Workshop — Bahir Dar Regional Office",
    titleAm: "የጨረራ ደህንነት ወርክሾፕ — ባህር ዳር ቅርንጫፍ",
    venueEn: "Bahir Dar Branch Office Training Centre",
    venueAm: "ባህር ዳር ቅርንጫፍ ጽ/ቤት የሥልጠና ማዕከል",
    timeEn: "9:00 AM – 1:00 PM",
    descEn: "Hands-on radiation safety workshop for healthcare professionals and industrial operators in the Amhara region.",
    descAm: "ለአማራ ክልል የጤና ባለሙያዎችና ኢንዱስትሪ ሠራተኞች ተጨባጭ የጨረራ ደህንነት ወርክሾፕ።",
    attendeesEn: "80 seats", attendeesAm: "80 ቦታ",
  },
  {
    id: 3, status: "upcoming", color: "#0F2A4A",
    dateEn: "January 14, 2027", dateAm: "ጥር 6, 2019",
    titleEn: "Public Consultation — AI Governance Draft Framework",
    titleAm: "ሕዝባዊ ምክክር — AI አስተዳደር ረቂቅ ማዕቀፍ",
    venueEn: "ETA Headquarters, Bole Sub-City, Addis Ababa",
    venueAm: "ኢቴአ ዋና መ/ቤት፣ ቦሌ ክፍለ ከተማ፣ አዲስ አበባ",
    timeEn: "10:00 AM – 3:00 PM",
    descEn: "Open public consultation session inviting stakeholders to comment on ETA's draft AI Governance Framework before final adoption.",
    descAm: "ስለ ኢቴአ ረቂቅ AI አስተዳደር ማዕቀፍ ከሁሉም ባለድርሻ አካላት አስተያየት ለመቀበል ክፍት ሕዝባዊ ምክክር።",
    attendeesEn: "Open to all", attendeesAm: "ሁሉም ሊሳተፍ ይችላል",
  },
  {
    id: 4, status: "past", color: "#94a3b8",
    dateEn: "November 5–6, 2026", dateAm: "ኅዳር 25-26, 2019",
    titleEn: "IAEA-ETA Joint Training — Nuclear Security",
    titleAm: "IAEA-ኢቴአ የጋራ ሥልጠና — የኒውክሌር ደህንነት",
    venueEn: "ETA Training Centre, Addis Ababa",
    venueAm: "ኢቴአ የሥልጠና ማዕከል፣ አዲስ አበባ",
    timeEn: "Full-day, 2 days",
    descEn: "Completed two-day joint training with IAEA experts on nuclear security regulatory best practices, covering physical protection and material accounting.",
    descAm: "IAEA ባለሙያዎች ጋር ሁለት ቀን የጋራ ሥልጠና — ፊዚካዊ ጥበቃና ቁሳቁስ ሒሳብ ምዝገባ ያካሂዳሉ።",
    attendeesEn: "42 inspectors", attendeesAm: "42 ኢንስፔክተሮች",
  },
  {
    id: 5, status: "past", color: "#94a3b8",
    dateEn: "October 25, 2026", dateAm: "ጥቅምት 15, 2019",
    titleEn: "Market Surveillance Coordination Meeting",
    titleAm: "የገበያ ቅኝት ማስተባበሪያ ስብሰባ",
    venueEn: "ETA Headquarters, Addis Ababa",
    venueAm: "ኢቴአ ዋና መ/ቤት፣ አዲስ አበባ",
    timeEn: "2:00 PM – 5:00 PM",
    descEn: "Quarterly coordination meeting of regional market surveillance officers to review Q3 findings and plan Q4 operations.",
    descAm: "ሩብ ዓመታዊ ማስተባበሪያ ስብሰባ — 3ኛ ሩብ ዓመት ግኝቶችን ለመገምገምና 4ኛ ሩብ ዓመት ሥራዎችን ለማቀድ።",
    attendeesEn: "32 officers", attendeesAm: "32 ኃላፊዎች",
  },
];

function EventCard({ ev, index, am }) {
  const isUpcoming = ev.status === "upcoming";
  return (
    <motion.div
      {...fade(index * 0.07)}
      className="bg-white rounded-xl border border-border hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden"
      style={{ borderLeftWidth: 4, borderLeftColor: ev.color }}
    >
      <div className="p-5">
        {/* Status + date row */}
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <span
            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white"
            style={{ backgroundColor: ev.color }}
          >
            {isUpcoming ? (am ? "መጪ" : "Upcoming") : (am ? "ያለፈ" : "Past")}
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: ev.color }}>
            <Calendar className="h-3.5 w-3.5" />
            {am ? ev.dateAm : ev.dateEn}
          </span>
        </div>

        <h3 className={`font-bold text-sm mb-3 leading-snug ${am ? "font-ethiopic" : ""}`}
          style={{ color: "#0F2A4A" }}>
          {am ? ev.titleAm : ev.titleEn}
        </h3>

        <p className={`text-xs text-muted-foreground leading-relaxed mb-4 ${am ? "font-ethiopic" : ""}`}>
          {am ? ev.descAm : ev.descEn}
        </p>

        {/* Meta info */}
        <div className="space-y-1.5 border-t border-border pt-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: ev.color }} />
            <span className={am ? "font-ethiopic" : ""}>{am ? ev.venueAm : ev.venueEn}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: ev.color }} />
            <span>{ev.timeEn}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5 shrink-0" style={{ color: ev.color }} />
            <span className={am ? "font-ethiopic" : ""}>{am ? ev.attendeesAm : ev.attendeesEn}</span>
          </div>
        </div>

        {isUpcoming && (
          <button
            className={`mt-4 flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white transition-all hover:scale-[1.03] ${am ? "font-ethiopic" : ""}`}
            style={{ backgroundColor: ev.color }}>
            {am ? "ይመዝገቡ" : "Register"} <ArrowRight className="h-3 w-3" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function EventsPage() {
  const { i18n } = useTranslation();
  const am = i18n.language === "am";
  const upcoming = EVENTS.filter(e => e.status === "upcoming");
  const past     = EVENTS.filter(e => e.status === "past");

  return (
    <div className="min-h-full bg-[#F8FAFC]">
      {/* Hero */}
      <div className="px-6 py-14 text-white relative overflow-hidden" style={{ backgroundColor: "#0F2A4A" }}>
        <div className="absolute inset-0 opacity-20"
          style={{ background: "radial-gradient(ellipse at 25% 60%,#D97706,transparent 55%),radial-gradient(ellipse at 80% 15%,#0D9488,transparent 50%)" }} />
        <div className="absolute bottom-0 left-0 w-full h-[3px]" style={{ backgroundColor: "#D97706" }} />
        <div className="relative mx-auto max-w-screen-lg">
          <nav className="flex items-center gap-2 text-xs mb-6 flex-wrap" style={{ color: "rgba(255,255,255,0.5)" }}>
            <Link to="/" className="hover:text-white">Home</Link><span>/</span>
            <span style={{ color: "#0D9488" }}>{am ? "ዜናዎች" : "News"}</span><span>/</span>
            <span className="text-white">{am ? "መጪ ዝግጅቶች" : "Upcoming Events"}</span>
          </nav>
          <motion.div {...fade(0)}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ backgroundColor: "rgba(217,119,6,0.2)", color: "#D97706", border: "1px solid rgba(217,119,6,0.3)" }}>
              <Calendar className="h-3.5 w-3.5" />
              {am ? "ዝግጅቶች" : "Events"}
            </div>
            <h1 className={`text-3xl md:text-5xl font-bold mb-3 ${am ? "font-ethiopic" : ""}`}>
              {am ? "ዝግጅቶች" : "Events & Workshops"}
            </h1>
            <p className={`text-white/65 max-w-xl text-sm leading-relaxed ${am ? "font-ethiopic" : ""}`}>
              {am
                ? "ኢቴአ ያዘጋጃቸው ወርክሾፖች፣ ጉባኤዎች፣ ሕዝባዊ ምክክሮችና ሥልጠናዎች።"
                : "ETA's workshops, conferences, public consultations and training events."}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-screen-lg px-6 py-10 space-y-10">
        {/* Upcoming */}
        <section>
          <div className="flex items-center gap-3 mb-5">
            <div className="h-5 w-1.5 rounded-full" style={{ backgroundColor: "#D97706" }} />
            <h2 className={`text-base font-bold uppercase tracking-wider ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#D97706" }}>
              {am ? "መጪ ዝግጅቶች" : "Upcoming Events"} ({upcoming.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {upcoming.map((ev, i) => <EventCard key={ev.id} ev={ev} index={i} am={am} />)}
          </div>
        </section>

        {/* Past */}
        <section>
          <div className="flex items-center gap-3 mb-5">
            <div className="h-5 w-1.5 rounded-full" style={{ backgroundColor: "#94a3b8" }} />
            <h2 className={`text-base font-bold uppercase tracking-wider ${am ? "font-ethiopic" : ""}`}
              style={{ color: "#94a3b8" }}>
              {am ? "ያለፉ ዝግጅቶች" : "Past Events"} ({past.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {past.map((ev, i) => <EventCard key={ev.id} ev={ev} index={i} am={am} />)}
          </div>
        </section>
      </div>
    </div>
  );
}
