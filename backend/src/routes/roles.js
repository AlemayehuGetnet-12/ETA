/**
 * @openapi
 * tags:
 *   name: Roles
 *   description: Role and permission management (Super Admin)
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const ROLE_SELECT = {
  id: true,
  code: true,
  nameEn: true,
  nameAm: true,
  category: true,
  isSystem: true,
  isActive: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { rolePermissions: true, userRoles: true } },
};

// ── List roles ────────────────────────────────────────────────
/**
 * @openapi
 * /roles:
 *   get:
 *     tags: [Roles]
 *     summary: List all roles (with permission and user counts)
 */
router.get("/", authenticate, async (req, res) => {
  const { category, isActive } = req.query;
  const where = {};
  if (category) where.category = category;
  if (isActive) where.isActive = isActive === "true";
  const roles = await prisma.role.findMany({
    where,
    orderBy: [{ category: "asc" }, { nameEn: "asc" }],
    select: ROLE_SELECT,
  });
  res.json(roles);
});

// ── List permissions for a role ───────────────────────────────
/**
 * @openapi
 * /roles/{id}/permissions:
 *   get:
 *     tags: [Roles]
 *     summary: List permission codes assigned to a role
 */
router.get("/:id/permissions", authenticate, async (req, res) => {
  const role = await prisma.role.findUnique({ where: { id: req.params.id } });
  if (!role) return res.status(404).json({ error: "Role not found" });
  const perms = await prisma.rolePermission.findMany({
    where: { roleId: role.id },
    include: { permission: { select: { id: true, code: true, action: true, resource: true, scope: true, description: true } } },
  });
  res.json(perms.map((p) => p.permission));
});

// ── Get one role (full detail) ─────────────────────────────────
/**
 * @openapi
 * /roles/{id}:
 *   get:
 *     tags: [Roles]
 *     summary: Get role by ID
 */
router.get("/:id", authenticate, async (req, res) => {
  const role = await prisma.role.findUnique({
    where: { id: req.params.id },
    include: {
      rolePermissions: { include: { permission: true } },
      _count: { select: { userRoles: true } },
    },
  });
  if (!role) return res.status(404).json({ error: "Role not found" });
  res.json(role);
});

// ── Create custom role ────────────────────────────────────────
const createRoleSchema = z.object({
  code: z.string().min(2).max(64).regex(/^[A-Z][A-Z0-9_]*$/, "Code must be UPPER_SNAKE_CASE"),
  nameEn: z.string().min(2),
  nameAm: z.string().min(2),
  description: z.string().optional(),
  permissionCodes: z.array(z.string()).default([]),
});

/**
 * @openapi
 * /roles:
 *   post:
 *     tags: [Roles]
 *     summary: Create a custom role with permissions
 */
router.post("/", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"), validate(createRoleSchema), async (req, res) => {
  const { code, nameEn, nameAm, description, permissionCodes } = req.body;
  const exists = await prisma.role.findUnique({ where: { code } });
  if (exists) return res.status(409).json({ error: `Role code ${code} already exists` });
  const perms = permissionCodes.length
    ? await prisma.permission.findMany({ where: { code: { in: permissionCodes } } })
    : [];
  const missing = permissionCodes.filter((c) => !perms.some((p) => p.code === c));
  if (missing.length) return res.status(400).json({ error: `Unknown permissions: ${missing.join(", ")}` });

  const role = await prisma.role.create({
    data: {
      code,
      nameEn,
      nameAm,
      description,
      category: "CUSTOM",
      isSystem: false,
      rolePermissions: { create: perms.map((p) => ({ permissionId: p.id })) },
    },
    select: ROLE_SELECT,
  });
  await logAudit(req, { action: "CREATE", resource: "ROLE", resourceId: role.id, after: { code, permissionCodes } });
  res.status(201).json(role);
});

// ── Update role (system roles: metadata only) ─────────────────
const updateRoleSchema = z.object({
  nameEn: z.string().min(2).optional(),
  nameAm: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  permissionCodes: z.array(z.string()).optional(), // replaces the full set
});

/**
 * @openapi
 * /roles/{id}:
 *   patch:
 *     tags: [Roles]
 *     summary: Update role; permissionCodes replaces the permission set
 */
router.patch("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"), validate(updateRoleSchema), async (req, res) => {
  const role = await prisma.role.findUnique({ where: { id: req.params.id } });
  if (!role) return res.status(404).json({ error: "Role not found" });
  const { permissionCodes, ...fields } = req.body;
  if (role.isSystem && fields.isActive === false) {
    return res.status(400).json({ error: "Cannot deactivate a system role" });
  }
  const before = { nameEn: role.nameEn, isActive: role.isActive, permissions: undefined };

  if (permissionCodes) {
    if (role.code === "SUPER_ADMIN") {
      return res.status(400).json({ error: "SUPER_ADMIN permissions cannot be modified" });
    }
    const perms = await prisma.permission.findMany({ where: { code: { in: permissionCodes } } });
    const missing = permissionCodes.filter((c) => !perms.some((p) => p.code === c));
    if (missing.length) return res.status(400).json({ error: `Unknown permissions: ${missing.join(", ")}` });
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({ data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })) });
  }

  const updated = await prisma.role.update({ where: { id: role.id }, data: fields, select: ROLE_SELECT });
  await logAudit(req, { action: "UPDATE", resource: "ROLE", resourceId: role.id, before, after: { nameEn: updated.nameEn, isActive: updated.isActive, permissionCodes } });
  res.json(updated);
});

// ── Delete role (custom only) ─────────────────────────────────
/**
 * @openapi
 * /roles/{id}:
 *   delete:
 *     tags: [Roles]
 *     summary: Delete a custom role (system roles are protected)
 */
router.delete("/:id", authenticate, authorize("SUPER_ADMIN"), async (req, res) => {
  const role = await prisma.role.findUnique({ where: { id: req.params.id } });
  if (!role) return res.status(404).json({ error: "Role not found" });
  if (role.isSystem) return res.status(400).json({ error: "System roles cannot be deleted" });
  const inUse = await prisma.userRoleAssignment.count({ where: { roleId: role.id, isActive: true } });
  if (inUse) return res.status(409).json({ error: `Role is assigned to ${inUse} user(s) — unassign first` });
  await prisma.role.delete({ where: { id: role.id } });
  await logAudit(req, { action: "DELETE", resource: "ROLE", resourceId: role.id });
  res.json({ success: true });
});

export default router;
