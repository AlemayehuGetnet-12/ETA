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

const router = Router();

const reportSchema = z.object({
  titleEn: z.string().min(2),
  titleAm: z.string().min(2),
  bodyEn: z.string().optional(),
  bodyAm: z.string().optional(),
  type: z.enum(["FIELD","COMPLIANCE","INSPECTION","ANNUAL"]).default("FIELD"),
  fileUrl: z.string().url().optional().nullable(),
  unitId: z.string(),
});

/**
 * @openapi
 * /reports:
 *   get:
 *     tags: [Reports]
 *     summary: List reports (filterable by unitId, type)
 */
router.get("/", authenticate, async (req, res) => {
  const { unitId, type } = req.query;
  const where = {};
  if (unitId) where.unitId = unitId;
  if (type) where.type = type;
  const reports = await prisma.report.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id:true, nameEn:true, nameAm:true } },
      unit: { select: { id:true, slug:true, nameEn:true, nameAm:true } },
    },
  });
  res.json(reports);
});

router.get("/:id", authenticate, async (req, res) => {
  const report = await prisma.report.findUnique({
    where: { id: req.params.id },
    include: {
      author: { select: { id:true, nameEn:true, nameAm:true } },
      unit: { select: { id:true, slug:true, nameEn:true, nameAm:true } },
    },
  });
  if (!report) return res.status(404).json({ error: "Report not found" });
  res.json(report);
});

router.post("/", authenticate, validate(reportSchema), async (req, res) => {
  const report = await prisma.report.create({
    data: { ...req.body, authorId: req.user.id },
  });
  res.status(201).json(report);
});

router.patch("/:id", authenticate, async (req, res) => {
  const report = await prisma.report.findUnique({ where: { id: req.params.id } });
  if (!report) return res.status(404).json({ error: "Not found" });
  if (report.authorId !== req.user.id && !["ADMIN","DIRECTOR_GENERAL"].includes(req.user.role)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  const updated = await prisma.report.update({ where: { id: req.params.id }, data: req.body });
  res.json(updated);
});

router.delete("/:id", authenticate, authorize("ADMIN","DIRECTOR_GENERAL"), async (req, res) => {
  await prisma.report.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
