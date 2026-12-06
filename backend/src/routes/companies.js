/**
 * @openapi
 * tags:
 *   name: Companies
 *   description: External company registration and service requests
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const MANAGE_ROLES = ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "CUSTOMER_SERVICE_OFFICER", "COMPLIANCE_OFFICER", "INSPECTION_COORDINATOR", "DEPARTMENT_HEAD", "DIRECTOR_GENERAL"];

const COMPANY_SELECT = {
  id: true,
  code: true,
  nameEn: true,
  nameAm: true,
  registrationNo: true,
  sector: true,
  contactEmail: true,
  contactPhone: true,
  address: true,
  isActive: true,
  createdAt: true,
  _count: { select: { serviceRequests: true, users: true } },
};

// ── List companies ──────────────────────────────────────────
/**
 * @openapi
 * /companies:
 *   get:
 *     tags: [Companies]
 *     summary: List registered companies
 */
router.get("/", authenticate, authorize(...MANAGE_ROLES), async (req, res) => {
  const { isActive, search, sector } = req.query;
  const where = {};
  if (isActive) where.isActive = isActive === "true";
  if (sector) where.sector = sector;
  if (search) {
    where.OR = [{ nameEn: { contains: search } }, { nameAm: { contains: search } }, { registrationNo: { contains: search } }];
  }
  const companies = await prisma.company.findMany({ where, orderBy: { createdAt: "desc" }, select: COMPANY_SELECT });
  res.json(companies);
});

/**
 * @openapi
 * /companies/{id}:
 *   get:
 *     tags: [Companies]
 *     summary: Get company with its service requests
 */
router.get("/:id", authenticate, authorize(...MANAGE_ROLES), async (req, res) => {
  const company = await prisma.company.findUnique({
    where: { id: req.params.id },
    include: {
      serviceRequests: { orderBy: { createdAt: "desc" }, include: { _count: { select: { documents: true } } } },
      users: { select: { id: true, role: true, user: { select: { id: true, email: true, nameEn: true, nameAm: true } } } },
    },
  });
  if (!company) return res.status(404).json({ error: "Company not found" });
  res.json(company);
});

// ── Register company ─────────────────────────────────────────
const companySchema = z.object({
  code: z.string().min(2).max(16).optional(),
  nameEn: z.string().min(2),
  nameAm: z.string().optional(),
  registrationNo: z.string().optional(),
  sector: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
});

/**
 * @openapi
 * /companies:
 *   post:
 *     tags: [Companies]
 *     summary: Register an external company (code auto-generated if absent)
 */
router.post("/", authenticate, authorize(...MANAGE_ROLES), validate(companySchema), async (req, res) => {
  let code = req.body.code;
  if (!code) {
    const year = new Date().getFullYear();
    const count = await prisma.company.count();
    code = `CMP-${year}-${String(count + 1).padStart(3, "0")}`;
  }
  const dup = await prisma.company.findUnique({ where: { code } });
  if (dup) return res.status(409).json({ error: `Company code ${code} already exists` });
  if (req.body.registrationNo) {
    const dupReg = await prisma.company.findUnique({ where: { registrationNo: req.body.registrationNo } });
    if (dupReg) return res.status(409).json({ error: "A company with this registration number already exists" });
  }
  const company = await prisma.company.create({ data: { ...req.body, code }, select: COMPANY_SELECT });
  await logAudit(req, { action: "CREATE", resource: "COMPANY", resourceId: company.id, after: { code, nameEn: company.nameEn } });
  res.status(201).json(company);
});

// ── Update company ───────────────────────────────────────────
const patchSchema = companySchema.partial().extend({ isActive: z.boolean().optional() });

/**
 * @openapi
 * /companies/{id}:
 *   patch:
 *     tags: [Companies]
 *     summary: Update a company
 */
router.patch("/:id", authenticate, authorize(...MANAGE_ROLES), validate(patchSchema), async (req, res) => {
  const company = await prisma.company.findUnique({ where: { id: req.params.id } });
  if (!company) return res.status(404).json({ error: "Company not found" });
  const before = { nameEn: company.nameEn, isActive: company.isActive };
  const updated = await prisma.company.update({ where: { id: company.id }, data: req.body, select: COMPANY_SELECT });
  await logAudit(req, { action: "UPDATE", resource: "COMPANY", resourceId: company.id, before, after: { nameEn: updated.nameEn, isActive: updated.isActive } });
  res.json(updated);
});

