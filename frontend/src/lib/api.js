import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// ── Token storage keys ─────────────────────────────────────────
export const TOKEN_KEY = "eta-token";
export const REFRESH_TOKEN_KEY = "eta-refresh-token";
export const USER_KEY = "eta-user";

// ── Request: attach JWT ───────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Decode a JWT payload (no verification — client only) ──────
export function decodeJwt(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
}

export function tokenExpiresAt(token) {
  const p = decodeJwt(token);
  return p?.exp ? p.exp * 1000 : null;
}

// ── Silent refresh: single-flight, retry original request ─────
let refreshPromise = null;

export async function refreshSession() {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) throw new Error("No refresh token");
  const res = await axios.post(
    `${api.defaults.baseURL}/auth/refresh-token`,
    { refreshToken },
    { headers: { "Content-Type": "application/json" } }
  );
  localStorage.setItem(TOKEN_KEY, res.data.token);
  localStorage.setItem(REFRESH_TOKEN_KEY, res.data.refreshToken);
  return res.data;
}

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const is401 = err.response?.status === 401;

    // Only attempt refresh once per request, never for the auth endpoints themselves
    if (is401 && !original?._retried && !original?.url?.includes("/auth/login")) {
      original._retried = true;
      try {
        refreshPromise = refreshPromise || refreshSession();
        await refreshPromise;
        refreshPromise = null;
        // Retry with the new token
        const token = localStorage.getItem(TOKEN_KEY);
        original.headers = { ...original.headers, Authorization: `Bearer ${token}` };
        return api(original);
      } catch {
        refreshPromise = null;
        clearAuthState();
        window.dispatchEvent(new Event("eta-unauthorized"));
        return Promise.reject(err);
      }
    }

    if (is401) {
      clearAuthState();
      window.dispatchEvent(new Event("eta-unauthorized"));
    }
    return Promise.reject(err);
  }
);

export function clearAuthState() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  demoLogin: (role) => api.post("/auth/demo-login", { role }),
  me: () => api.get("/auth/me"),
  logout: (all = false) =>
    api.post("/auth/logout", all ? { all: true } : {
      refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
    }),
  changePassword: (currentPassword, newPassword) =>
    api.post("/auth/change-password", { currentPassword, newPassword }),
  updateProfile: (data) => api.patch("/auth/update-profile", data),
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append("avatar", file);
    return api.post("/auth/avatar", fd, { headers: { "Content-Type": "multipart/form-data" } });
  },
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
  create: (data) => api.post("/users", data),
  update: (id, data) => api.patch(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  resetPassword: (id, newPassword) =>
    api.post(`/users/${id}/reset-password`, { newPassword }),
};

// ── Roles & Permissions ───────────────────────────────────────
export const rolesApi = {
  list: (params) => api.get("/roles", { params }),
  get: (id) => api.get(`/roles/${id}`),
  permissions: (id) => api.get(`/roles/${id}/permissions`),
  create: (data) => api.post("/roles", data),
  update: (id, data) => api.patch(`/roles/${id}`, data),
  delete: (id) => api.delete(`/roles/${id}`),
};

export const permissionsApi = {
  list: (params) => api.get("/permissions", { params }),
  matrix: () => api.get("/permissions/matrix"),
};

