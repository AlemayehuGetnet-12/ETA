/**
 * @openapi
 * tags:
 *   name: Inspections
 *   description: Technical inspection workflow
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const INSPECTION_SELECT = {
  id: true,
  code: true,
  type: true,
  targetType: true,
  targetName: true,
  targetCompanyId: true,
  department: { select: { id: true, code: true, nameEn: true, nameAm: true } },
  inspector: { select: { id: true, nameEn: true, nameAm: true, avatarUrl: true } },
  status: true,
  severity: true,
  followUpRequired: true,
  scheduledDate: true,
  completedDate: true,
  findingsEn: true,
  findingsAm: true,
  recommendationEn: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
};

const createSchema = z.object({
  type: z.enum(["RADIATION", "ELECTRICAL", "CHEMICAL", "MATERIAL", "PLANT", "GENERAL"]),
  targetType: z.enum(["COMPANY", "FACILITY", "EQUIPMENT", "SITE"]).default("COMPANY"),
  targetName: z.string().min(2),
  targetCompanyId: z.string().optional().nullable(),
  departmentId: z.string().optional().nullable(),
  inspectorId: z.string().optional().nullable(),
  scheduledDate: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const patchSchema = z.object({
  status: z.enum(["SCHEDULED", "IN_PROGRESS", "COMPLETED", "APPROVED", "REJECTED", "CANCELLED"]).optional(),
  severity: z.enum(["NONE", "MINOR", "MAJOR", "CRITICAL"]).optional(),
  followUpRequired: z.boolean().optional(),
  scheduledDate: z.string().datetime().optional().nullable(),
  completedDate: z.string().datetime().optional().nullable(),
  findingsEn: z.string().optional().nullable(),
  findingsAm: z.string().optional().nullable(),
  recommendationEn: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  inspectorId: z.string().optional().nullable(),
  departmentId: z.string().optional().nullable(),
});

/**
 * @openapi
 * /inspections:
 *   get:
 *     tags: [Inspections]
 *     summary: List inspections (filterable)
 */
router.get("/", authenticate, async (req, res) => {
  const { status, type, inspectorId, targetCompanyId, mine } = req.query;
  const where = {};
  if (status) where.status = status;
  if (type) where.type = type;
  if (inspectorId) where.inspectorId = inspectorId;
  if (targetCompanyId) where.targetCompanyId = targetCompanyId;
  if (mine === "true") where.inspectorId = req.user.id;
  const inspections = await prisma.inspection.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: { ...INSPECTION_SELECT, targetCompany: { select: { id: true, code: true, nameEn: true } } },
  });
  res.json(inspections);
});

/**
 * @openapi
 * /inspections/{id}:
 *   get:
 *     tags: [Inspections]
 *     summary: Get inspection by ID
 */
router.get("/:id", authenticate, async (req, res) => {
  const inspection = await prisma.inspection.findUnique({
    where: { id: req.params.id },
    include: {
      department: { select: { id: true, code: true, nameEn: true, nameAm: true } },
      inspector: { select: { id: true, nameEn: true, nameAm: true, avatarUrl: true } },
      targetCompany: { select: { id: true, code: true, nameEn: true, contactEmail: true, contactPhone: true } },
    },
  });
  if (!inspection) return res.status(404).json({ error: "Inspection not found" });
  res.json(inspection);
});

/**
 * @openapi
 * /inspections:
 *   post:
 *     tags: [Inspections]
 *     summary: Schedule a new inspection
 */
router.post("/", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "INSPECTION_COORDINATOR", "SENIOR_INSPECTOR", "DEPARTMENT_HEAD", "DIRECTOR_GENERAL", "DEPUTY_DG"), validate(createSchema), async (req, res) => {
  const year = new Date().getFullYear();
  const count = await prisma.inspection.count();
  const code = `INS-${year}-${String(count + 1).padStart(4, "0")}`;
  const inspection = await prisma.inspection.create({
    data: { ...req.body, code },
    select: INSPECTION_SELECT,
  });
  await logAudit(req, { action: "CREATE", resource: "INSPECTION", resourceId: inspection.id, after: { code, type: inspection.type } });
  res.status(201).json(inspection);
});

