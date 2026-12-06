/**
 * @openapi
 * tags:
 *   name: Users
 *   description: User management (system administrators)
 */
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize, pickPrimaryRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const ADMIN_ROLES = ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"];

const USER_SELECT = {
  id: true,
  email: true,
  username: true,
  nameEn: true,
  nameAm: true,
  avatarUrl: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  employee: { select: { id: true, employeeId: true } },
  roleAssignments: {
    where: { isActive: true },
    include: { role: { select: { code: true, nameEn: true, nameAm: true, category: true, isSystem: true } } },
  },
};

const userWithRole = (u) => ({
  ...u,
  roles: u.roleAssignments.map((a) => a.role),
  role: pickPrimaryRole(u.roleAssignments.map((a) => a.role.code)),
  roleAssignments: undefined,
});

// ── List users (admin+ see all) ──────────────────────────────
/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: List users (filterable by roleCode, status, search)
 */
router.get("/", authenticate, authorize(...ADMIN_ROLES), async (req, res) => {
  const { roleCode, status, search } = req.query;
  const where = {};
  if (status) where.status = status;
  if (roleCode) where.roleAssignments = { some: { isActive: true, role: { code: roleCode } } };
  if (search) {
    where.OR = [
      { nameEn: { contains: search } },
      { nameAm: { contains: search } },
      { email: { contains: search } },
    ];
  }
  const users = await prisma.user.findMany({
    where,
    select: USER_SELECT,
    orderBy: { createdAt: "desc" },
  });
  res.json(users.map(userWithRole));
});

// ── Get one user ─────────────────────────────────────────────
/**
 * @openapi
 * /users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get user by ID (self or admin)
 */
router.get("/:id", authenticate, async (req, res) => {
  const isOwn = req.user.id === req.params.id;
  const isAdmin = req.user.roles.some((r) => ADMIN_ROLES.includes(r));
  if (!isOwn && !isAdmin) return res.status(403).json({ error: "Forbidden" });
  const user = await prisma.user.findUnique({ where: { id: req.params.id }, select: USER_SELECT });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(userWithRole(user));
});

// ── Create user (admin+) with role assignments ───────────────
const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  nameEn: z.string().min(2),
  nameAm: z.string().min(2),
  username: z.string().min(2).optional(),
  roleCodes: z.array(z.string()).min(1, "At least one role code is required"),
  unitId: z.string().optional().nullable(),
});

/**
 * @openapi
 * /users:
 *   post:
 *     tags: [Users]
 *     summary: Create a user account with role assignments
 */
router.post("/", authenticate, authorize(...ADMIN_ROLES), validate(createUserSchema), async (req, res) => {
  const { email, password, nameEn, nameAm, username, roleCodes, unitId } = req.body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: "A user with this email already exists" });

  const roles = await prisma.role.findMany({ where: { code: { in: roleCodes }, isActive: true } });
  const found = new Set(roles.map((r) => r.code));
  const missing = roleCodes.filter((c) => !found.has(c));
  if (missing.length) return res.status(400).json({ error: `Unknown role codes: ${missing.join(", ")}` });

  // Only SUPER_ADMIN can create admin-level accounts
  const elevated = ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"];
  if (!req.user.roles.includes("SUPER_ADMIN") && roleCodes.some((c) => elevated.includes(c))) {
    return res.status(403).json({ error: "Only a Super Admin can create admin accounts" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      username,
      password: hashed,
      nameEn,
      nameAm,
      unitId: unitId || null,
      roleAssignments: {
        create: roles.map((r) => ({ roleId: r.id, assignedById: req.user.id, isActive: true })),
      },
    },
    select: USER_SELECT,
  });
  await logAudit(req, { action: "CREATE", resource: "USER", resourceId: user.id, after: { email, roleCodes } });
  res.status(201).json(userWithRole(user));
});

// ── Update user (self, or admin) ──────────────────────────────
const updateUserSchema = z.object({
  nameEn: z.string().min(2).optional(),
  nameAm: z.string().min(2).optional(),
  username: z.string().min(2).optional().nullable(),
  status: z.enum(["ACTIVE", "SUSPENDED", "DEACTIVATED", "LOCKED"]).optional(),
  avatarUrl: z.string().optional().nullable(),
  unitId: z.string().optional().nullable(),
  roleCodes: z.array(z.string()).optional(),
});

/**
 * @openapi
 * /users/{id}:
 *   patch:
 *     tags: [Users]
 *     summary: Update user (self, or admin — roleCodes replaces assignments)
 */
