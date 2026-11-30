// ─────────────────────────────────────────────────────────────
// Auth middleware — Phase 3
// Roles/permissions resolved from UserRoleAssignment (schema v2).
// `req.user.role` holds the primary role CODE for backward
// compatibility with Phase 1 routes and the frontend.
// ─────────────────────────────────────────────────────────────
import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../lib/prisma.js";

// Legacy Phase 1 role name → Phase 2 role code
const LEGACY_ROLE_ALIASES = {
  ADMIN: "SYSTEM_ADMINISTRATOR",
  DEPUTY_DG: "DEPUTY_DIRECTOR_GENERAL",
  DIRECTORATE_HEAD: "SECTION_HEAD",
  UNIT_LEAD: "UNIT_COORDINATOR",
  REGIONAL_OFFICER: "INSPECTOR",
  DIRECTOR: "DIRECTOR_GENERAL",
};

// Which role wins when a user holds several (lower index = higher)
const ROLE_PRECEDENCE = [
  "SUPER_ADMIN",
  "SYSTEM_ADMINISTRATOR",
  "DIRECTOR_GENERAL",
  "DEPUTY_DIRECTOR_GENERAL",
  "CHIEF_TECHNICAL_OFFICER",
  "DEPARTMENT_HEAD",
  "DEPUTY_DEPARTMENT_HEAD",
  "SECTION_HEAD",
  "UNIT_COORDINATOR",
  "TEAM_LEADER",
];

function pickPrimaryRole(codes) {
  if (!codes.length) return "EMPLOYEE";
  for (const code of ROLE_PRECEDENCE) if (codes.includes(code)) return code;
  return codes[0];
}

function resolveRoleCodes(roleAssignments) {
  const now = new Date();
  return roleAssignments
    .filter((a) => a.isActive && (!a.endDate || new Date(a.endDate) > now))
    .map((a) => a.role.code);
}

async function buildUserContext(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roleAssignments: {
        where: { isActive: true },
        include: { role: { include: { rolePermissions: { include: { permission: { select: { code: true } } } } } } },
      },
    },
  });
  if (!user || user.status !== "ACTIVE") return null;
  const roleCodes = resolveRoleCodes(user.roleAssignments);
  const permissions = new Set();
  for (const a of user.roleAssignments) {
    for (const rp of a.role.rolePermissions) permissions.add(rp.permission.code);
  }
  return {
    id: user.id,
    email: user.email,
    nameEn: user.nameEn,
    nameAm: user.nameAm,
    avatarUrl: user.avatarUrl,
    unitId: user.unitId,
    status: user.status,
    roles: roleCodes,
    role: pickPrimaryRole(roleCodes), // backward-compatible primary role
    permissions: [...permissions],
  };
}

// ── Verify JWT and attach full user context ──────────────────
export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const ctx = await buildUserContext(payload.sub);
    if (!ctx) return res.status(401).json({ error: "User not found or inactive" });
    req.user = ctx;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ── RBAC: allow listed roles (Phase 2 codes or legacy names) ─
// SUPER_ADMIN always has full access to every route.
export function authorize(...roles) {
  const allowed = new Set(roles.map((r) => LEGACY_ROLE_ALIASES[r] || r));
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthenticated" });
    if (req.user.roles.includes("SUPER_ADMIN")) return next();
    if (!req.user.roles.some((code) => allowed.has(code))) {
      return res.status(403).json({
        error: `Role '${req.user.role}' is not permitted for this action`,
      });
    }
    next();
  };
}

// ── Permission-based guard: authorizePermission("USERS:CREATE") ─
export function authorizePermission(code) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthenticated" });
    if (req.user.roles.includes("SUPER_ADMIN") || req.user.permissions.includes(code)) {
      return next();
    }
    return res.status(403).json({ error: `Missing permission: ${code}` });
  };
}

// ── Optional auth (attaches user if token present) ───────────
export async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const ctx = await buildUserContext(payload.sub);
      if (ctx) req.user = ctx;
    } catch {
      /* ignore */
    }
  }
  next();
}

export { buildUserContext, pickPrimaryRole, LEGACY_ROLE_ALIASES };

// ── Refresh token helpers ────────────────────────────────────
export function generateRefreshToken() {
  return crypto.randomBytes(48).toString("hex");
}

export function refreshExpiryDays() {
  return 30;
}
