/**
 * @openapi
 * tags:
 *   name: Reports
 *   description: Field and compliance reports
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const reportSchema = z.object({
  titleEn: z.string().min(2),
  titleAm: z.string().min(2),
  bodyEn: z.string().optional().nullable(),
  bodyAm: z.string().optional().nullable(),
  type: z.enum(["FIELD", "COMPLIANCE", "INSPECTION", "ANNUAL"]).default("FIELD"),
  fileUrl: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"]).default("DRAFT"),
  unitId: z.string(), // legacy OrgUnit id
});

const reportPatchSchema = reportSchema.partial().omit({ unitId: true }).extend({
  unitId: z.string().optional(),
});

const LEGACY_UNIT_SELECT = { id: true, slug: true, nameEn: true, nameAm: true };
const AUTHOR_SELECT = { id: true, nameEn: true, nameAm: true, avatarUrl: true };

const strip = (r) => ({ ...r, unit: r.legacyUnit, legacyUnit: undefined });

/**
 * @openapi
 * /reports:
 *   get:
 *     tags: [Reports]
 *     summary: List reports (filterable by unitId, type, status)
 */
router.get("/", authenticate, async (req, res) => {
  const { unitId, type, status, mine } = req.query;
  const where = {};
  if (unitId) where.legacyUnitId = unitId;
  if (type) where.type = type;
  if (status) where.status = status;
  if (mine === "true") where.authorId = req.user.id;
  const reports = await prisma.report.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { author: { select: AUTHOR_SELECT }, legacyUnit: { select: LEGACY_UNIT_SELECT } },
  });
  res.json(reports.map(strip));
});

/**
 * @openapi
 * /reports/{id}:
 *   get:
 *     tags: [Reports]
 *     summary: Get report by ID
 */
router.get("/:id", authenticate, async (req, res) => {
  const report = await prisma.report.findUnique({
    where: { id: req.params.id },
    include: { author: { select: AUTHOR_SELECT }, legacyUnit: { select: LEGACY_UNIT_SELECT } },
  });
  if (!report) return res.status(404).json({ error: "Report not found" });
  res.json(strip(report));
});

/**
 * @openapi
 * /reports:
 *   post:
 *     tags: [Reports]
 *     summary: Create report
 */
router.post("/", authenticate, validate(reportSchema), async (req, res) => {
  const { unitId, ...rest } = req.body;
  const report = await prisma.report.create({
    data: { ...rest, legacyUnitId: unitId, authorId: req.user.id },
    include: { author: { select: AUTHOR_SELECT }, legacyUnit: { select: LEGACY_UNIT_SELECT } },
  });
  await logAudit(req, { action: "CREATE", resource: "REPORT", resourceId: report.id, after: { title: report.titleEn, type: report.type } });
  res.status(201).json(strip(report));
});

/**
 * @openapi
 * /reports/{id}:
 *   patch:
 *     tags: [Reports]
 *     summary: Update report (author or executive; Zod-validated)
 */
router.patch("/:id", authenticate, validate(reportPatchSchema), async (req, res) => {
  const report = await prisma.report.findUnique({ where: { id: req.params.id } });
  if (!report) return res.status(404).json({ error: "Report not found" });
  const isExecutive = req.user.roles.some((r) => ["DIRECTOR_GENERAL", "DEPUTY_DIRECTOR_GENERAL", "SYSTEM_ADMINISTRATOR"].includes(r));
  if (report.authorId !== req.user.id && !isExecutive) {
    return res.status(403).json({ error: "Forbidden" });
  }
  const { unitId, ...rest } = req.body;
  const data = { ...rest };
  if (unitId !== undefined) data.legacyUnitId = unitId;
  const before = { status: report.status, titleEn: report.titleEn };
  const updated = await prisma.report.update({ where: { id: report.id }, data });
  await logAudit(req, { action: "UPDATE", resource: "REPORT", resourceId: report.id, before, after: { status: updated.status } });
  res.json(updated);
});

/**
 * @openapi
 * /reports/{id}:
 *   delete:
 *     tags: [Reports]
 *     summary: Delete report
 */
router.delete("/:id", authenticate, authorize("ADMIN", "DIRECTOR_GENERAL"), async (req, res) => {
  const report = await prisma.report.findUnique({ where: { id: req.params.id } });
  if (!report) return res.status(404).json({ error: "Report not found" });
  await prisma.report.delete({ where: { id: report.id } });
  await logAudit(req, { action: "DELETE", resource: "REPORT", resourceId: report.id, after: { title: report.titleEn } });
  res.json({ success: true });
});

export default router;
