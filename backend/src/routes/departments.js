/**
 * @openapi
 * tags:
 *   name: Departments
 *   description: 24 configurable departments and their sub-structure
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();
const MAX_DEPARTMENTS = 24;

const DEPT_SELECT = {
  id: true,
  code: true,
  nameEn: true,
  nameAm: true,
  type: true,
  description: true,
  isActive: true,
  sortOrder: true,
  legacyOrgUnitSlug: true,
  head: { select: { id: true, employeeId: true, titleEn: true, user: { select: { nameEn: true, nameAm: true, avatarUrl: true } } } },
  _count: { select: { sections: true, employees: true, positions: true, workflows: true, vacancies: true } },
  createdAt: true,
  updatedAt: true,
};

// ── List departments ──────────────────────────────────────────
/**
 * @openapi
 * /departments:
 *   get:
 *     tags: [Departments]
 *     summary: List departments (public)
 */
router.get("/", async (req, res) => {
  const { type, isActive } = req.query;
  const where = {};
  if (type) where.type = type;
  if (isActive) where.isActive = isActive === "true";
  const departments = await prisma.department.findMany({
    where,
    orderBy: { sortOrder: "asc" },
    select: DEPT_SELECT,
  });
  res.json(departments);
});

// ── Get one department with structure ────────────────────────
/**
 * @openapi
 * /departments/{id}:
 *   get:
 *     tags: [Departments]
 *     summary: Get department with sections, units, teams, staff count
 */
router.get("/:id", async (req, res) => {
  const department = await prisma.department.findUnique({
    where: { id: req.params.id },
    include: {
      sections: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          units: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
            include: { teams: { where: { isActive: true }, orderBy: { sortOrder: "asc" } } },
          },
        },
      },
      employees: { where: { status: "ACTIVE" }, select: { id: true, employeeId: true, titleEn: true, titleAm: true } },
      _count: { select: { sections: true, employees: true } },
    },
  });
  if (!department) return res.status(404).json({ error: "Department not found" });
  res.json(department);
});

// ── Create department (24 max) ───────────────────────────────
const deptSchema = z.object({
  code: z.string().min(2).max(16).regex(/^[A-Z][A-Z0-9_]*$/),
  nameEn: z.string().min(2),
  nameAm: z.string().min(2),
  type: z.enum(["TECHNICAL", "SUPPORT"]),
  description: z.string().optional().nullable(),
  sortOrder: z.number().int().default(99),
  legacyOrgUnitSlug: z.string().optional().nullable(),
});

/**
 * @openapi
 * /departments:
 *   post:
 *     tags: [Departments]
 *     summary: Create a department (max 24 enforced)
 */
router.post("/", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL", "DEPUTY_DG"), validate(deptSchema), async (req, res) => {
  const count = await prisma.department.count();
  if (count >= MAX_DEPARTMENTS) {
    return res.status(400).json({ error: `Maximum of ${MAX_DEPARTMENTS} departments reached` });
  }
  const exists = await prisma.department.findUnique({ where: { code: req.body.code } });
  if (exists) return res.status(409).json({ error: `Department code ${req.body.code} already exists` });
  const department = await prisma.department.create({ data: req.body, select: DEPT_SELECT });
  await logAudit(req, { action: "CREATE", resource: "DEPARTMENT", resourceId: department.id, after: req.body });
  res.status(201).json(department);
});

// ── Update department ────────────────────────────────────────
const deptPatchSchema = deptSchema.partial().extend({
  isActive: z.boolean().optional(),
  headEmployeeId: z.string().optional().nullable(),
});

/**
 * @openapi
 * /departments/{id}:
 *   patch:
 *     tags: [Departments]
 *     summary: Update department
 */
router.patch("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPARTMENT_HEAD"), validate(deptPatchSchema), async (req, res) => {
  const department = await prisma.department.findUnique({ where: { id: req.params.id } });
  if (!department) return res.status(404).json({ error: "Department not found" });
  const { headEmployeeId, ...fields } = req.body;
  const data = { ...fields };
  if (headEmployeeId !== undefined) data.headId = headEmployeeId || null;
  const before = { nameEn: department.nameEn, isActive: department.isActive };
  const updated = await prisma.department.update({ where: { id: department.id }, data, select: DEPT_SELECT });
  await logAudit(req, { action: "UPDATE", resource: "DEPARTMENT", resourceId: department.id, before, after: { nameEn: updated.nameEn, isActive: updated.isActive } });
  res.json(updated);
});

