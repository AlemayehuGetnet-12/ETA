/**
 * @openapi
 * tags:
 *   name: Notifications
 *   description: In-app notifications for the current user
 */
import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

/**
 * @openapi
 * /notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: List my notifications
 */
router.get("/", authenticate, async (req, res) => {
  const { unreadOnly, limit } = req.query;
  const where = { userId: req.user.id };
  if (unreadOnly === "true") where.isRead = false;
  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: parseInt(limit, 10) || 50,
  });
  const unreadCount = await prisma.notification.count({ where: { userId: req.user.id, isRead: false } });
  res.json({ notifications, unreadCount });
});

/**
 * @openapi
 * /notifications/read-all:
 *   post:
 *     tags: [Notifications]
 *     summary: Mark all my notifications as read
 */
router.post("/read-all", authenticate, async (_req, res) => {
  await prisma.notification.updateMany({ where: { userId: _req.user.id, isRead: false }, data: { isRead: true } });
  res.json({ ok: true });
});

/**
 * @openapi
 * /notifications/{id}/read:
 *   post:
 *     tags: [Notifications]
 *     summary: Mark one notification as read
 */
router.post("/:id/read", authenticate, async (req, res) => {
  const notification = await prisma.notification.findUnique({ where: { id: req.params.id } });
  if (!notification || notification.userId !== req.user.id) return res.status(404).json({ error: "Notification not found" });
  await prisma.notification.update({ where: { id: notification.id }, data: { isRead: true } });
  res.json({ ok: true });
});

/**
 * @openapi
 * /notifications/{id}:
 *   delete:
 *     tags: [Notifications]
 *     summary: Delete one of my notifications
 */
router.delete("/:id", authenticate, async (req, res) => {
  const notification = await prisma.notification.findUnique({ where: { id: req.params.id } });
  if (!notification || notification.userId !== req.user.id) return res.status(404).json({ error: "Notification not found" });
  await prisma.notification.delete({ where: { id: notification.id } });
  res.json({ success: true });
});

export default router;
