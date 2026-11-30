/**
 * @openapi
 * tags:
 *   name: Employees
 *   description: Institutional employee records (distinct from login accounts)
 */
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const EMPLOYEE_SELECT = {
  id: true,
  employeeId: true,
  userId: true,
  titleEn: true,
  titleAm: true,
  phoneNumber: true,
  employmentType: true,
  status: true,
  hireDate: true,
  user: { select: { id: true, email: true, nameEn: true, nameAm: true, avatarUrl: true, status: true } },
  department: { select: { id: true, code: true, nameEn: true, nameAm: true } },
  section: { select: { id: true, code: true, nameEn: true, nameAm: true } },
  unit: { select: { id: true, code: true, nameEn: true, nameAm: true } },
  team: { select: { id: true, code: true, nameEn: true, nameAm: true } },
  supervisor: { select: { id: true, employeeId: true, titleEn: true, user: { select: { nameEn: true, nameAm: true } } } },
  _count: { select: { competencies: true, specializations: true, positionAssignments: true } },
  createdAt: true,
  updatedAt: true,
};

// ── List employees ────────────────────────────────────────────
/**
 * @openapi
 * /employees:
 *   get:
 *     tags: [Employees]
 *     summary: List employees (filterable)
 */
router.get("/", authenticate, async (req, res) => {
  const { departmentId, status, search, supervisorId } = req.query;
  const where = {};
  if (departmentId) where.departmentId = departmentId;
  if (status) where.status = status;
  if (supervisorId) where.supervisorId = supervisorId;
  if (search) {
    where.OR = [
      { employeeId: { contains: search } },
      { titleEn: { contains: search } },
      { user: { is: { nameEn: { contains: search } } } },
      { user: { is: { nameAm: { contains: search } } } },
    ];
  }
  const employees = await prisma.employee.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: EMPLOYEE_SELECT,
  });
  res.json(employees);
});

// ── Get one employee (full detail incl. competencies) ───────
/**
 * @openapi
 * /employees/{id}:
 *   get:
 *     tags: [Employees]
 *     summary: Get employee with competencies, specializations, positions
 */
router.get("/:id", authenticate, async (req, res) => {
  const employee = await prisma.employee.findUnique({
    where: { id: req.params.id },
    include: {
      user: { select: { id: true, email: true, nameEn: true, nameAm: true, avatarUrl: true } },
      department: { select: { id: true, code: true, nameEn: true, nameAm: true } },
      section: { select: { id: true, code: true, nameEn: true, nameAm: true } },
      unit: { select: { id: true, code: true, nameEn: true, nameAm: true } },
      team: { select: { id: true, code: true, nameEn: true, nameAm: true } },
      supervisor: { select: { id: true, employeeId: true, user: { select: { nameEn: true, nameAm: true } } } },
      subordinates: { select: { id: true, employeeId: true, user: { select: { nameEn: true, nameAm: true } } } },
      competencies: true,
      specializations: { include: { specialization: true } },
      positionAssignments: { where: { isActive: true }, include: { position: true } },
      transferHistory: { orderBy: { transferDate: "desc" } },
      delegations: true,
      receivedDelegations: true,
    },
  });
  if (!employee) return res.status(404).json({ error: "Employee not found" });
  res.json(employee);
});

// ── Create employee ────────────────────────────────────────────
const createEmployeeSchema = z.object({
  userId: z.string().optional(),                 // link to an existing user account
  newAccount: z
    .object({
      email: z.string().email(),
      password: z.string().min(8),
      nameEn: z.string().min(2),
      nameAm: z.string().min(2),
      roleCodes: z.array(z.string()).default(["EMPLOYEE"]),
    })
    .optional(),
  employeeId: z.string().min(3).optional(),      // auto-generated if absent
  titleEn: z.string().optional(),
  titleAm: z.string().optional(),
  phoneNumber: z.string().optional(),
  nationalId: z.string().optional(),
  hireDate: z.string().datetime().optional().nullable(),
  employmentType: z.enum(["PERMANENT", "CONTRACT", "TEMPORARY"]).default("PERMANENT"),
  departmentId: z.string().optional().nullable(),
  sectionId: z.string().optional().nullable(),
  unitId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  supervisorId: z.string().optional().nullable(),
}).refine((d) => d.userId || d.newAccount, {
  message: "Provide either userId (existing account) or newAccount",
});

/**
 * @openapi
 * /employees:
 *   post:
 *     tags: [Employees]
 *     summary: Create an employee (link existing user or create a new account)
 */
