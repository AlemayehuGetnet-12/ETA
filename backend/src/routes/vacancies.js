/**
 * @openapi
 * tags:
 *   name: Vacancies
 *   description: HR recruitment — vacancies with manager approval workflow
 */
import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { z } from "zod";
import crypto from "crypto";
import prisma from "../lib/prisma.js";
import { authenticate, authorize, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const __adirname = path.dirname(fileURLToPath(import.meta.url));
const cvDir = path.join(__adirname, "../../uploads/cvs");
if (!fs.existsSync(cvDir)) fs.mkdirSync(cvDir, { recursive: true });

const HR_ROLES = ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "HR_OFFICER", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPUTY_DIRECTOR_GENERAL"];
const MGR_ROLES = ["DEPARTMENT_HEAD", "DEPUTY_DEPARTMENT_HEAD", "SUPER_ADMIN", "DIRECTOR_GENERAL"];

const STATUS_FLOW = ["DRAFT", "PENDING_APPROVAL", "CHANGES_REQUESTED", "APPROVED", "PUBLISHED", "CLOSED"];

const VACANCY_INCLUDE = {
  department: { select: { id: true, code: true, nameEn: true, nameAm: true } },
  manager: { select: { id: true, nameEn: true, nameAm: true, email: true } },
  createdBy: { select: { id: true, nameEn: true, nameAm: true } },
  _count: { select: { applicants: true } },
  approvals: {
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { approver: { select: { id: true, nameEn: true, nameAm: true } } },
  },
};

const vacancySchema = z.object({
  titleEn: z.string().min(3),
  titleAm: z.string().optional().nullable(),
  descriptionEn: z.string().optional().nullable(),
  responsibilitiesEn: z.string().optional().nullable(),
  requirementsEn: z.string().optional().nullable(),
  departmentId: z.string().optional().nullable(),
  managerId: z.string().optional().nullable(),
  locationType: z.enum(["ON_SITE", "REMOTE", "HYBRID"]).default("ON_SITE"),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]).default("FULL_TIME"),
  openPositions: z.number().int().min(1).default(1),
  salaryMin: z.number().optional().nullable(),
  salaryMax: z.number().optional().nullable(),
  showSalary: z.boolean().default(false),
  deadline: z.string().datetime().optional().nullable(),
});

const nextRefCode = async () => {
  const year = new Date().getFullYear();
  const count = await prisma.jobVacancy.count();
  return `ETA/VAC/${year}/${String(count + 1).padStart(3, "0")}`;
};

// ── List vacancies (role-aware) ───────────────────────────────
router.get("/", authenticate, async (req, res) => {
  const { status, departmentId, mine } = req.query;
  const where = {};
  if (status) where.status = status;
  if (departmentId) where.departmentId = departmentId;

  // Department managers only see their department unless HR/admin
  const isHR = req.user.roles.some((r) => HR_ROLES.includes(r));
  if (!isHR && req.user.roles.some((r) => MGR_ROLES.includes(r))) {
    where.OR = [{ managerId: req.user.id }];
  }
  if (mine === "true") where.createdById = req.user.id;

  const vacancies = await prisma.jobVacancy.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: VACANCY_INCLUDE,
  });
  res.json(vacancies);
});

// ── Public published vacancies ─────────────────────────────────
router.get("/public", optionalAuth, async (req, res) => {
  const vacancies = await prisma.jobVacancy.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: {
      department: { select: { code: true, nameEn: true, nameAm: true } },
      _count: { select: { applicants: true } },
    },
  });
  res.json(vacancies);
});

// ── Public vacancy by link (application page) ──────────────────
router.get("/link/:link", async (req, res) => {
  const vacancy = await prisma.jobVacancy.findFirst({
    where: { OR: [{ applicationLink: req.params.link }, { referenceCode: req.params.link }], status: "PUBLISHED" },
    include: {
      department: { select: { code: true, nameEn: true, nameAm: true } },
      _count: { select: { applicants: true } },
    },
  });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found or not open" });
  res.json(vacancy);
});