router.patch("/:id", authenticate, validate(updateUserSchema), async (req, res) => {
  const isOwn = req.user.id === req.params.id;
  const isAdmin = req.user.roles.some((r) => ADMIN_ROLES.includes(r));
  if (!isOwn && !isAdmin) return res.status(403).json({ error: "Forbidden" });

  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ error: "User not found" });

  const { roleCodes, unitId, ...fields } = req.body;
  // Non-admins may only edit their own basic profile
  if (!isAdmin && (roleCodes || fields.status)) {
    return res.status(403).json({ error: "Only admins can change roles or status" });
  }
  if (isOwn && fields.status && fields.status !== "ACTIVE") {
    return res.status(400).json({ error: "You cannot deactivate your own account" });
  }
  // Status change on a SUPER_ADMIN requires SUPER_ADMIN
  const targetIsSuper = await prisma.userRoleAssignment.findFirst({
    where: { userId: target.id, isActive: true, role: { code: "SUPER_ADMIN" } },
  });
  if (targetIsSuper && !req.user.roles.includes("SUPER_ADMIN")) {
    return res.status(403).json({ error: "Only a Super Admin can modify a Super Admin account" });
  }

  const before = { nameEn: target.nameEn, nameAm: target.nameAm, status: target.status };

  const data = { ...fields };
  if (unitId !== undefined) data.unitId = unitId || null;

  if (roleCodes) {
    const roles = await prisma.role.findMany({ where: { code: { in: roleCodes }, isActive: true } });
    const found = new Set(roles.map((r) => r.code));
    const missing = roleCodes.filter((c) => !found.has(c));
    if (missing.length) return res.status(400).json({ error: `Unknown role codes: ${missing.join(", ")}` });
    if (!req.user.roles.includes("SUPER_ADMIN") && roleCodes.some((c) => ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"].includes(c))) {
      return res.status(403).json({ error: "Only a Super Admin can assign admin roles" });
    }
    if (targetIsSuper && !roleCodes.includes("SUPER_ADMIN")) {
      return res.status(400).json({ error: "Cannot remove SUPER_ADMIN from this account" });
    }
    await prisma.userRoleAssignment.deleteMany({ where: { userId: target.id } });
    await prisma.userRoleAssignment.createMany({
      data: roles.map((r) => ({ userId: target.id, roleId: r.id, assignedById: req.user.id, isActive: true })),
    });
  }

  const user = await prisma.user.update({ where: { id: target.id }, data, select: USER_SELECT });
  await logAudit(req, { action: "UPDATE", resource: "USER", resourceId: target.id, before, after: { ...fields, roleCodes } });
  res.json(userWithRole(user));
});

// ── Reset password (admin resets any user's password) ────────
const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

/**
 * @openapi
 * /users/{id}/reset-password:
 *   post:
 *     tags: [Users]
 *     summary: Admin resets any user's password
 */
router.post("/:id/reset-password", authenticate, authorize(...ADMIN_ROLES), validate(resetPasswordSchema), async (req, res) => {
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ error: "User not found" });
  if (target.id === req.user.id) {
    return res.status(400).json({ error: "Use change-password to change your own password" });
  }
  const targetIsSuper = await prisma.userRoleAssignment.findFirst({
    where: { userId: target.id, isActive: true, role: { code: "SUPER_ADMIN" } },
  });
  if (targetIsSuper && !req.user.roles.includes("SUPER_ADMIN")) {
    return res.status(403).json({ error: "Only a Super Admin can reset a Super Admin password" });
  }
  const hashed = await bcrypt.hash(req.body.newPassword, 10);
  await prisma.user.update({
    where: { id: target.id },
    data: { password: hashed, mustChangePassword: true, passwordChangedAt: new Date() },
  });
  await prisma.session.updateMany({ where: { userId: target.id, isRevoked: false }, data: { isRevoked: true } });
  await logAudit(req, { action: "UPDATE", resource: "USER", resourceId: target.id, meta: { field: "password", reset: true } });
  res.json({ ok: true, message: `Password reset for ${target.email}` });
});

// ── Delete user (Super Admin only) ──────────────────────────
/**
 * @openapi
 * /users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Delete a user account (Super Admin only)
 */
router.delete("/:id", authenticate, authorize("SUPER_ADMIN"), async (req, res) => {
  if (req.user.id === req.params.id) {
    return res.status(400).json({ error: "You cannot delete your own account" });
  }
  const target = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!target) return res.status(404).json({ error: "User not found" });
  const targetIsSuper = await prisma.userRoleAssignment.findFirst({
    where: { userId: target.id, isActive: true, role: { code: "SUPER_ADMIN" } },
  });
  if (targetIsSuper) {
    const supers = await prisma.userRoleAssignment.count({ where: { isActive: true, role: { code: "SUPER_ADMIN" } } });
    if (supers <= 1) return res.status(400).json({ error: "Cannot delete the last Super Admin" });
  }
  const linkedEmployee = await prisma.employee.findUnique({ where: { userId: target.id } });
  if (linkedEmployee) {
    return res.status(400).json({ error: "This account is linked to employee record " + linkedEmployee.employeeId + " — deactivate or unlink the employee first" });
  }
  await prisma.user.delete({ where: { id: target.id } });
  await logAudit(req, { action: "DELETE", resource: "USER", resourceId: target.id, after: { email: target.email } });
  res.json({ ok: true, message: `Deleted ${target.email}` });
});

export default router;
