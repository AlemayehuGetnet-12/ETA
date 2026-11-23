/**
 * @openapi
 * tags:
 *   name: Users
 *   description: User management
 */
import { Router } from "express";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, authorize("ADMIN","DIRECTOR_GENERAL","DEPUTY_DG"), async (req, res) => {
  const { role, unitId } = req.query;
  const where = {};
  if (role) where.role = role;
  if (unitId) where.unitId = unitId;
  const users = await prisma.user.findMany({
    where,
    select: { id:true, email:true, nameEn:true, nameAm:true, role:true, avatarUrl:true,
      unit: { select: { id:true, slug:true, nameEn:true, nameAm:true } } },
    orderBy: { nameEn: "asc" },
  });
  res.json(users);
});

router.get("/:id", authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: { id:true, email:true, nameEn:true, nameAm:true, role:true, avatarUrl:true,
      unit: { select: { id:true, slug:true, nameEn:true, nameAm:true } },
      ledUnit: { select: { id:true, slug:true, nameEn:true, nameAm:true } } },
  });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

router.post("/", authenticate, authorize("ADMIN"), async (req, res) => {
  const { email, password, nameEn, nameAm, role, unitId } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, password: hashed, nameEn, nameAm, role, unitId },
    select: { id:true, email:true, nameEn:true, nameAm:true, role:true },
  });
  res.status(201).json(user);
});

router.patch("/:id", authenticate, async (req, res) => {
  const isOwn = req.user.id === req.params.id;
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwn && !isAdmin) return res.status(403).json({ error: "Forbidden" });
  const { password, ...rest } = req.body;
  const data = { ...rest };
  if (password) data.password = await bcrypt.hash(password, 10);
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data,
    select: { id:true, email:true, nameEn:true, nameAm:true, role:true, avatarUrl:true },
  });
  res.json(user);
});

export default router;
