/**
 * @openapi
 * tags:
 *   name: OrgUnits
 *   description: Organizational unit management
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const unitSchema = z.object({
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  nameEn: z.string().min(2).max(200),
  nameAm: z.string().min(2).max(200),
  mandateEn: z.string().optional(),
  mandateAm: z.string().optional(),
  tier: z.enum(["GOVERNANCE","EXECUTIVE","EXEC_STAFF","DDG_DIVISION","DEPARTMENT","WORK_PROCESS","CROSS_CUTTING","REGIONAL"]),
  domain: z.enum(["GOVERNANCE","EXECUTIVE_SUPPORT","TECHNICAL_REGULATION","INSPECTION_COMPLIANCE","ADMIN_SUPPORT","CROSS_CUTTING","REGIONAL"]),
  order: z.number().int().default(0),
  parentId: z.string().optional().nullable(),
});

// ── Full org tree (nested) ────────────────────────────────────
/**
 * @openapi
 * /org-units/tree:
 *   get:
 *     tags: [OrgUnits]
 *     summary: Get full org tree (nested)
 *     security: []
 *     responses:
 *       200:
 *         description: Nested org tree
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
 *     parameters:
 *       - in: query
 *         name: tier
 *         schema: { type: string }
 *       - in: query
 *         name: domain
 *         schema: { type: string }
 *       - in: query
 *         name: parentId
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 */
router.get("/", async (req, res) => {
  const { tier, domain, parentId, search } = req.query;
  const where = {};
  if (tier) where.tier = tier;
  if (domain) where.domain = domain;
  if (parentId) where.parentId = parentId;
  if (search) where.OR = [
    { nameEn: { contains: search, mode: "insensitive" } },
    { nameAm: { contains: search } },
  ];
  const units = await prisma.orgUnit.findMany({
    where,
    orderBy: [{ tier: "asc" }, { sortOrder: "asc" }],
    include: {
      parent: { select: { id:true, slug:true, nameEn:true, nameAm:true } },
      _count: { select: { children:true, tasks:true, reports:true, staff:true } },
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
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 */
router.get("/:slug", async (req, res) => {
  const unit = await prisma.orgUnit.findUnique({
    where: { slug: req.params.slug },
    include: {
      parent: { select: { id:true, slug:true, nameEn:true, nameAm:true, tier:true } },
      children: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { children:true, tasks:true } } },
      },
      head: { select: { id:true, nameEn:true, nameAm:true, role:true, avatarUrl:true } },
      staff: { select: { id:true, nameEn:true, nameAm:true, role:true, avatarUrl:true } },
      tasks: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { assignee: { select: { id:true, nameEn:true, nameAm:true } } },
      },
      reports: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { author: { select: { id:true, nameEn:true, nameAm:true } } },
      },
      _count: { select: { children:true, tasks:true, reports:true, staff:true } },
    },
  });
  if (!unit) return res.status(404).json({ error: "Org unit not found" });

  // Build breadcrumb trail
  const breadcrumb = [];
  let cur = unit;
  while (cur.parent) {
    const p = await prisma.orgUnit.findUnique({
      where: { id: cur.parentId },
      select: { id:true, slug:true, nameEn:true, nameAm:true, tier:true, parentId:true,
        parent: { select: { id:true, slug:true, nameEn:true, nameAm:true, tier:true, parentId:true } } },
    });
    if (!p) break;
    breadcrumb.unshift({ id:p.id, slug:p.slug, nameEn:p.nameEn, nameAm:p.nameAm, tier:p.tier });
    cur = p;
  }

  res.json({ ...unit, breadcrumb });
});

// ── Create ────────────────────────────────────────────────────
router.post("/", authenticate, authorize("ADMIN","DIRECTOR_GENERAL"), validate(unitSchema), async (req, res) => {
  const unit = await prisma.orgUnit.create({ data: req.body });
  res.status(201).json(unit);
});

// ── Update ────────────────────────────────────────────────────
router.patch("/:slug", authenticate, authorize("ADMIN","DIRECTOR_GENERAL","DEPUTY_DG","DIRECTORATE_HEAD","DEPARTMENT_HEAD"), async (req, res) => {
  const unit = await prisma.orgUnit.findUnique({ where: { slug: req.params.slug } });
  if (!unit) return res.status(404).json({ error: "Not found" });
  const updated = await prisma.orgUnit.update({ where: { id: unit.id }, data: req.body });
  res.json(updated);
});

// ── Delete ────────────────────────────────────────────────────
router.delete("/:slug", authenticate, authorize("ADMIN"), async (req, res) => {
  const unit = await prisma.orgUnit.findUnique({ where: { slug: req.params.slug } });
  if (!unit) return res.status(404).json({ error: "Not found" });
  await prisma.orgUnit.delete({ where: { id: unit.id } });
  res.json({ success: true });
});

export default router;
