/**
 * @openapi
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, generateRefreshToken, refreshExpiryDays, pickPrimaryRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const __adirname = path.dirname(fileURLToPath(import.meta.url));

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

async function createSession(userId, req) {
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(Date.now() + refreshExpiryDays() * 24 * 60 * 60 * 1000);
  await prisma.session.create({
    data: {
      userId,
      refreshToken,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"],
      expiresAt,
    },
  });
  return { refreshToken, expiresAt };
}

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive access + refresh tokens
 *     security: []
 */
router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      employee: { select: { employeeId: true } },
      roleAssignments: { where: { isActive: true }, include: { role: { select: { code: true, nameEn: true, nameAm: true, category: true } } } },
    },
  });
  if (!user) return res.status(401).json({ error: "Invalid email or password" });
  if (user.status !== "ACTIVE") return res.status(403).json({ error: "Account is not active" });

  // ── Account lockout check ─────────────────────────────────
  if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) {
    const remaining = Math.ceil((new Date(user.lockedUntil) - Date.now()) / 60000);
    return res.status(423).json({ error: `Account locked. Try again in ${remaining} minute(s).` });
  }

  const valid = await bcrypt.compare(password, user.password);

  if (!valid) {
    // Increment failed logins; lock after 5 consecutive failures for 15 min
    const fails = (user.failedLogins || 0) + 1;
    const lockedUntil = fails >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: fails, ...(lockedUntil ? { lockedUntil, status: "LOCKED" } : {}) },
    });
    if (lockedUntil) {
      await logAudit(req, { action: "LOCKED", resource: "USER", resourceId: user.id, meta: { reason: "5 failed logins" } });
      return res.status(423).json({ error: "Account locked after 5 failed attempts. Try again in 15 minutes." });
    }
    return res.status(401).json({ error: "Invalid email or password" });
  }

  // Revoke previous sessions on new login (single-session policy)
  await prisma.session.updateMany({ where: { userId: user.id, isRevoked: false }, data: { isRevoked: true } });

  const { refreshToken, expiresAt } = await createSession(user.id, req);
  const token = signAccessToken(user.id);
  const roles = user.roleAssignments.map((a) => a.role);
  const role = pickPrimaryRole(roles.map((r) => r.code));
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date(), failedLogins: 0, lockedUntil: null, status: "ACTIVE" },
  });
  await logAudit(req, { action: "LOGIN", resource: "USER", resourceId: user.id, meta: { email } });

  res.json({
    token,
    refreshToken,
    refreshExpiresAt: expiresAt,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      nameEn: user.nameEn,
      nameAm: user.nameAm,
      avatarUrl: user.avatarUrl,
      role,
      roles,
      employeeId: user.employee?.employeeId ?? null,
    },
  });
});

/**
 * @openapi
 * /auth/refresh-token:
 *   post:
 *     tags: [Auth]
 *     summary: Exchange a valid refresh token for a new access token
 *     security: []
 */
const refreshSchema = z.object({ refreshToken: z.string().min(20) });

router.post("/refresh-token", validate(refreshSchema), async (req, res) => {
  const { refreshToken } = req.body;
  const session = await prisma.session.findUnique({
    where: { refreshToken },
    include: { user: { select: { id: true, status: true } } },
  });
  if (!session || session.isRevoked || session.expiresAt < new Date()) {
    return res.status(401).json({ error: "Invalid or expired refresh token" });
  }
  if (session.user.status !== "ACTIVE") {
    return res.status(403).json({ error: "Account is not active" });
  }

  // Rotate: revoke old, issue new refresh token
  await prisma.session.update({ where: { id: session.id }, data: { isRevoked: true } });
  const { refreshToken: newRefresh, expiresAt } = await createSession(session.userId, req);
  res.json({
    token: signAccessToken(session.userId),
    refreshToken: newRefresh,
    refreshExpiresAt: expiresAt,
  });
});

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Revoke the current refresh token (body) or all sessions
 */
router.post("/logout", async (req, res) => {
  const { refreshToken, all } = req.body || {};
  if (refreshToken) {
    await prisma.session.updateMany({ where: { refreshToken }, data: { isRevoked: true } });
  } else if (all && req.headers.authorization) {
    try {
      const payload = jwt.verify(req.headers.authorization.split(" ")[1], process.env.JWT_SECRET);
      await prisma.session.updateMany({ where: { userId: payload.sub, isRevoked: false }, data: { isRevoked: true } });
    } catch { /* already invalid */ }
  }
  res.json({ ok: true });
});

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current authenticated user (with roles and permissions)
 */