/**
 * @openapi
 * /inspections/{id}:
 *   patch:
 *     tags: [Inspections]
 *     summary: Update inspection (progress, findings, severity)
 */
router.patch("/:id", authenticate, validate(patchSchema), async (req, res) => {
  const inspection = await prisma.inspection.findUnique({ where: { id: req.params.id } });
  if (!inspection) return res.status(404).json({ error: "Inspection not found" });

  const isAssigned = inspection.inspectorId === req.user.id;
  const isCoordinator = req.user.roles.some((r) =>
    ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "INSPECTION_COORDINATOR", "DEPARTMENT_HEAD", "DIRECTOR_GENERAL"].includes(r)
  );
  if (!isAssigned && !isCoordinator) {
    return res.status(403).json({ error: "Only the assigned inspector or a coordinator can update this inspection" });
  }

  const data = { ...req.body };
  if (data.status === "COMPLETED" && !data.completedDate) data.completedDate = new Date().toISOString();

  const before = { status: inspection.status, severity: inspection.severity };
  const updated = await prisma.inspection.update({ where: { id: inspection.id }, data, select: INSPECTION_SELECT });
  await logAudit(req, { action: "UPDATE", resource: "INSPECTION", resourceId: inspection.id, before, after: { status: updated.status, severity: updated.severity } });
  res.json(updated);
});

/**
 * @openapi
 * /inspections/{id}:
 *   delete:
 *     tags: [Inspections]
 *     summary: Cancel/delete an inspection
 */
router.delete("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "INSPECTION_COORDINATOR", "DIRECTOR_GENERAL"), async (req, res) => {
  const inspection = await prisma.inspection.findUnique({ where: { id: req.params.id } });
  if (!inspection) return res.status(404).json({ error: "Inspection not found" });
  await prisma.inspection.delete({ where: { id: inspection.id } });
  await logAudit(req, { action: "DELETE", resource: "INSPECTION", resourceId: inspection.id });
  res.json({ success: true });
});

/**
 * @openapi
 * /inspections/{id}/approve:
 *   post:
 *     tags: [Inspections]
 *     summary: Approve a completed inspection
 */
router.post("/:id/approve", authenticate, authorize("SUPER_ADMIN", "INSPECTION_COORDINATOR", "INSPECTION_QA_OFFICER", "SENIOR_INSPECTOR", "DEPARTMENT_HEAD", "DIRECTOR_GENERAL"), async (req, res) => {
  const inspection = await prisma.inspection.findUnique({ where: { id: req.params.id } });
  if (!inspection) return res.status(404).json({ error: "Inspection not found" });
  if (inspection.status !== "COMPLETED") {
    return res.status(400).json({ error: "Only completed inspections can be approved" });
  }
  const updated = await prisma.inspection.update({
    where: { id: inspection.id },
    data: { status: "APPROVED" },
    select: INSPECTION_SELECT,
  });
  await logAudit(req, { action: "APPROVE", resource: "INSPECTION", resourceId: inspection.id });
  res.json(updated);
});

/**
 * @openapi
 * /inspections/{id}/reject:
 *   post:
 *     tags: [Inspections]
 *     summary: Reject a completed inspection with a reason
 */
const rejectSchema = z.object({ reason: z.string().min(3) });

router.post("/:id/reject", authenticate, authorize("SUPER_ADMIN", "INSPECTION_COORDINATOR", "INSPECTION_QA_OFFICER", "SENIOR_INSPECTOR", "DEPARTMENT_HEAD", "DIRECTOR_GENERAL"), validate(rejectSchema), async (req, res) => {
  const inspection = await prisma.inspection.findUnique({ where: { id: req.params.id } });
  if (!inspection) return res.status(404).json({ error: "Inspection not found" });
  const updated = await prisma.inspection.update({
    where: { id: inspection.id },
    data: { status: "REJECTED", notes: [inspection.notes, `Rejected: ${req.body.reason}`].filter(Boolean).join("\n") },
    select: INSPECTION_SELECT,
  });
  await logAudit(req, { action: "REJECT", resource: "INSPECTION", resourceId: inspection.id, after: { reason: req.body.reason } });
  res.json(updated);
});

export default router;