/**
 * @openapi
 * /companies/{id}:
 *   delete:
 *     tags: [Companies]
 *     summary: Deactivate a company (soft)
 */
router.delete("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL"), async (req, res) => {
  const company = await prisma.company.findUnique({ where: { id: req.params.id } });
  if (!company) return res.status(404).json({ error: "Company not found" });
  await prisma.company.update({ where: { id: company.id }, data: { isActive: false } });
  await logAudit(req, { action: "DELETE", resource: "COMPANY", resourceId: company.id, before: { isActive: true } });
  res.json({ success: true });
});

// ═════════════════════════════════════════════════════════════
// SERVICE REQUESTS
// ═════════════════════════════════════════════════════════════

const requestSchema = z.object({
  companyId: z.string(),
  type: z.enum(["INSPECTION", "CERTIFICATION", "CONSULTATION", "COMPLAINT"]),
  titleEn: z.string().min(2),
  titleAm: z.string().optional(),
  description: z.string().optional().nullable(),
});

/**
 * @openapi
 * /companies/requests:
 *   post:
 *     tags: [Companies]
 *     summary: Submit a service request on behalf of a company
 */
router.post("/requests", authenticate, validate(requestSchema), async (req, res) => {
  const company = await prisma.company.findUnique({ where: { id: req.body.companyId } });
  if (!company || !company.isActive) return res.status(404).json({ error: "Company not found or inactive" });
  const request = await prisma.serviceRequest.create({
    data: { ...req.body, referenceNo: `SR-${Date.now()}` },
  });
  await logAudit(req, { action: "CREATE", resource: "SERVICE_REQUEST", resourceId: request.id, after: { type: request.type, company: company.nameEn } });
  res.status(201).json(request);
});

/**
 * @openapi
 * /companies/requests:
 *   get:
 *     tags: [Companies]
 *     summary: List service requests (filterable)
 */
router.get("/requests/all", authenticate, authorize(...MANAGE_ROLES, "INSPECTOR", "SENIOR_INSPECTOR", "COMPLIANCE_OFFICER"), async (req, res) => {
  const { companyId, status, type } = req.query;
  const where = {};
  if (companyId) where.companyId = companyId;
  if (status) where.status = status;
  if (type) where.type = type;
  const requests = await prisma.serviceRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      company: { select: { id: true, code: true, nameEn: true, nameAm: true, sector: true } },
      _count: { select: { documents: true } },
    },
  });
  res.json(requests);
});

const requestPatchSchema = z.object({
  status: z.enum(["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "COMPLETED", "REJECTED"]).optional(),
  assignedToId: z.string().optional().nullable(),
});

/**
 * @openapi
 * /companies/requests/{id}:
 *   patch:
 *     tags: [Companies]
 *     summary: Update service request status/assignment
 */
router.patch("/requests/:id", authenticate, authorize(...MANAGE_ROLES, "INSPECTOR", "SENIOR_INSPECTOR"), validate(requestPatchSchema), async (req, res) => {
  const request = await prisma.serviceRequest.findUnique({ where: { id: req.params.id } });
  if (!request) return res.status(404).json({ error: "Service request not found" });
  const before = { status: request.status };
  const updated = await prisma.serviceRequest.update({ where: { id: request.id }, data: req.body });
  await logAudit(req, { action: "UPDATE", resource: "SERVICE_REQUEST", resourceId: request.id, before, after: { status: updated.status } });
  res.json(updated);
});

/**
 * @openapi
 * /companies/requests/{id}:
 *   get:
 *     tags: [Companies]
 *     summary: Get service request detail with documents
 */
router.get("/requests/:id", authenticate, authorize(...MANAGE_ROLES, "INSPECTOR", "SENIOR_INSPECTOR"), async (req, res) => {
  const request = await prisma.serviceRequest.findUnique({
    where: { id: req.params.id },
    include: {
      company: true,
      documents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!request) return res.status(404).json({ error: "Service request not found" });
  res.json(request);
});

export default router;
