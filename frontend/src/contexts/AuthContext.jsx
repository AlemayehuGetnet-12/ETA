import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { authApi, refreshSession, clearAuthState, tokenExpiresAt, TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from "@/lib/api";

const AuthContext = createContext(null);

// Refresh the access token ~5 minutes before it expires
const REFRESH_LEAD_MS = 5 * 60 * 1000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  const refreshTimer = useRef(null);

  const saveSession = useCallback((token, refreshToken, userData) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  }, []);

  const clearSession = useCallback(() => {
    clearTimeout(refreshTimer.current);
    clearAuthState();
    setUser(null);
  }, []);

  // ── Verify token on mount ───────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setLoading(false); return; }
    authApi.me()
      .then((r) => setUser(r.data))
      .catch(() => { /* 401 already handled by interceptor */ })
      .finally(() => setLoading(false));
  }, []);

  // ── Listen for 401 events (refresh also failed) ───────────────
  useEffect(() => {
    const onUnauthorized = () => {
      // Only redirect if we were actually signed in
      if (localStorage.getItem(TOKEN_KEY) !== null || localStorage.getItem(USER_KEY) !== null) {
        clearAuthState();
        setUser(null);
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login?expired=1";
        }
      }
    };
    window.addEventListener("eta-unauthorized", onUnauthorized);
    return () => window.removeEventListener("eta-unauthorized", onUnauthorized);
  }, []);

  // ── Proactive silent refresh ──────────────────────────────────
  useEffect(() => {
    function schedule() {
      clearTimeout(refreshTimer.current);
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) return;
      const expiresAt = tokenExpiresAt(token);
      if (!expiresAt) return;
      const delay = expiresAt - Date.now() - REFRESH_LEAD_MS;
      if (delay <= 0) {
        // Token is nearly expired — refresh now
        refreshSession().catch(() => {});
        return;
      }
      refreshTimer.current = setTimeout(() => {
        refreshSession().catch(() => {});
      }, Math.min(delay, 2 ** 31 - 1));
    }
    schedule();
    window.addEventListener("eta-session-updated", schedule);
    return () => {
      clearTimeout(refreshTimer.current);
      window.removeEventListener("eta-session-updated", schedule);
    };
  }, [user?.id]);

  // ── Actions ───────────────────────────────────────────────────
  const login = async (email, password) => {
    const { data } = await authApi.login(email, password);
    saveSession(data.token, data.refreshToken, data.user);
    return data.user;
  };

  const demoLogin = async (role) => {
    const { data } = await authApi.demoLogin(role);
    saveSession(data.token, data.refreshToken, data.user);
    return data.user;
  };

  const logout = useCallback(async (all = false) => {
    try { await authApi.logout(all); } catch { /* best-effort */ }
    clearSession();
  }, [clearSession]);

  // ── Role / permission helpers ─────────────────────────────────
  const roleCodes = user?.roles?.map((r) => (typeof r === "string" ? r : r.code)) || (user?.role ? [user.role] : []);

  const hasRole = useCallback(
    (...codes) => roleCodes.some((c) => codes.includes(c)),
    [roleCodes.join(",")]
  );

  const hasPermission = useCallback(
    (code) => !!user?.permissions?.includes(code) || roleCodes.includes("SUPER_ADMIN"),
    [user?.id, roleCodes.join(",")]
  );

  const isAdmin = roleCodes.some((c) => ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"].includes(c));

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        demoLogin,
        logout,
        isAuthenticated: !!user,
        roleCodes,
        hasRole,
        hasPermission,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
