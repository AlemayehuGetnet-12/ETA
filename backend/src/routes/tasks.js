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

const router = Router();

const taskSchema = z.object({
  titleEn: z.string().min(2),
  titleAm: z.string().min(2),
  descriptionEn: z.string().optional(),
  descriptionAm: z.string().optional(),
  status: z.enum(["PENDING","IN_PROGRESS","REVIEW","APPROVED"]).default("PENDING"),
  priority: z.enum(["LOW","MEDIUM","HIGH","CRITICAL"]).default("MEDIUM"),
  dueDate: z.string().datetime().optional().nullable(),
  unitId: z.string(),
  assigneeId: z.string().optional().nullable(),
});

/**
 * @openapi
 * /tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: List tasks (filterable by unit, status)
 */
router.get("/", authenticate, async (req, res) => {
  const { unitId, status, assigneeId } = req.query;
  const where = {};
  if (unitId) where.unitId = unitId;
  if (status) where.status = status;
  if (assigneeId) where.assigneeId = assigneeId;
  const tasks = await prisma.task.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      assignee: { select: { id:true, nameEn:true, nameAm:true, avatarUrl:true } },
      unit: { select: { id:true, slug:true, nameEn:true, nameAm:true } },
    },
  });
  res.json(tasks);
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
      assignee: { select: { id:true, nameEn:true, nameAm:true } },
      creator: { select: { id:true, nameEn:true, nameAm:true } },
      unit: { select: { id:true, slug:true, nameEn:true, nameAm:true } },
    },
  });
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json(task);
});

router.post("/", authenticate, validate(taskSchema), async (req, res) => {
  const task = await prisma.task.create({
    data: { ...req.body, creatorId: req.user.id },
    include: { assignee: { select: { id:true, nameEn:true, nameAm:true } } },
  });
  res.status(201).json(task);
});

router.patch("/:id", authenticate, async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) return res.status(404).json({ error: "Not found" });
  const updated = await prisma.task.update({ where: { id: req.params.id }, data: req.body });
  res.json(updated);
});

router.delete("/:id", authenticate, authorize("ADMIN","DIRECTOR_GENERAL","DEPUTY_DG","DEPARTMENT_HEAD"), async (req, res) => {
  await prisma.task.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
