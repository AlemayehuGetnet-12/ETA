import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("eta-user")); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  const saveSession = (token, userData) => {
    localStorage.setItem("eta-token", token);
    localStorage.setItem("eta-user", JSON.stringify(userData));
    setUser(userData);
  };

  const clearSession = useCallback(() => {
    localStorage.removeItem("eta-token");
    localStorage.removeItem("eta-user");
    setUser(null);
  }, []);

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem("eta-token");
    if (!token) { setLoading(false); return; }
    authApi.me()
      .then((r) => setUser(r.data))
      .catch(clearSession)
      .finally(() => setLoading(false));
  }, [clearSession]);

  // Listen for 401 events
  useEffect(() => {
    window.addEventListener("eta-unauthorized", clearSession);
    return () => window.removeEventListener("eta-unauthorized", clearSession);
  }, [clearSession]);

  const login = async (email, password) => {
    const { data } = await authApi.login(email, password);
    saveSession(data.token, data.user);
    return data.user;
  };

  const demoLogin = async (role) => {
    const { data } = await authApi.demoLogin(role);
    saveSession(data.token, data.user);
    return data.user;
  };

  const logout = () => clearSession();

  return (
    <AuthContext.Provider value={{ user, loading, login, demoLogin, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
