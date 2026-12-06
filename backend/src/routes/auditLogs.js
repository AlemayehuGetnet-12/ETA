/**
 * @openapi
 * tags:
 *   name: AuditLogs
 *   description: Security audit trail (read-only, admin)
 */
import { Router } from "express";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

/**
 * @openapi
 * /audit-logs:
 *   get:
 *     tags: [AuditLogs]
 *     summary: Query the audit trail (admin only)
 *     parameters:
 *       - { in: query, name: userId, schema: { type: string } }
 *       - { in: query, name: resource, schema: { type: string } }
 *       - { in: query, name: action, schema: { type: string } }
 *       - { in: query, name: limit, schema: { type: integer } }
 */
router.get("/", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "INTERNAL_AUDITOR"), async (req, res) => {
  const { userId, resource, action, limit } = req.query;
  const where = {};
  if (userId) where.userId = userId;
  if (resource) where.resource = resource;
  if (action) where.action = action;
  const logs = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: Math.min(parseInt(limit, 10) || 100, 500),
    include: { user: { select: { id: true, email: true, nameEn: true, nameAm: true } } },
  });
  const total = await prisma.auditLog.count({ where });
  res.json({ logs, total });
});

/**
 * @openapi
 * /audit-logs/stats:
 *   get:
 *     tags: [AuditLogs]
 *     summary: Audit trail summary (counts by resource/action)
 */
router.get("/stats", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "INTERNAL_AUDITOR"), async (_req, res) => {
  const byResource = await prisma.auditLog.groupBy({ by: ["resource"], _count: { _all: true } });
  const byAction = await prisma.auditLog.groupBy({ by: ["action"], _count: { _all: true } });
  const last24h = await prisma.auditLog.count({
    where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
  });
  res.json({ byResource, byAction, last24h });
});

export default router;
