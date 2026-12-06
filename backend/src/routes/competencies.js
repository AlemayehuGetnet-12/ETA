/**
 * @openapi
 * tags:
 *   name: Competencies
 *   description: Employee competencies and technical specializations
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const MANAGE_ROLES = ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "HR_OFFICER", "DEPARTMENT_HEAD", "SECTION_HEAD", "UNIT_COORDINATOR"];

// ── Competencies for an employee ─────────────────────────────
/**
 * @openapi
 * /competencies/{employeeId}:
 *   get:
 *     tags: [Competencies]
 *     summary: List competencies for an employee
 */
router.get("/:employeeId", authenticate, async (req, res) => {
  const employee = await prisma.employee.findUnique({ where: { id: req.params.employeeId } });
  if (!employee) return res.status(404).json({ error: "Employee not found" });
  const competencies = await prisma.employeeCompetency.findMany({
    where: { employeeId: employee.id },
    orderBy: { createdAt: "desc" },
  });
  const specializations = await prisma.employeeSpecialization.findMany({
    where: { employeeId: employee.id },
    include: { specialization: true },
  });
  res.json({ competencies, specializations });
});

// ── Add competency ────────────────────────────────────────────
const competencySchema = z.object({
  employeeId: z.string(),
  competencyName: z.string().min(2),
  domain: z.string().min(2),
  level: z.enum(["BASIC", "INTERMEDIATE", "ADVANCED", "EXPERT"]).default("BASIC"),
  assessedDate: z.string().datetime().optional().nullable(),
  assessedById: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

/**
 * @openapi
 * /competencies:
 *   post:
 *     tags: [Competencies]
 *     summary: Record a competency for an employee
 */
router.post("/", authenticate, authorize(...MANAGE_ROLES), validate(competencySchema), async (req, res) => {
  const employee = await prisma.employee.findUnique({ where: { id: req.body.employeeId } });
  if (!employee) return res.status(404).json({ error: "Employee not found" });
  const competency = await prisma.employeeCompetency.create({ data: req.body });
  await logAudit(req, { action: "CREATE", resource: "COMPETENCY", resourceId: competency.id, after: { name: competency.competencyName, level: competency.level } });
  res.status(201).json(competency);
});

// ── Update competency level ───────────────────────────────────
const patchSchema = z.object({
  level: z.enum(["BASIC", "INTERMEDIATE", "ADVANCED", "EXPERT"]).optional(),
  assessedDate: z.string().datetime().optional().nullable(),
  notes: z.string().optional().nullable(),
});

/**
 * @openapi
 * /competencies/id/{id}:
 *   patch:
 *     tags: [Competencies]
 *     summary: Update a competency record
 */
router.patch("/id/:id", authenticate, authorize(...MANAGE_ROLES), validate(patchSchema), async (req, res) => {
  const competency = await prisma.employeeCompetency.findUnique({ where: { id: req.params.id } });
  if (!competency) return res.status(404).json({ error: "Competency not found" });
  const before = { level: competency.level };
  const updated = await prisma.employeeCompetency.update({ where: { id: competency.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "COMPETENCY", resourceId: competency.id, before, after: { level: updated.level } });
  res.json(updated);
});

/**
 * @openapi
 * /competencies/id/{id}:
 *   delete:
 *     tags: [Competencies]
 *     summary: Delete a competency record
 */
router.delete("/id/:id", authenticate, authorize(...MANAGE_ROLES), async (req, res) => {
  const competency = await prisma.employeeCompetency.findUnique({ where: { id: req.params.id } });
  if (!competency) return res.status(404).json({ error: "Competency not found" });
  await prisma.employeeCompetency.delete({ where: { id: competency.id } });
  await logAudit(req, { action: "DELETE", resource: "COMPETENCY", resourceId: competency.id });
  res.json({ success: true });
});

// ── Specialization catalogue ──────────────────────────────────
/**
 * @openapi
 * /competencies/specializations:
 *   get:
 *     tags: [Competencies]
 *     summary: List technical specializations (public catalogue)
 */
router.get("/specializations/all", async (_req, res) => {
  const specializations = await prisma.technicalSpecialization.findMany({
    where: { isActive: true },
    orderBy: { domain: "asc" },
  });
  res.json(specializations);
});

// ── Assign specialization to employee ────────────────────────
const specializationSchema = z.object({
  employeeId: z.string(),
  specializationId: z.string(),
  certificationNumber: z.string().optional().nullable(),
  certifiedDate: z.string().datetime().optional().nullable(),
  expiryDate: z.string().datetime().optional().nullable(),
  issuingBody: z.string().optional().nullable(),
  level: z.enum(["BASIC", "INTERMEDIATE", "ADVANCED", "EXPERT"]).default("BASIC"),
});

/**
 * @openapi
 * /competencies/specializations:
 *   post:
 *     tags: [Competencies]
 *     summary: Assign a technical specialization to an employee
 */
router.post("/specializations", authenticate, authorize(...MANAGE_ROLES), validate(specializationSchema), async (req, res) => {
  const employee = await prisma.employee.findUnique({ where: { id: req.body.employeeId } });
  if (!employee) return res.status(404).json({ error: "Employee not found" });
  const spec = await prisma.technicalSpecialization.findUnique({ where: { id: req.body.specializationId } });
  if (!spec) return res.status(404).json({ error: "Specialization not found" });
  const dup = await prisma.employeeSpecialization.findUnique({
    where: { employeeId_specializationId: { employeeId: req.body.employeeId, specializationId: req.body.specializationId } },
  });
  if (dup) return res.status(409).json({ error: "Employee already holds this specialization" });
  const created = await prisma.employeeSpecialization.create({ data: req.body });
  await logAudit(req, { action: "CREATE", resource: "SPECIALIZATION", resourceId: created.id, after: { specialization: spec.nameEn, level: created.level } });
  res.status(201).json(created);
});

export default router;
