/**
 * @openapi
 * tags:
 *   name: Tasks
 *   description: Kanban task management
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { logAudit } from "../middleware/audit.js";

const router = Router();

const taskSchema = z.object({
  titleEn: z.string().min(2),
  titleAm: z.string().min(2),
  descriptionEn: z.string().optional().nullable(),
  descriptionAm: z.string().optional().nullable(),
  status: z.enum(["PENDING", "IN_PROGRESS", "REVIEW", "APPROVED", "CANCELLED"]).default("PENDING"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  dueDate: z.string().datetime().optional().nullable(),
  unitId: z.string(), // legacy OrgUnit id
  assigneeId: z.string().optional().nullable(),
});

const taskPatchSchema = taskSchema.partial().omit({ unitId: true }).extend({
  unitId: z.string().optional(),
});

const LEGACY_UNIT_SELECT = { id: true, slug: true, nameEn: true, nameAm: true, tier: true, domain: true };
const ASSIGNEE_SELECT = { id: true, nameEn: true, nameAm: true, avatarUrl: true };

/**
 * @openapi
 * /tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: List tasks (filterable by unit, status, assignee)
 */
router.get("/", authenticate, async (req, res) => {
  const { unitId, status, assigneeId, mine } = req.query;
  const where = {};
  if (unitId) where.legacyUnitId = unitId;
  if (status) where.status = status;
  if (assigneeId) where.assigneeId = assigneeId;
  if (mine === "true") where.assigneeId = req.user.id;
  const tasks = await prisma.task.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      assignee: { select: ASSIGNEE_SELECT },
      creator: { select: ASSIGNEE_SELECT },
      legacyUnit: { select: LEGACY_UNIT_SELECT },
    },
  });
  res.json(tasks.map((t) => ({ ...t, unit: t.legacyUnit, legacyUnit: undefined })));
});

/**
 * @openapi
 * /tasks/{id}:
 *   get:
 *     tags: [Tasks]
 *     summary: Get task by ID
 */
router.get("/:id", authenticate, async (req, res) => {
  const task = await prisma.task.findUnique({
    where: { id: req.params.id },
    include: {
      assignee: { select: ASSIGNEE_SELECT },
      creator: { select: ASSIGNEE_SELECT },
      legacyUnit: { select: LEGACY_UNIT_SELECT },
    },
  });
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json({ ...task, unit: task.legacyUnit, legacyUnit: undefined });
});

/**
 * @openapi
 * /tasks:
 *   post:
 *     tags: [Tasks]
 *     summary: Create task
 */
router.post("/", authenticate, validate(taskSchema), async (req, res) => {
  const { unitId, ...rest } = req.body;
  const task = await prisma.task.create({
    data: { ...rest, legacyUnitId: unitId, creatorId: req.user.id },
    include: {
      assignee: { select: ASSIGNEE_SELECT },
      legacyUnit: { select: LEGACY_UNIT_SELECT },
    },
  });
  await logAudit(req, { action: "CREATE", resource: "TASK", resourceId: task.id, after: { title: task.titleEn } });
  res.status(201).json({ ...task, unit: task.legacyUnit, legacyUnit: undefined });
});

/**
 * @openapi
 * /tasks/{id}:
 *   patch:
 *     tags: [Tasks]
 *     summary: Update task (Zod-validated)
 */
router.patch("/:id", authenticate, validate(taskPatchSchema), async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) return res.status(404).json({ error: "Task not found" });
  const { unitId, ...rest } = req.body;
  const data = { ...rest };
  if (unitId !== undefined) data.legacyUnitId = unitId;
  const before = { status: task.status, priority: task.priority, assigneeId: task.assigneeId };
  const updated = await prisma.task.update({ where: { id: task.id }, data });
  await logAudit(req, { action: "UPDATE", resource: "TASK", resourceId: task.id, before, after: { status: updated.status, priority: updated.priority, assigneeId: updated.assigneeId } });
  res.json(updated);
});

/**
 * @openapi
 * /tasks/{id}:
 *   delete:
 *     tags: [Tasks]
 *     summary: Delete task
 */
router.delete("/:id", authenticate, authorize("ADMIN", "DIRECTOR_GENERAL", "DEPUTY_DG", "DEPARTMENT_HEAD"), async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) return res.status(404).json({ error: "Task not found" });
  await prisma.task.delete({ where: { id: task.id } });
  await logAudit(req, { action: "DELETE", resource: "TASK", resourceId: task.id, after: { title: task.titleEn } });
  res.json({ success: true });
});

export default router;
