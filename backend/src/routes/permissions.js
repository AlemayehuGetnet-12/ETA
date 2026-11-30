/**
 * @openapi
 * tags:
 *   name: Permissions
 *   description: Permission catalogue (14 actions × 20 resources)
 */
import { Router } from "express";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

/**
 * @openapi
 * /permissions:
 *   get:
 *     tags: [Permissions]
 *     summary: List all permissions (filterable by resource/action)
 */
router.get("/", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"), async (req, res) => {
  const { resource, action } = req.query;
  const where = {};
  if (resource) where.resource = resource;
  if (action) where.action = action;
  const permissions = await prisma.permission.findMany({
    where,
    orderBy: [{ resource: "asc" }, { action: "asc" }],
  });
  res.json(permissions);
});

/**
 * @openapi
 * /permissions/matrix:
 *   get:
 *     tags: [Permissions]
 *     summary: Permission catalogue grouped by resource
 */
router.get("/matrix", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"), async (_req, res) => {
  const permissions = await prisma.permission.findMany({ orderBy: { resource: "asc" } });
  const matrix = {};
  for (const p of permissions) {
    (matrix[p.resource] ??= []).push(p);
  }
  res.json(matrix);
});

export default router;
