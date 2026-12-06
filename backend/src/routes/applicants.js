/**
 * @openapi
 * tags:
 *   name: Applicants
 *   description: CV management, interviews, evaluation, onboarding
 */
import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { z } from "zod";
import bcrypt from "bcryptjs";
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

const CV_UPLOAD = multer({
  storage: multer.diskStorage({
    destination: (_r, _f, cb) => cb(null, cvDir),
    filename: (_r, file, cb) => cb(null, `cv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname)}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_r, file, cb) => {
    const ok = [".pdf", ".doc", ".docx"].includes(path.extname(file.originalname).toLowerCase());
    if (!ok) return cb(new Error("Only PDF, DOC, DOCX files allowed (max 5MB)"));
    cb(null, true);
  },
});

const DEFAULT_ONBOARDING_TASKS = [
  { id: "national-id", label: "Upload National ID / Passport", done: false },
  { id: "contract", label: "Sign Employment Contract", done: false },
  { id: "bank", label: "Bank Account Details", done: false },
  { id: "it", label: "IT Equipment Setup", done: false },
  { id: "email", label: "Create Email & System Accounts", done: false },
];

// ── Public apply (direct submission via published link) ────────
const applySchema = z.object({
  fullName: z.string().min(3),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  coverLetter: z.string().optional().nullable(),
  skills: z.string().optional().nullable(),
});

router.post("/apply/:link", CV_UPLOAD.single("cv"), validate(applySchema), async (req, res) => {
  const vacancy = await prisma.jobVacancy.findFirst({
    where: { OR: [{ applicationLink: req.params.link }, { referenceCode: req.params.link }] },
  });
  if (!vacancy || vacancy.status !== "PUBLISHED") {
    return res.status(404).json({ error: "This vacancy is not open for applications" });
  }
  if (vacancy.deadline && new Date(vacancy.deadline) < new Date()) {
    return res.status(400).json({ error: "Application deadline has passed" });
  }
  const dup = await prisma.applicant.findFirst({ where: { vacancyId: vacancy.id, email: req.body.email } });
  if (dup) return res.status(409).json({ error: "You have already applied for this vacancy" });

  const cvUrl = req.file ? `/uploads/cvs/${req.file.filename}` : null;
  const applicant = await prisma.applicant.create({
    data: {
      vacancyId: vacancy.id,
      ...req.body,
      cvUrl,
      cvFilename: req.file?.originalname || null,
      source: "DIRECT",
    },
  });

  // Notify HR creator
  if (vacancy.createdById) {
    await prisma.notification.create({
      data: {
        userId: vacancy.createdById,
        type: "TASK",
        titleEn: `New applicant: ${req.body.fullName}`,
        titleAm: `አዲስ አመልካች፡ ${req.body.fullName}`,
        bodyEn: `Applied for ${vacancy.titleEn} (${vacancy.referenceCode})`,
        linkUrl: `/vacancies/${vacancy.id}`,
      },
    });
  }
  res.status(201).json({ ok: true, applicantId: applicant.id, message: "Application submitted successfully" });
});

// ── List applicants for a vacancy (HR + assigned manager) ────
router.get("/vacancy/:vacancyId", authenticate, async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.vacancyId } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });
  const isHR = req.user.roles.some((r) => HR_ROLES.includes(r));
  const isManager = vacancy.managerId === req.user.id;
  if (!isHR && !isManager) return res.status(403).json({ error: "Not authorized" });

  const { status, search } = req.query;
  const where = { vacancyId: vacancy.id };
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { email: { contains: search } },
      { skills: { contains: search } },
    ];
  }

  const applicants = await prisma.applicant.findMany({
    where,
    orderBy: { appliedAt: "desc" },
    include: { interview: { include: { interviewer: { select: { nameEn: true, nameAm: true } } } }, onboarding: true },
  });
  res.json(applicants);
});

// ── HR manual add (with CV upload) ────────────────────────────
const manualSchema = z.object({
  fullName: z.string().min(3),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  skills: z.string().optional().nullable(),
});

router.post("/vacancy/:vacancyId", authenticate, authorize(...HR_ROLES), CV_UPLOAD.single("cv"), validate(manualSchema), async (req, res) => {
  const vacancy = await prisma.jobVacancy.findUnique({ where: { id: req.params.vacancyId } });
  if (!vacancy) return res.status(404).json({ error: "Vacancy not found" });

  const { notes, ...fields } = req.body;
  const applicant = await prisma.applicant.create({
    data: {
      vacancyId: vacancy.id,
      ...fields,
      hrNotes: notes || null,
      cvUrl: req.file ? `/uploads/cvs/${req.file.filename}` : null,
      cvFilename: req.file?.originalname || null,
      source: "MANUAL",
    },
  });
  await logAudit(req, { action: "CREATE", resource: "APPLICANT", resourceId: applicant.id, after: { name: applicant.fullName } });
  res.status(201).json(applicant);
});

// ── Update applicant status (HR + manager) ───────────────────
const statusSchema = z.object({
  status: z.enum(["PENDING_REVIEW", "SHORTLISTED", "INTERVIEW_SCHEDULED", "APPROVED", "REJECTED"]),
  hrNotes: z.string().optional().nullable(),
});

router.patch("/:id/status", authenticate, validate(statusSchema), async (req, res) => {
  const applicant = await prisma.applicant.findUnique({ where: { id: req.params.id }, include: { vacancy: true } });
  if (!applicant) return res.status(404).json({ error: "Applicant not found" });
  const isHR = req.user.roles.some((r) => HR_ROLES.includes(r));
  const isManager = applicant.vacancy.managerId === req.user.id;
  if (!isHR && !isManager) return res.status(403).json({ error: "Not authorized" });

  const updated = await prisma.applicant.update({
    where: { id: applicant.id },
    data: { status: req.body.status, hrNotes: req.body.hrNotes ?? applicant.hrNotes },
    include: { interview: true, onboarding: true },
  });
  await logAudit(req, { action: "UPDATE", resource: "APPLICANT", resourceId: applicant.id, before: { status: applicant.status }, after: { status: updated.status } });
  res.json(updated);
});

// ── Schedule interview (HR) ───────────────────────────────────
const interviewSchema = z.object({
  scheduledAt: z.string().datetime(),
  interviewType: z.enum(["IN_PERSON", "ONLINE"]).default("IN_PERSON"),
  locationOrLink: z.string().optional().nullable(),
  interviewerId: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

router.post("/:id/interview", authenticate, authorize(...HR_ROLES), validate(interviewSchema), async (req, res) => {
  const applicant = await prisma.applicant.findUnique({ where: { id: req.params.id } });
  if (!applicant) return res.status(404).json({ error: "Applicant not found" });
  if (!["SHORTLISTED", "INTERVIEW_SCHEDULED"].includes(applicant.status)) {
    return res.status(400).json({ error: "Only shortlisted candidates can be scheduled (current: " + applicant.status + ")" });
  }

  const existing = await prisma.interview.findUnique({ where: { applicantId: applicant.id } });
  const data = {
    scheduledAt: new Date(req.body.scheduledAt),
    interviewType: req.body.interviewType,
    locationOrLink: req.body.locationOrLink || null,
    interviewerId: req.body.interviewerId || null,
    notes: req.body.notes || null,
    status: "SCHEDULED",
  };

  const interview = existing
    ? await prisma.interview.update({ where: { applicantId: applicant.id }, data })
    : await prisma.interview.create({ data: { applicantId: applicant.id, ...data } });

  await prisma.applicant.update({ where: { id: applicant.id }, data: { status: "INTERVIEW_SCHEDULED" } });

  // Notify the interviewer and the HR creator
  const notifBase = {
    type: "TASK",
    titleEn: `Interview: ${applicant.fullName}`,
    bodyEn: `${new Date(data.scheduledAt).toLocaleString()} — ${data.interviewType === "ONLINE" ? data.locationOrLink : "In person"}`,
    linkUrl: `/vacancies/${applicant.vacancyId}`,
  };
  if (data.interviewerId) {
    await prisma.notification.create({ data: { ...notifBase, userId: data.interviewerId } });
  }
  await logAudit(req, { action: "CREATE", resource: "INTERVIEW", resourceId: interview.id, after: { applicant: applicant.fullName } });
  res.status(201).json(interview);
});

// ── Convert to Employee + start onboarding ────────────────────
router.post("/:id/convert", authenticate, authorize(...HR_ROLES), async (req, res) => {
  const applicant = await prisma.applicant.findUnique({
    where: { id: req.params.id },
    include: { vacancy: true, onboarding: true },
  });
  if (!applicant) return res.status(404).json({ error: "Applicant not found" });
  if (applicant.status !== "APPROVED") {
    return res.status(400).json({ error: "Only APPROVED candidates can be converted (current: " + applicant.status + ")" });
  }
  if (applicant.onboarding?.employeeId) {
    return res.status(409).json({ error: "Already converted to an employee record" });
  }

  const email = applicant.email;
  const dupUser = await prisma.user.findUnique({ where: { email } });
  let account = dupUser;
  if (!dupUser) {
    const employeeRole = await prisma.role.findUnique({ where: { code: "EMPLOYEE" } });
    account = await prisma.user.create({
      data: {
        email,
        password: await bcrypt.hash("Welcome@1234", 10),
        nameEn: applicant.fullName,
        nameAm: applicant.fullName,
        status: "ACTIVE",
        roleAssignments: { create: { roleId: employeeRole.id, isActive: true } },
      },
    });
  }

  const deptId = applicant.vacancy.departmentId;
  const empId = `ETA-${new Date().getFullYear()}-${String((await prisma.employee.count()) + 1).padStart(4, "0")}`;
  const employee = await prisma.employee.create({
    data: {
      employeeId: empId,
      userId: account.id,
      titleEn: applicant.vacancy.titleEn,
      phoneNumber: applicant.phone,
      departmentId: deptId,
      hireDate: new Date(),
      employmentType: "PERMANENT",
      status: "ACTIVE",
    },
  });

  // Onboarding record (or update existing) with the default checklist
  const tasks = DEFAULT_ONBOARDING_TASKS;
  const onboarding = applicant.onboarding
    ? await prisma.onboardingRecord.update({
        where: { applicantId: applicant.id },
        data: { employeeId: employee.id, tasks: JSON.stringify(tasks) },
      })
    : await prisma.onboardingRecord.create({
        data: { applicantId: applicant.id, employeeId: employee.id, tasks: JSON.stringify(tasks) },
      });

  await logAudit(req, { action: "CREATE", resource: "EMPLOYEE", resourceId: employee.id, after: { employeeId: empId, from: "APPLICANT " + applicant.fullName } });
  res.status(201).json({ employee, onboarding: { ...onboarding, tasks } });
});

// ── Toggle onboarding task completion ────────────────────────
router.post("/:id/onboarding/:taskId", authenticate, authorize(...HR_ROLES), async (req, res) => {
  const applicant = await prisma.applicant.findUnique({
    where: { id: req.params.id },
    include: { onboarding: true },
  });
  if (!applicant || !applicant.onboarding) return res.status(404).json({ error: "Onboarding record not found" });

  const tasks = JSON.parse(applicant.onboarding.tasks || "[]");
  const task = tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: "Task not found" });
  task.done = !task.done;

  const allDone = tasks.every((t) => t.done);
  const updated = await prisma.onboardingRecord.update({
    where: { applicantId: applicant.id },
    data: { tasks: JSON.stringify(tasks), completedAt: allDone ? new Date() : null },
  });
  res.json({ ...updated, tasks });
});

// ── Get onboarding record ─────────────────────────────────────
router.get("/:id/onboarding", authenticate, authorize(...HR_ROLES), async (req, res) => {
  const applicant = await prisma.applicant.findUnique({
    where: { id: req.params.id },
    include: { onboarding: { include: { employee: { select: { employeeId: true, titleEn: true } } } } },
  });
  if (!applicant) return res.status(404).json({ error: "Applicant not found" });
  if (!applicant.onboarding) return res.json(null);
  res.json({ ...applicant.onboarding, tasks: JSON.parse(applicant.onboarding.tasks || "[]") });
});

export default router;