router.get("/me", authenticate, async (req, res) => {
  res.json(req.user);
});

/**
 * @openapi
 * /auth/demo-login:
 *   post:
 *     tags: [Auth]
 *     summary: One-click demo login by role (dev only, disabled in production)
 *     security: []
 */
router.post("/demo-login", async (req, res) => {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_DEMO_LOGIN !== "true") {
    return res.status(404).json({ error: "Demo login is disabled in production" });
  }
  const { role } = req.body;
  if (!role) return res.status(400).json({ error: "role is required" });
  const assignment = await prisma.userRoleAssignment.findFirst({
    where: { isActive: true, role: { code: role } },
    include: { user: true, role: { select: { code: true, nameEn: true, nameAm: true } } },
  });
  if (!assignment || !assignment.user) return res.status(404).json({ error: `No demo user found for role: ${role}` });
  const user = assignment.user;
  const { refreshToken, expiresAt } = await createSession(user.id, req);
  const token = signAccessToken(user.id);
  await logAudit(req, { action: "LOGIN", resource: "USER", resourceId: user.id, meta: { demo: true, role } });
  res.json({
    token,
    refreshToken,
    refreshExpiresAt: expiresAt,
    user: {
      id: user.id,
      email: user.email,
      nameEn: user.nameEn,
      nameAm: user.nameAm,
      avatarUrl: user.avatarUrl,
      role: assignment.role.code,
      roles: [assignment.role],
    },
  });
});

/**
 * @openapi
 * /auth/change-password:
 *   post:
 *     tags: [Auth]
 *     summary: Change own password (current + new)
 */
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string()
    .min(8, "New password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
});

router.post("/change-password", authenticate, validate(changePasswordSchema), async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return res.status(401).json({ error: "Current password is incorrect" });
  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, passwordChangedAt: new Date(), mustChangePassword: false },
  });
  // Revoke all sessions — force re-login everywhere
  await prisma.session.updateMany({ where: { userId: user.id, isRevoked: false }, data: { isRevoked: true } });
  await logAudit(req, { action: "UPDATE", resource: "USER", resourceId: user.id, meta: { field: "password" } });
  res.json({ ok: true, message: "Password changed successfully — please log in again" });
});

/**
 * @openapi
 * /auth/update-profile:
 *   patch:
 *     tags: [Auth]
 *     summary: Update own profile (names)
 */
const profileSchema = z.object({
  nameEn: z.string().min(2).optional(),
  nameAm: z.string().min(2).optional(),
});

router.patch("/update-profile", authenticate, validate(profileSchema), async (req, res) => {
  const before = { nameEn: req.user.nameEn, nameAm: req.user.nameAm };
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: req.body,
    select: { id: true, email: true, nameEn: true, nameAm: true, avatarUrl: true },
  });
  await logAudit(req, { action: "UPDATE", resource: "USER", resourceId: req.user.id, before, after: user });
  res.json(user);
});

/**
 * @openapi
 * /auth/avatar:
 *   post:
 *     tags: [Auth]
 *     summary: Upload own profile photo (multipart/form-data, field "avatar")
 */
const avatarDir = path.join(__adirname, "../../uploads/avatars");
if (!fs.existsSync(avatarDir)) fs.mkdirSync(avatarDir, { recursive: true });

const avatarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, avatarDir),
  filename: (req, file, cb) =>
    cb(null, `avatar-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`),
});
const avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.mimetype))
      return cb(new Error("Only PNG, JPG, WebP or GIF images allowed"));
    cb(null, true);
  },
});

router.post("/avatar", authenticate, avatarUpload.single("avatar"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded — use form field 'avatar'" });
  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  const prev = await prisma.user.findUnique({ where: { id: req.user.id }, select: { avatarUrl: true } });
  const before = { avatarUrl: prev?.avatarUrl };
  if (prev?.avatarUrl?.startsWith("/uploads/avatars/")) {
    const oldPath = path.join(__adirname, "../../", prev.avatarUrl.replace(/^\//, ""));
    fs.promises.unlink(oldPath).catch((e) => console.error("Old avatar delete failed:", e.message));
  }
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatarUrl },
    select: { id: true, email: true, nameEn: true, nameAm: true, avatarUrl: true },
  });
  await logAudit(req, { action: "UPDATE", resource: "USER", resourceId: req.user.id, before, after: { avatarUrl } });
  res.json(user);
});

export default router;
