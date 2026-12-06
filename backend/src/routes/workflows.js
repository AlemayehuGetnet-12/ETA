/**
 * @openapi
 * tags:
 *   name: Workflows
 *   description: Configurable multi-step approval workflows
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const ADMIN_ROLES = ["SUPER_ADMIN", "SYSTEM_ADMINISTRATOR", "DIRECTOR_GENERAL", "DEPUTY_DG"];

const stepSchema = z.object({
  stepNumber: z.number().int().min(1),
  name: z.string().min(2),
  approverRoleCode: z.string().optional(),
  approverUserId: z.string().optional(),
});

const workflowSchema = z.object({
  code: z.string().min(2).max(32).regex(/^[A-Z][A-Z0-9_]*$/),
  nameEn: z.string().min(2),
  nameAm: z.string().min(2),
  type: z.enum(["INSPECTION", "REPORT", "DOCUMENT", "LEAVE", "HR", "PROCUREMENT", "FINANCIAL", "PROJECT", "CORRECTIVE", "COMPLIANCE"]),
  departmentId: z.string().optional().nullable(),
  steps: z.array(stepSchema).min(1, "At least one step is required"),
  isActive: z.boolean().default(true),
});

// ── List workflow definitions ────────────────────────────────
/**
 * @openapi
 * /workflows:
 *   get:
 *     tags: [Workflows]
 *     summary: List workflow definitions
 */
router.get("/", authenticate, async (req, res) => {
  const { type, isActive } = req.query;
  const where = {};
  if (type) where.type = type;
  if (isActive) where.isActive = isActive === "true";
  const workflows = await prisma.approvalWorkflow.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      department: { select: { id: true, code: true, nameEn: true, nameAm: true } },
      _count: { select: { instances: true } },
    },
  });
  res.json(workflows.map((w) => ({ ...w, steps: JSON.parse(w.stepsConfig || "[]"), stepsConfig: undefined })));
});

/**
 * @openapi
 * /workflows/{id}:
 *   get:
 *     tags: [Workflows]
 *     summary: Get a workflow definition with its instances
 */
router.get("/:id", authenticate, async (req, res) => {
  const workflow = await prisma.approvalWorkflow.findUnique({
    where: { id: req.params.id },
    include: {
      department: { select: { id: true, code: true, nameEn: true, nameAm: true } },
      instances: {
        orderBy: { createdAt: "desc" },
        take: 25,
        include: { approvals: { include: { approver: { select: { nameEn: true, nameAm: true } } } } },
      },
    },
  });
  if (!workflow) return res.status(404).json({ error: "Workflow not found" });
  res.json({ ...workflow, steps: JSON.parse(workflow.stepsConfig || "[]"), stepsConfig: undefined });
});

// ── Create workflow ─────────────────────────────────────────
/**
 * @openapi
 * /workflows:
 *   post:
 *     tags: [Workflows]
 *     summary: Define a multi-step approval workflow
 */
router.post("/", authenticate, authorize(...ADMIN_ROLES), validate(workflowSchema), async (req, res) => {
  const { steps, ...fields } = req.body;
  const exists = await prisma.approvalWorkflow.findUnique({ where: { code: fields.code } });
  if (exists) return res.status(409).json({ error: `Workflow code ${fields.code} already exists` });
  const workflow = await prisma.approvalWorkflow.create({
    data: { ...fields, stepsConfig: JSON.stringify(steps), createdById: req.user.id },
  });
  await logAudit(req, { action: "CREATE", resource: "WORKFLOW", resourceId: workflow.id, after: { code: workflow.code, steps: steps.length } });
  res.status(201).json({ ...workflow, steps, stepsConfig: undefined });
});

// ── Update workflow ──────────────────────────────────────────
const patchSchema = workflowSchema.partial().omit({ code: true });

/**
 * @openapi
 * /workflows/{id}:
 *   patch:
 *     tags: [Workflows]
 *     summary: Update workflow definition
 */