// ── One vacancy (staff) ───────────────────────────────────────
router.get("/:id", authenticate, async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({
    where: { id: req.params.id },
    include: {
      ...VACANCY_INCLUDE,
      applicants: {
        orderBy: { appliedAt: "desc" },
        include: { interview: true, onboarding: true },
      },
    },
  });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  const isHR = req.user.roles.some((r) => HR_ROLES.includes(r));
  const isManager = vacancy.managerId === req.user.id;
  const isApplicantView = false; // internal staff view
  if (!isHR && !isManager && !isApplicantView) {
    // Employees can view published vacancies (basic info only)
    if (vacancy.status !== "PUBLISHED") return res.status(403).json({ error: "Not authorized for this vacancy" });
  }
  res.json(vacancy);
});

// ── Create vacancy (HR) ──────────────────────────────────────
router.post("/", authenticate, authorize(...HR_ROLES), validate(vacancySchema), async (req, res) => {
  const { deadline, ...fields } = req.body;
  const referenceCode = await nextRefCode();
  const vacancy = await prisma.jobVacancy.create({
    data: {
      ...fields,
      referenceCode,
      deadline: deadline ? new Date(deadline) : null,
      status: "DRAFT",
      createdById: req.user.id,
    },
    include: VACANCY_INCLUDE,
  });
  await logAudit(req, { action: "CREATE", resource: "VACANCY", resourceId: vacancy.id, after: { referenceCode } });
  res.status(201).json(vacancy);
});

// ── Update vacancy (HR; re-approval rules) ───────────────────
router.patch("/:id", authenticate, authorize(...HR_ROLES), validate(vacancySchema.partial()), async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });

  const { deadline, ...fields } = req.body;
  const data = { ...fields };
  if (deadline !== undefined) data.deadline = deadline ? new Date(deadline) : null;

  // Major-detail changes on PUBLISHED vacancies force re-approval
  const majorChange =
    (fields.openPositions !== undefined && fields.openPositions !== vacancy.openPositions) ||
    (fields.salaryMin !== undefined && fields.salaryMin !== vacancy.salaryMin) ||
    (fields.salaryMax !== undefined && fields.salaryMax !== vacancy.salaryMax) ||
    (fields.departmentId !== undefined && fields.departmentId !== vacancy.departmentId);

  if (majorChange && ["APPROVED", "PUBLISHED"].includes(vacancy.status)) {
    data.status = "PENDING_APPROVAL";
  }

  const updated = await prisma.jobVacancy.update({ where: { id: vacancy.id }, data, include: VACANCY_INCLUDE });
  await logAudit(req, { action: "UPDATE", resource: "VACANCY", resourceId: vacancy.id, before: { status: vacancy.status }, after: { status: updated.status } });
  res.json(updated);
});

// ── Submit for manager approval ───────────────────────────────
router.post("/:id/submit", authenticate, authorize(...HR_ROLES), async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  if (!["DRAFT", "CHANGES_REQUESTED"].includes(vacancy.status)) {
    return res.status(400).json({ error: `Cannot submit from status ${vacancy.status}` });
  }
  if (!vacancy.managerId) return res.status(400).json({ error: "Assign a Department Manager first" });

  const updated = await prisma.jobVacancy.update({
    where: { id: vacancy.id },
    data: { status: "PENDING_APPROVAL" },
    include: VACANCY_INCLUDE,
  });

  // Notify the manager
  await prisma.notification.create({
    data: {
      userId: vacancy.managerId,
      type: "APPROVAL",
      titleEn: `Vacancy awaiting approval: ${vacancy.titleEn}`,
      titleAm: `ባዶ ሥራ ጸድቅ ይጠብቃል፡ ${vacancy.titleAm || vacancy.titleEn}`,
      bodyEn: `Vacancy ${vacancy.referenceCode} needs your approval before publishing.`,
      linkUrl: `/vacancies/${vacancy.id}`,
    },
  });
  await logAudit(req, { action: "UPDATE", resource: "VACANCY", resourceId: vacancy.id, after: { status: "PENDING_APPROVAL" } });
  res.json(updated);
});