// ── Delete (soft) department ─────────────────────────────────
/**
 * @openapi
 * /departments/{id}:
 *   delete:
 *     tags: [Departments]
 *     summary: Deactivate a department (soft delete)
 */
router.delete("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL"), async (req, res) => {
  const department = await prisma.department.findUnique({ where: { id: req.params.id } });
  if (!department) return res.status(404).json({ error: "Department not found" });
  const activeEmployees = await prisma.employee.count({ where: { departmentId: department.id, status: "ACTIVE" } });
  if (activeEmployees) {
    return res.status(409).json({ error: `Department still has ${activeEmployees} active employee(s)` });
  }
  const updated = await prisma.department.update({ where: { id: department.id }, data: { isActive: false }, select: DEPT_SELECT });
  await logAudit(req, { action: "DELETE", resource: "DEPARTMENT", resourceId: department.id, before: { isActive: true } });
  res.json(updated);
});

// ═════════════════════════════════════════════════════════════
// SUB-STRUCTURE: Sections, Units, Teams
// ═════════════════════════════════════════════════════════════

const sectionSchema = z.object({
  code: z.string().min(2).max(16),
  nameEn: z.string().min(2),
  nameAm: z.string().min(2),
  departmentId: z.string(),
  description: z.string().optional().nullable(),
  sortOrder: z.number().int().default(0),
});
const unitSchema = z.object({
  code: z.string().min(2).max(16),
  nameEn: z.string().min(2),
  nameAm: z.string().min(2),
  sectionId: z.string(),
  description: z.string().optional().nullable(),
  sortOrder: z.number().int().default(0),
});
const teamSchema = z.object({
  code: z.string().min(2).max(16),
  nameEn: z.string().min(2),
  nameAm: z.string().min(2),
  unitId: z.string(),
  description: z.string().optional().nullable(),
  sortOrder: z.number().int().default(0),
});

/**
 * @openapi
 * /departments/sections:
 *   post:
 *     tags: [Departments]
 *     summary: Create a section under a department
 */
router.post("/sections", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPARTMENT_HEAD"), validate(sectionSchema), async (req, res) => {
  const dept = await prisma.department.findUnique({ where: { id: req.body.departmentId } });
  if (!dept) return res.status(404).json({ error: "Department not found" });
  const section = await prisma.section.create({ data: req.body });
  await logAudit(req, { action: "CREATE", resource: "SECTION", resourceId: section.id, after: { code: section.code } });
  res.status(201).json(section);
});

/**
 * @openapi
 * /departments/units:
 *   post:
 *     tags: [Departments]
 *     summary: Create a unit under a section
 */
router.post("/units", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DEPARTMENT_HEAD", "SECTION_HEAD"), validate(unitSchema), async (req, res) => {
  const section = await prisma.section.findUnique({ where: { id: req.body.sectionId } });
  if (!section) return res.status(404).json({ error: "Section not found" });
  const unit = await prisma.unit.create({ data: req.body });
  await logAudit(req, { action: "CREATE", resource: "UNIT", resourceId: unit.id, after: { code: unit.code } });
  res.status(201).json(unit);
});

/**
 * @openapi
 * /departments/teams:
 *   post:
 *     tags: [Departments]
 *     summary: Create a team under a unit
 */
router.post("/teams", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DEPARTMENT_HEAD", "SECTION_HEAD", "UNIT_COORDINATOR"), validate(teamSchema), async (req, res) => {
  const unit = await prisma.unit.findUnique({ where: { id: req.body.unitId } });
  if (!unit) return res.status(404).json({ error: "Unit not found" });
  const team = await prisma.team.create({ data: req.body });
  await logAudit(req, { action: "CREATE", resource: "TEAM", resourceId: team.id, after: { code: team.code } });
  res.status(201).json(team);
});

export default router;