router.patch("/:id", authenticate, authorize(...ADMIN_ROLES), validate(patchSchema), async (req, res) => {
  const workflow = await prisma.approvalWorkflow.findUnique({ where: { id: req.params.id } });
  if (!workflow) return res.status(404).json({ error: "Workflow not found" });
  const { steps, ...fields } = req.body;
  const data = { ...fields };
  if (steps) data.stepsConfig = JSON.stringify(steps);
  const updated = await prisma.approvalWorkflow.update({ where: { id: workflow.id }, data });
  await logAudit(req, { action: "UPDATE", resource: "WORKFLOW", resourceId: workflow.id, after: { isActive: updated.isActive } });
  res.json({ ...updated, steps: JSON.parse(updated.stepsConfig || "[]"), stepsConfig: undefined });
});

/**
 * @openapi
 * /workflows/{id}:
 *   delete:
 *     tags: [Workflows]
 *     summary: Delete a workflow definition (inactive, no instances)
 */
router.delete("/:id", authenticate, authorize("SUPER_ADMIN", "SYSTEM_ADMINISTRATOR"), async (req, res) => {
  const workflow = await prisma.approvalWorkflow.findUnique({ where: { id: req.params.id } });
  if (!workflow) return res.status(404).json({ error: "Workflow not found" });
  const instances = await prisma.workflowInstance.count({ where: { workflowId: workflow.id } });
  if (instances) return res.status(409).json({ error: `Workflow has ${instances} instance(s)` });
  await prisma.approvalWorkflow.delete({ where: { id: workflow.id } });
  await logAudit(req, { action: "DELETE", resource: "WORKFLOW", resourceId: workflow.id });
  res.json({ success: true });
});

// ═════════════════════════════════════════════════════════════
// INSTANCES — start / advance / reject
// ═════════════════════════════════════════════════════════════

const startSchema = z.object({
  workflowId: z.string(),
  subjectType: z.enum(["TASK", "REPORT", "DOCUMENT", "LEAVE", "INSPECTION", "PROCUREMENT", "OTHER"]),
  subjectId: z.string().optional().nullable(),
  titleEn: z.string().min(2),
  titleAm: z.string().optional(),
  data: z.record(z.unknown()).optional(),
});

/**
 * @openapi
 * /workflows/instances:
 *   post:
 *     tags: [Workflows]
 *     summary: Start a workflow instance
 */
router.post("/instances", authenticate, validate(startSchema), async (req, res) => {
  const workflow = await prisma.approvalWorkflow.findUnique({ where: { id: req.body.workflowId } });
  if (!workflow || !workflow.isActive) return res.status(404).json({ error: "Workflow not found or inactive" });
  const instance = await prisma.workflowInstance.create({
    data: {
      workflowId: workflow.id,
      initiatedById: req.user.id,
      subjectType: req.body.subjectType,
      subjectId: req.body.subjectId || null,
      titleEn: req.body.titleEn,
      titleAm: req.body.titleAm,
      data: req.body.data ? JSON.stringify(req.body.data) : null,
      status: "IN_PROGRESS",
      currentStep: 1,
    },
  });
  // Notify step-1 approver (role-based) — in-app notification
  await prisma.notification.create({
    data: {
      userId: req.user.id, // placeholder: real approver resolution in Phase 11
      type: "APPROVAL",
      titleEn: `Approval needed: ${instance.titleEn}`,
      titleAm: `ጸድቅ ያስፈልጋል፡ ${req.body.titleAm || instance.titleEn}`,
      bodyEn: `Workflow "${workflow.nameEn}" step 1 of ${JSON.parse(workflow.stepsConfig).length}`,
      linkUrl: `/dashboard/approvals/${instance.id}`,
    },
  });
  await logAudit(req, { action: "CREATE", resource: "WORKFLOW_INSTANCE", resourceId: instance.id, after: { title: instance.titleEn } });
  res.status(201).json(instance);
});

/**
 * @openapi
 * /workflows/instances/mine:
 *   get:
 *     tags: [Workflows]
 *     summary: List workflow instances awaiting my action
 */
