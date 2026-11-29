import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("eta-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("eta-token");
      localStorage.removeItem("eta-user");
      window.dispatchEvent(new Event("eta-unauthorized"));
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  demoLogin: (role) => api.post("/auth/demo-login", { role }),
  me: () => api.get("/auth/me"),
};

// ── Org Units ────────────────────────────────────────────────
export const orgApi = {
  tree: () => api.get("/org-units/tree"),
  list: (params) => api.get("/org-units", { params }),
  get: (slug) => api.get(`/org-units/${slug}`),
  create: (data) => api.post("/org-units", data),
  update: (slug, data) => api.patch(`/org-units/${slug}`, data),
  delete: (slug) => api.delete(`/org-units/${slug}`),
};

// ── Tasks ─────────────────────────────────────────────────────
export const tasksApi = {
  list: (params) => api.get("/tasks", { params }),
  get: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post("/tasks", data),
  update: (id, data) => api.patch(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
};

// ── Reports ───────────────────────────────────────────────────
export const reportsApi = {
  list: (params) => api.get("/reports", { params }),
  get: (id) => api.get(`/reports/${id}`),
  create: (data) => api.post("/reports", data),
  update: (id, data) => api.patch(`/reports/${id}`, data),
  delete: (id) => api.delete(`/reports/${id}`),
};

// ── Users ─────────────────────────────────────────────────────
export const usersApi = {
  list: (params) => api.get("/users", { params }),
  get: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.patch(`/users/${id}`, data),
};

// ── Settings ──────────────────────────────────────────────────
export const settingsApi = {
  get: () => api.get("/settings"),
  uploadLogo: (formData) => api.post("/settings/logo", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  deleteLogo: () => api.delete("/settings/logo"),
};

export default api;
