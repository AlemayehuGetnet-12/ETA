/**
 * @openapi
 * tags:
 *   name: OrgUnits
 *   description: Organizational unit management (legacy tree)
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const unitSchema = z.object({
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  nameEn: z.string().min(2).max(200),
  nameAm: z.string().min(2).max(200),
  mandateEn: z.string().optional(),
  mandateAm: z.string().optional(),
  tier: z.enum(["GOVERNANCE", "EXECUTIVE", "EXEC_STAFF", "DDG_DIVISION", "DEPARTMENT", "WORK_PROCESS", "CROSS_CUTTING", "REGIONAL"]),
  domain: z.enum(["GOVERNANCE", "EXECUTIVE_SUPPORT", "TECHNICAL_REGULATION", "INSPECTION_COMPLIANCE", "ADMIN_SUPPORT", "CROSS_CUTTING", "REGIONAL"]),
  sortOrder: z.number().int().default(0),
  parentId: z.string().optional().nullable(),
});

const unitPatchSchema = unitSchema.partial().extend({
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
});

const STAFF_SELECT = { id: true, nameEn: true, nameAm: true, avatarUrl: true };

// ── Full org tree (nested) ────────────────────────────────────
/**
 * @openapi
 * /org-units/tree:
 *   get:
 *     tags: [OrgUnits]
 *     summary: Get full org tree (nested)
 *     security: []
 */
router.get("/tree", async (_req, res) => {
  const roots = await prisma.orgUnit.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    include: buildInclude(6),
  });
  res.json(roots);
});

function buildInclude(depth) {
  if (depth === 0) return {};
  return { children: { orderBy: { sortOrder: "asc" }, include: buildInclude(depth - 1) } };
}

// ── Flat list with optional filters ──────────────────────────
/**
 * @openapi
 * /org-units:
 *   get:
 *     tags: [OrgUnits]
 *     summary: List org units (flat, filterable)
 *     security: []
 */
router.get("/", async (req, res) => {
  const { tier, domain, parentId, search } = req.query;
  const where = {};
  if (tier) where.tier = tier;
  if (domain) where.domain = domain;
  if (parentId) where.parentId = parentId;
  if (search) {
    // NOTE: SQLite does not support mode:"insensitive" — plain contains
    where.OR = [
      { nameEn: { contains: search } },
      { nameAm: { contains: search } },
      { slug: { contains: search } },
    ];
  }
  const units = await prisma.orgUnit.findMany({
    where,
    orderBy: [{ tier: "asc" }, { sortOrder: "asc" }],
    include: {
      parent: { select: { id: true, slug: true, nameEn: true, nameAm: true } },
      _count: { select: { children: true, tasks: true, reports: true, staff: true } },
    },
  });
  res.json(units);
});

// ── Single unit by slug ───────────────────────────────────────
/**
 * @openapi
 * /org-units/{slug}:
 *   get:
 *     tags: [OrgUnits]
 *     summary: Get org unit by slug
 *     security: []
 */
router.get("/:slug", async (req, res) => {
  const unit = await prisma.orgUnit.findUnique({
    where: { slug: req.params.slug },
    include: {
      parent: { select: { id: true, slug: true, nameEn: true, nameAm: true, tier: true } },
      children: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { children: true, tasks: true } } },
      },
      head: { select: STAFF_SELECT },
      staff: { select: STAFF_SELECT },
      reports: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { author: { select: { id: true, nameEn: true, nameAm: true } } },
      },
      _count: { select: { children: true, reports: true, staff: true } },
    },
  });
  if (!unit) return res.status(404).json({ error: "Org unit not found" });

  // Tasks for this unit (relation on Task.legacyUnit)
  const tasks = await prisma.task.findMany({
    where: { legacyUnitId: unit.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { assignee: { select: { id: true, nameEn: true, nameAm: true } } },
  });
  const taskCount = await prisma.task.count({ where: { legacyUnitId: unit.id } });

  // Build breadcrumb trail
  const breadcrumb = [];
  let parentId = unit.parentId;
  while (parentId) {
    const p = await prisma.orgUnit.findUnique({
      where: { id: parentId },
      select: { id: true, slug: true, nameEn: true, nameAm: true, tier: true, parentId: true },
    });
    if (!p) break;
    breadcrumb.unshift({ id: p.id, slug: p.slug, nameEn: p.nameEn, nameAm: p.nameAm, tier: p.tier });
    parentId = p.parentId;
  }

  res.json({ ...unit, tasks, _count: { ...unit._count, tasks: taskCount }, breadcrumb });
});

// ── Create ────────────────────────────────────────────────────
/**
 * @openapi
 * /org-units:
 *   post:
 *     tags: [OrgUnits]
 *     summary: Create org unit
 */
router.post("/", authenticate, authorize("ADMIN", "DIRECTOR_GENERAL"), validate(unitSchema), async (req, res) => {
  const unit = await prisma.orgUnit.create({ data: req.body });
  await logAudit(req, { action: "CREATE", resource: "ORG_UNIT", resourceId: unit.id, after: { slug: unit.slug } });
  res.status(201).json(unit);
});

// ── Update ────────────────────────────────────────────────────
/**
 * @openapi
 * /org-units/{slug}:
 *   patch:
 *     tags: [OrgUnits]
 *     summary: Update org unit
 */
router.patch("/:slug", authenticate, authorize("ADMIN", "DIRECTOR_GENERAL", "DEPUTY_DG", "DIRECTORATE_HEAD", "DEPARTMENT_HEAD"), validate(unitPatchSchema), async (req, res) => {
  const unit = await prisma.orgUnit.findUnique({ where: { slug: req.params.slug } });
  if (!unit) return res.status(404).json({ error: "Not found" });
  const updated = await prisma.orgUnit.update({ where: { id: unit.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "ORG_UNIT", resourceId: unit.id, before: { nameEn: unit.nameEn, sortOrder: unit.sortOrder }, after: { nameEn: updated.nameEn, sortOrder: updated.sortOrder } });
  res.json(updated);
});

// ── Delete ────────────────────────────────────────────────────
/**
 * @openapi
 * /org-units/{slug}:
 *   delete:
 *     tags: [OrgUnits]
 *     summary: Delete org unit
 */
router.delete("/:slug", authenticate, authorize("ADMIN"), async (req, res) => {
  const unit = await prisma.orgUnit.findUnique({ where: { slug: req.params.slug } });
  if (!unit) return res.status(404).json({ error: "Not found" });
  const childCount = await prisma.orgUnit.count({ where: { parentId: unit.id } });
  if (childCount) return res.status(400).json({ error: "Cannot delete a unit that has child units" });
  await prisma.orgUnit.delete({ where: { id: unit.id } });
  await logAudit(req, { action: "DELETE", resource: "ORG_UNIT", resourceId: unit.id });
  res.json({ success: true });
});

export default router;