router.get("/instances/mine", authenticate, async (req, res) => {
  const instances = await prisma.workflowInstance.findMany({
    where: { status: "IN_PROGRESS", OR: [{ approvals: { some: { approverId: req.user.id } } }] },
    orderBy: { createdAt: "desc" },
    include: { workflow: { select: { code: true, nameEn: true, nameAm: true, type: true } } },
  });
  res.json(instances);
});

const actSchema = z.object({
  action: z.enum(["APPROVED", "REJECTED", "RETURNED", "DELEGATED"]),
  comment: z.string().optional().nullable(),
});

/**
 * @openapi
 * /workflows/instances/{id}/act:
 *   post:
 *     tags: [Workflows]
 *     summary: Approve / reject / return the current step
 */
router.post("/instances/:id/act", authenticate, validate(actSchema), async (req, res) => {
  const instance = await prisma.workflowInstance.findUnique({
    where: { id: req.params.id },
    include: { workflow: true },
  });
  if (!instance) return res.status(404).json({ error: "Instance not found" });
  if (instance.status !== "IN_PROGRESS") return res.status(400).json({ error: `Instance is ${instance.status}` });

  const steps = JSON.parse(instance.workflow.stepsConfig || "[]");
  const totalSteps = steps.length || 1;
  const step = steps.find((s) => s.stepNumber === instance.currentStep) || steps[0];

  // Authorization: step approver, or matching role, or admin
  const allowed =
    step?.approverUserId === req.user.id ||
    (step?.approverRoleCode && req.user.roles.includes(step.approverRoleCode)) ||
    req.user.roles.includes("SUPER_ADMIN");
  if (!allowed) return res.status(403).json({ error: "You are not the approver for this step" });

  await prisma.workflowApproval.create({
    data: {
      instanceId: instance.id,
      stepNumber: instance.currentStep,
      approverId: req.user.id,
      action: req.body.action,
      comment: req.body.comment || null,
      decidedAt: new Date(),
    },
  });

  let status = instance.status;
  let currentStep = instance.currentStep;
  if (req.body.action === "REJECTED") status = "REJECTED";
  else if (req.body.action === "RETURNED") status = "RETURNED";
  else if (instance.currentStep >= totalSteps) status = "APPROVED";
  else currentStep = instance.currentStep + 1;

  const updated = await prisma.workflowInstance.update({
    where: { id: instance.id },
    data: { status, currentStep },
  });

  // Notify initiator
  if (instance.initiatedById) {
    await prisma.notification.create({
      data: {
        userId: instance.initiatedById,
        type: "APPROVAL",
        titleEn: `Workflow ${status.toLowerCase()}: ${instance.titleEn}`,
        titleAm: `ሥራ ፍሰት ${status === "APPROVED" ? "ጸድቋል" : "ተቋርጧል"}፡ ${instance.titleAm || instance.titleEn}`,
        bodyEn: req.body.comment || undefined,
        linkUrl: `/dashboard/approvals/${instance.id}`,
      },
    });
  }

  await logAudit(req, { action: req.body.action, resource: "WORKFLOW_INSTANCE", resourceId: instance.id, after: { status, currentStep } });
  res.json(updated);
});

/**
 * @openapi
 * /workflows/instances/{id}:
 *   get:
 *     tags: [Workflows]
 *     summary: Get instance detail with approval trail
 */
router.get("/instances/:id", authenticate, async (req, res) => {
  const instance = await prisma.workflowInstance.findUnique({
    where: { id: req.params.id },
    include: {
      workflow: { select: { code: true, nameEn: true, nameAm: true, type: true, stepsConfig: true } },
      approvals: { orderBy: { createdAt: "asc" }, include: { approver: { select: { nameEn: true, nameAm: true } } } },
    },
  });
  if (!instance) return res.status(404).json({ error: "Instance not found" });
  res.json({ ...instance, data: instance.data ? JSON.parse(instance.data) : null, workflow: { ...instance.workflow, steps: JSON.parse(instance.workflow.stepsConfig || "[]"), stepsConfig: undefined } });
});

export default router;
