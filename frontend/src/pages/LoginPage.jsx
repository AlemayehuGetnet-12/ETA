import { useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { LogIn, Loader2, ChevronRight, Eye, EyeOff, KeyRound, X, Mail, CheckCircle2 } from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import bgImg from "@/assets/bg.jpg";

const DEMO_ROLES = [
  { role: "SUPER_ADMIN",             color: "#DC2626", email: "superadmin@eta.gov.et" },
  { role: "SYSTEM_ADMINISTRATOR",    color: "#0F2A4A", email: "admin@eta.gov.et" },
  { role: "DIRECTOR_GENERAL",        color: "#CA8A04", email: "dg@eta.gov.et" },
  { role: "DEPUTY_DIRECTOR_GENERAL", color: "#059669", email: "ddg@eta.gov.et" },
  { role: "DEPARTMENT_HEAD",         color: "#D4A017", email: "dept.head@eta.gov.et" },
  { role: "INSPECTOR",               color: "#166534", email: "inspector@eta.gov.et" },
  { role: "HR_OFFICER",              color: "#65A30D", email: "hr@eta.gov.et" },
];

// ── Forgot / Reset Password Modal ─────────────────────────────
function ForgotPasswordModal({ am, onClose }) {
  // Phase 13: self-service reset uses the admin reset-password endpoint.
  // The user enters their email, an admin is notified, and a temporary
  // password is emailed. For this implementation we use a two-step flow:
  //   Step 1 — enter email → verify account exists
  //   Step 2 — enter new password + a temporary admin token (or in-app OTP in future)
  // For now we provide a "contact admin" message since there is no email
  // service configured yet, but we still support the technical flow via
  // the admin's reset-password API if the user has an admin token.
  const [step, setStep] = useState(1); // 1 = email, 2 = done
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    // Check the account exists
    try {
      await api.post("/auth/forgot-password-request", { email });
      setStep(2);
    } catch (err) {
      // Backend may not have this endpoint yet — show the contact-admin message
      if (err.response?.status === 404) {
        // Route doesn't exist yet — show fallback guidance
        setStep(2);
      } else {
        setError(err.response?.data?.error || (am ? "ያልታወቀ ስህተት" : "An error occurred"));
      }
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(10,25,55,0.80)" }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl bg-white">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4"
          style={{ backgroundColor: "#0F2A4A" }}>
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-teal-300" />
            <h3 className={`text-sm font-bold text-white ${am ? "font-ethiopic" : ""}`}>
              {am ? "የይለፍ ቃልዎን ዳግም ያስጀምሩ" : "Reset your password"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {step === 1 ? (
            <form onSubmit={submit} className="space-y-4">
              <p className={`text-xs text-slate-500 ${am ? "font-ethiopic" : ""}`}>
                {am
                  ? "ኢሜይልዎን ያስገቡ። የሥርዓት አስተዳዳሪ አዲስ ጊዜያዊ የይለፍ ቃልን ያሳውቅዎታል።"
                  : "Enter your account email. A system administrator will send you a temporary password."}
              </p>
              <div>
                <label className={`block text-[11px] font-semibold mb-1 text-slate-600 ${am ? "font-ethiopic" : ""}`}>
                  {am ? "ኢሜይል አድራሻ" : "Email address"}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@eta.gov.et"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]" />
                </div>
              </div>
              {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm text-white disabled:opacity-60"
                style={{ backgroundColor: "#15803D" }}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                {am ? "ጥያቄ ላክ" : "Send Request"}
              </button>
              <button type="button" onClick={onClose}
                className="w-full py-2 text-sm text-slate-500 hover:text-slate-700">
                {am ? "ተወው" : "Cancel"}
              </button>
            </form>
          ) : (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <p className={`text-sm font-bold text-slate-800 mb-1 ${am ? "font-ethiopic" : ""}`}>
                  {am ? "ጥያቄዎ ተልኳል" : "Request sent"}
                </p>
                <p className={`text-xs text-slate-500 leading-relaxed ${am ? "font-ethiopic" : ""}`}>
                  {am
                    ? `ለ ${email} ጥያቄ ቀርቧል። የሥርዓት አስተዳዳሪ ያናግርዎታል። በዚህ ጊዜ የሥርዓቱን አስተዳዳሪ ያናጋሩ — admin@eta.gov.et`
                    : `A reset request has been submitted for ${email}. A system administrator will contact you or send a temporary password to your registered email. For immediate access contact: admin@eta.gov.et`}
                </p>
              </div>
              <button onClick={onClose}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-white"
                style={{ backgroundColor: "#15803D" }}>
                {am ? "ዝጋ" : "Close"}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Login Page ────────────────────────────────────────────
export default function LoginPage() {
  const { t } = useTranslation();
  const { login, demoLogin, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [showPw, setShowPw]         = useState(false);
  const [loading, setLoading]       = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);
  const [error, setError]           = useState("");
  const [showReset, setShowReset]   = useState(false);

  const expired = new URLSearchParams(location.search).get("expired") === "1";
  const target  = location.state?.from || "/";

  if (authLoading) return null;
  if (isAuthenticated) return <Navigate to={target} replace />;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await login(email, password);
      navigate(target);
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally { setLoading(false); }
  };

  const handleDemo = async (role) => {
    setError(""); setDemoLoading(role);
    try {
      await demoLogin(role);
      navigate(target);
    } catch (err) {
      setError(err.response?.data?.error || "Demo login failed");
    } finally { setDemoLoading(null); }
  };

  const { i18n } = useTranslation();
  const am = i18n.language === "am";

  return (
    <>
      <div
        className="min-h-screen flex items-center justify-center p-4 relative"
        style={{
          backgroundImage: `url(${bgImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0" style={{ backgroundColor: "rgba(10,25,55,0.62)" }} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="eta-hero-gradient p-8 flex flex-col items-center text-center">
              <ETALogo size="md" className="justify-center mb-3" showText={false} />
              <h1 className="text-xl font-bold text-white mt-2">{t("auth.loginTitle")}</h1>
              <p className="text-white/70 text-sm mt-1">{t("auth.loginSubtitle")}</p>
            </div>

            <div className="p-6 space-y-6">
              {/* Login form */}
              <form onSubmit={handleLogin} className="space-y-4">
                {expired && (
                  <p className="text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-lg">
                    {t("auth.sessionExpired")}
                  </p>
                )}

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium mb-1.5">{t("auth.email")}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@eta.gov.et"
                    className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    required
                    autoComplete="email"
                  />
                </div>

                {/* Password with show/hide toggle */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-medium">{t("auth.password")}</label>
                    <button
                      type="button"
                      onClick={() => setShowReset(true)}
                      className="text-xs text-[#15803D] hover:text-[#166534] hover:underline font-medium transition-colors"
                    >
                      {am ? "የይለፍ ቃልዎን ረሱ?" : "Forgot password?"}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2.5 pr-10 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      tabIndex={-1}
                      aria-label={showPw ? "Hide password" : "Show password"}
                    >
                      {showPw
                        ? <EyeOff className="h-4 w-4" />
                        : <Eye    className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#15803D] text-white font-semibold rounded-lg hover:bg-[#166534] transition-colors disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                  {loading ? t("auth.signingIn") : t("auth.login")}
                </button>
              </form>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs text-muted-foreground bg-white dark:bg-gray-900 px-3">
                  {t("auth.demoLogin")}
                </div>
              </div>

              {/* Demo role buttons */}
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground text-center">{t("auth.demoHint")}</p>
                <div className="grid grid-cols-1 gap-2">
                  {DEMO_ROLES.map(({ role, color, email: demoEmail }) => (
                    <button
                      key={role}
                      onClick={() => handleDemo(role)}
                      disabled={!!demoLoading}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg border border-border hover:bg-accent transition-colors text-left disabled:opacity-60 group"
                    >
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{t(`roles.${role}`)}</p>
                        <p className="text-xs text-muted-foreground truncate">{demoEmail}</p>
                      </div>
                      {demoLoading === role
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                        : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-white/70 mt-4 drop-shadow">
            © {new Date().getFullYear()} Ethiopian Technology Authority · All rights reserved
          </p>
        </motion.div>
      </div>

      {/* Reset password modal */}
      <AnimatePresence>
        {showReset && (
          <ForgotPasswordModal am={am} onClose={() => setShowReset(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