router.post("/", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "HR_OFFICER", "DIRECTOR_GENERAL", "DEPUTY_DG"), validate(createEmployeeSchema), async (req, res) => {
  const { userId, newAccount, employeeId, ...fields } = req.body;

  let accountUserId = userId;
  if (!accountUserId) {
    const exists = await prisma.user.findUnique({ where: { email: newAccount.email } });
    if (exists) return res.status(409).json({ error: "A user with this email already exists" });
    const roles = await prisma.role.findMany({ where: { code: { in: newAccount.roleCodes }, isActive: true } });
    const missing = newAccount.roleCodes.filter((c) => !roles.some((r) => r.code === c));
    if (missing.length) return res.status(400).json({ error: `Unknown role codes: ${missing.join(", ")}` });
    const account = await prisma.user.create({
      data: {
        email: newAccount.email,
        password: await bcrypt.hash(newAccount.password, 10),
        nameEn: newAccount.nameEn,
        nameAm: newAccount.nameAm,
        roleAssignments: { create: roles.map((r) => ({ roleId: r.id, isActive: true })) },
      },
    });
    accountUserId = account.id;
  } else {
    const taken = await prisma.employee.findUnique({ where: { userId } });
    if (taken) return res.status(409).json({ error: "This user is already linked to an employee record" });
  }

  const empId = employeeId || `ETA-${new Date().getFullYear()}-${String(await prisma.employee.count() + 1).padStart(4, "0")}`;
  const dup = await prisma.employee.findUnique({ where: { employeeId: empId } });
  if (dup) return res.status(409).json({ error: `Employee ID ${empId} already exists` });

  const employee = await prisma.employee.create({
    data: { ...fields, employeeId: empId, userId: accountUserId },
    select: EMPLOYEE_SELECT,
  });
  await logAudit(req, { action: "CREATE", resource: "EMPLOYEE", resourceId: employee.id, after: { employeeId: empId } });
  res.status(201).json(employee);
});

// ── Update employee ───────────────────────────────────────────
const updateEmployeeSchema = z.object({
  titleEn: z.string().optional().nullable(),
  titleAm: z.string().optional().nullable(),
  phoneNumber: z.string().optional().nullable(),
  hireDate: z.string().datetime().optional().nullable(),
  employmentType: z.enum(["PERMANENT", "CONTRACT", "TEMPORARY"]).optional(),
  status: z.enum(["ACTIVE", "ON_LEAVE", "TRANSFERRED", "RETIRED", "TERMINATED"]).optional(),
  departmentId: z.string().optional().nullable(),
  sectionId: z.string().optional().nullable(),
  unitId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  supervisorId: z.string().optional().nullable(),
});

/**
 * @openapi
 * /employees/{id}:
 *   patch:
 *     tags: [Employees]
 *     summary: Update employee (records a transfer when department changes)
 */
router.patch("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "HR_OFFICER", "DEPARTMENT_HEAD", "DIRECTOR_GENERAL", "DEPUTY_DG"), validate(updateEmployeeSchema), async (req, res) => {
  const employee = await prisma.employee.findUnique({ where: { id: req.params.id } });
  if (!employee) return res.status(404).json({ error: "Employee not found" });

  const { departmentId, ...fields } = req.body;
  const data = { ...fields };

  if (departmentId !== undefined && departmentId !== employee.departmentId) {
    await prisma.employeeTransfer.create({
      data: {
        employeeId: employee.id,
        fromDepartmentId: employee.departmentId,
        toDepartmentId: departmentId || null,
        transferDate: new Date(),
      },
    });
    data.departmentId = departmentId || null;
    // Clear sub-structure when department changes
    data.sectionId = null;
    data.unitId = null;
    data.teamId = null;
  }

  const before = { status: employee.status, departmentId: employee.departmentId, titleEn: employee.titleEn };
  const updated = await prisma.employee.update({ where: { id: employee.id }, data, select: EMPLOYEE_SELECT });
  await logAudit(req, { action: "UPDATE", resource: "EMPLOYEE", resourceId: employee.id, before, after: { status: updated.status, departmentId: updated.departmentId } });
  res.json(updated);
});

// ── Deactivate (soft) ─────────────────────────────────────────
/**
 * @openapi
 * /employees/{id}:
 *   delete:
 *     tags: [Employees]
 *     summary: Terminate/deactivate an employee (soft)
 */
router.delete("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "HR_OFFICER", "DIRECTOR_GENERAL"), async (req, res) => {
  const employee = await prisma.employee.findUnique({ where: { id: req.params.id } });
  if (!employee) return res.status(404).json({ error: "Employee not found" });
  const updated = await prisma.employee.update({
    where: { id: employee.id },
    data: { status: "TERMINATED" },
    select: { id: true, employeeId: true, status: true },
  });
  await logAudit(req, { action: "DELETE", resource: "EMPLOYEE", resourceId: employee.id, before: { status: employee.status }, after: { status: "TERMINATED" } });
  res.json(updated);
});

export default router;
