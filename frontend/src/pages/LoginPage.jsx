import { useState } from "react";
import { useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { LogIn, Loader2, ChevronRight } from "lucide-react";
import ETALogo from "@/components/brand/ETALogo";
import { useAuth } from "@/contexts/AuthContext";
import bgImg from "@/assets/bg.jpg";

const DEMO_ROLES = [
  { role: "SUPER_ADMIN",              color: "#DC2626", email: "superadmin@eta.gov.et" },
  { role: "SYSTEM_ADMINISTRATOR",     color: "#0F2A4A", email: "admin@eta.gov.et" },
  { role: "DIRECTOR_GENERAL",         color: "#CA8A04", email: "dg@eta.gov.et" },
  { role: "DEPUTY_DIRECTOR_GENERAL", color: "#059669", email: "ddg@eta.gov.et" },
  { role: "DEPARTMENT_HEAD",          color: "#D4A017", email: "dept.head@eta.gov.et" },
  { role: "INSPECTOR",                color: "#166534", email: "inspector@eta.gov.et" },
  { role: "HR_OFFICER",              color: "#65A30D", email: "hr@eta.gov.et" },
];

export default function LoginPage() {
  const { t } = useTranslation();
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);
  const [error, setError] = useState("");
  const expired = new URLSearchParams(location.search).get("expired") === "1";

  const target = location.state?.from || "/";
  const { isAuthenticated, loading: authLoading } = useAuth();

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

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `url(${bgImg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Dark overlay so the form is always readable */}
      <div className="absolute inset-0" style={{ backgroundColor: "rgba(10,25,55,0.62)" }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header — green hero */}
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
              <div>
                <label className="block text-sm font-medium mb-1.5">{t("auth.email")}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@eta.gov.et"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">{t("auth.password")}</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  required
                />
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
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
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
                      : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    }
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
  );
}