// ── Departments / Employees ────────────────────────────────────
// ── Sections / Units / Teams (sub-structure) ─────────────────
export const departmentsApi = {
  list: (params) => api.get("/departments", { params }),
  get: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post("/departments", data),
  update: (id, data) => api.patch(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
  createSub: (kind, data) => api.post(`/departments/${kind}`, data), // sections | units | teams
};

export const employeesApi = {
  list: (params) => api.get("/employees", { params }),
  get: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post("/employees", data),
  update: (id, data) => api.patch(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

// ── Competencies & Specializations ──────────────────────────────
export const competenciesApi = {
  list: (employeeId) => api.get(`/competencies/${employeeId}`),
  create: (data) => api.post("/competencies", data),
  update: (id, data) => api.patch(`/competencies/id/${id}`, data),
  remove: (id) => api.delete(`/competencies/id/${id}`),
  specializations: () => api.get("/competencies/specializations/all"),
  assignSpecialization: (data) => api.post("/competencies/specializations", data),
};

// ── Inspections ────────────────────────────────────────────────
export const inspectionsApi = {
  list: (params) => api.get("/inspections", { params }),
  get: (id) => api.get(`/inspections/${id}`),
  create: (data) => api.post("/inspections", data),
  update: (id, data) => api.patch(`/inspections/${id}`, data),
  delete: (id) => api.delete(`/inspections/${id}`),
  approve: (id) => api.post(`/inspections/${id}/approve`),
  reject: (id, reason) => api.post(`/inspections/${id}/reject`, { reason }),
};

// ── Notifications ──────────────────────────────────────────────
export const notificationsApi = {
  list: (params) => api.get("/notifications", { params }),
  readAll: () => api.post("/notifications/read-all"),
  markRead: (id) => api.post(`/notifications/${id}/read`),
  remove: (id) => api.delete(`/notifications/${id}`),
};

// ── Content (news / events / vacancies / publications / faq) ──
export const contentApi = {
  news: {
    list: (params) => api.get("/news", { params }),
    get: (slug) => api.get(`/news/${slug}`),
    create: (data) => api.post("/news", data),
    update: (id, data) => api.patch(`/news/${id}`, data),
    delete: (id) => api.delete(`/news/${id}`),
  },
  events: {
    list: (params) => api.get("/events", { params }),
    get: (slug) => api.get(`/events/${slug}`),
    create: (data) => api.post("/events", data),
    update: (id, data) => api.patch(`/events/${id}`, data),
    delete: (id) => api.delete(`/events/${id}`),
  },
  vacancies: {
    list: (params) => api.get("/vacancies", { params }),
    get: (slug) => api.get(`/vacancies/${slug}`),
    create: (data) => api.post("/vacancies", data),
    update: (id, data) => api.patch(`/vacancies/${id}`, data),
    delete: (id) => api.delete(`/vacancies/${id}`),
  },
  publications: {
    list: (params) => api.get("/publications", { params }),
    create: (data) => api.post("/publications", data),
    update: (id, data) => api.patch(`/publications/${id}`, data),
    delete: (id) => api.delete(`/publications/${id}`),
  },
  faq: {
    list: (params) => api.get("/faq", { params }),
    create: (data) => api.post("/faq", data),
    update: (id, data) => api.patch(`/faq/${id}`, data),
    delete: (id) => api.delete(`/faq/${id}`),
  },
};

// ── Companies & Service Requests ──────────────────────────────
export const companiesApi = {
  list: (params) => api.get("/companies", { params }),
  get: (id) => api.get(`/companies/${id}`),
  create: (data) => api.post("/companies", data),
  update: (id, data) => api.patch(`/companies/${id}`, data),
  delete: (id) => api.delete(`/companies/${id}`),
  // Service requests
  createRequest: (data) => api.post("/companies/requests", data),
  listRequests: (params) => api.get("/companies/requests/all", { params }),
  getRequest: (id) => api.get(`/companies/requests/${id}`),
  updateRequest: (id, data) => api.patch(`/companies/requests/${id}`, data),
};

// ── Workflows ─────────────────────────────────────────────────
export const workflowsApi = {
  list: (params) => api.get("/workflows", { params }),
  get: (id) => api.get(`/workflows/${id}`),
  create: (data) => api.post("/workflows", data),
  update: (id, data) => api.patch(`/workflows/${id}`, data),
  delete: (id) => api.delete(`/workflows/${id}`),
  // Instances
  startInstance: (data) => api.post("/workflows/instances", data),
  myInstances: () => api.get("/workflows/instances/mine"),
  getInstance: (id) => api.get(`/workflows/instances/${id}`),
  act: (id, data) => api.post(`/workflows/instances/${id}/act`, data),
};

// ── Recruitment Module ─────────────────────────────────────────
export const jobVacanciesApi = {
  list: (params) => api.get("/vacancies", { params }),
  listPublic: () => api.get("/vacancies/public"),
  getByLink: (link) => api.get(`/vacancies/link/${link}`),
  get: (id) => api.get(`/vacancies/${id}`),
  create: (data) => api.post("/vacancies", data),
  update: (id, data) => api.patch(`/vacancies/${id}`, data),
  delete: (id) => api.delete(`/vacancies/${id}`),
  submit: (id) => api.post(`/vacancies/${id}/submit`),
  decide: (id, data) => api.post(`/vacancies/${id}/decision`, data),
  publish: (id) => api.post(`/vacancies/${id}/publish`),
  close: (id) => api.post(`/vacancies/${id}/close`),
};

export const applicantsApi = {
  apply: (link, formData) => api.post(`/applicants/apply/${link}`, formData, { headers: { "Content-Type": "multipart/form-data" } }),
  listByVacancy: (vacancyId, params) => api.get(`/applicants/vacancy/${vacancyId}`, { params }),
  addManual: (vacancyId, formData) => api.post(`/applicants/vacancy/${vacancyId}`, formData, { headers: { "Content-Type": "multipart/form-data" } }),
  updateStatus: (id, data) => api.patch(`/applicants/${id}/status`, data),
  scheduleInterview: (id, data) => api.post(`/applicants/${id}/interview`, data),
  convert: (id) => api.post(`/applicants/${id}/convert`),
  getOnboarding: (id) => api.get(`/applicants/${id}/onboarding`),
  toggleTask: (id, taskId) => api.post(`/applicants/${id}/onboarding/${taskId}`),
};
export const dashboardApi = {
  // Org-wide stats for DG
  orgStats: () => Promise.all([
    api.get("/employees?status=ACTIVE"),
    api.get("/departments"),
    api.get("/inspections"),
    api.get("/tasks"),
    api.get("/reports"),
    api.get("/notifications?unreadOnly=true&limit=5"),
  ]).then(([emps, depts, ins, tasks, reports, notifs]) => ({
    employees: emps.data,
    departments: depts.data,
    inspections: ins.data,
    tasks: tasks.data,
    reports: reports.data,
    notifications: notifs.data,
  })),
  // Inspector-scoped
  myInspections: () => api.get("/inspections?mine=true"),
  // HR-scoped
  hrStats: () => Promise.all([
    api.get("/employees"),
    api.get("/departments"),
    api.get("/competencies/specializations/all"),
  ]).then(([emps, depts, specs]) => ({ employees: emps.data, departments: depts.data, specializations: specs.data })),
  // Notifications
  notifications: (params) => api.get("/notifications", { params }),
  // Audit log summary
  auditStats: () => api.get("/audit-logs/stats"),
};
export const settingsApi = {
  get: () => api.get("/settings"),
  uploadLogo: (formData) => api.post("/settings/logo", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  deleteLogo: () => api.delete("/settings/logo"),
};

export default api;