// ── Manager decision (approve / reject / request changes) ─────
const decisionSchema = z.object({
  action: z.enum(["APPROVED", "REJECTED", "CHANGES_REQUESTED"]),
  comment: z.string().optional().nullable(),
});

router.post("/:id/decision", authenticate, authorize(...MGR_ROLES), validate(decisionSchema), async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  if (vacancy.status !== "PENDING_APPROVAL") {
    return res.status(400).json({ error: `Vacancy is not awaiting approval (status: ${vacancy.status})` });
  }
  // Only the assigned manager (or SUPER_ADMIN) decides
  if (vacancy.managerId !== req.user.id && !req.user.roles.includes("SUPER_ADMIN")) {
    return res.status(403).json({ error: "Only the assigned Department Manager can decide" });
  }

  const { action, comment } = req.body;
  await prisma.vacancyApproval.create({
    data: { vacancyId: vacancy.id, approverId: req.user.id, action, comment: comment || null },
  });

  const newStatus = action === "APPROVED" ? "APPROVED" : action === "REJECTED" ? "CLOSED" : "CHANGES_REQUESTED";
  const updated = await prisma.jobVacancy.update({
    where: { id: vacancy.id },
    data: { status: newStatus },
    include: VACANCY_INCLUDE,
  });

  // Notify HR creator
  if (vacancy.createdById) {
    await prisma.notification.create({
      data: {
        userId: vacancy.createdById,
        type: "APPROVAL",
        titleEn: `Vacancy ${action.toLowerCase().replace("_", " ")}: ${vacancy.titleEn}`,
        bodyEn: comment || undefined,
        linkUrl: `/vacancies/${vacancy.id}`,
      },
    });
  }
  await logAudit(req, { action, resource: "VACANCY", resourceId: vacancy.id, after: { status: newStatus, comment } });
  res.json(updated);
});

// ── Publish (HR, after approval) ──────────────────────────────
router.post("/:id/publish", authenticate, authorize(...HR_ROLES), async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  if (vacancy.status !== "APPROVED") {
    return res.status(400).json({ error: `Only APPROVED vacancies can be published (status: ${vacancy.status})` });
  }

  const link = crypto.randomBytes(8).toString("hex");
  const updated = await prisma.jobVacancy.update({
    where: { id: vacancy.id },
    data: { status: "PUBLISHED", publishedAt: new Date(), applicationLink: link },
    include: VACANCY_INCLUDE,
  });
  await logAudit(req, { action: "PUBLISH", resource: "VACANCY", resourceId: vacancy.id, after: { link } });
  res.json(updated);
});

// ── Close vacancy ─────────────────────────────────────────────
router.post("/:id/close", authenticate, authorize(...HR_ROLES), async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  if (vacancy.status === "CLOSED") return res.status(400).json({ error: "Already closed" });

  const updated = await prisma.jobVacancy.update({
    where: { id: vacancy.id },
    data: { status: "CLOSED", closedAt: new Date() },
    include: VACANCY_INCLUDE,
  });
  await logAudit(req, { action: "CLOSE", resource: "VACANCY", resourceId: vacancy.id });
  res.json(updated);
});

// ── Delete (draft only, or SUPER_ADMIN) ───────────────────────
router.delete("/:id", authenticate, async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.id } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  const isSuper = req.user.roles.includes("SUPER_ADMIN");
  const isHRCreator = req.user.id === vacancy.createdById && ["DRAFT", "CHANGES_REQUESTED"].includes(vacancy.status);
  if (!isSuper && !isHRCreator) {
    return res.status(403).json({ error: "Only draft vacancies can be deleted by their creator" });
  }
  if (vacancy._count === undefined) {
    const c = await prisma.applicant.count({ where: { vacancyId: vacancy.id } });
    if (c > 0 && !isSuper) return res.status(400).json({ error: `Vacancy has ${c} applicant(s) — close it instead` });
  }
  await prisma.jobVacancy.delete({ where: { id: vacancy.id } });
  await logAudit(req, { action: "DELETE", resource: "VACANCY", resourceId: vacancy.id });
  res.json({ success: true });
});

export default router;
