/**
 * @openapi
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login and receive JWT
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Returns token and user object
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({
    where: { email },
    include: { unit: { select: { id:true, slug:true, nameEn:true, nameAm:true } } },
  });
  if (!user) return res.status(401).json({ error: "Invalid email or password" });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Invalid email or password" });

  const token = signToken(user.id);
  const { password: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current authenticated user
 *     responses:
 *       200:
 *         description: Current user
 */
router.get("/me", authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      unit: { select: { id:true, slug:true, nameEn:true, nameAm:true, tier:true, domain:true } },
      ledUnit: { select: { id:true, slug:true, nameEn:true, nameAm:true } },
    },
  });
  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

/**
 * @openapi
 * /auth/demo-login:
 *   post:
 *     tags: [Auth]
 *     summary: One-click demo login by role (dev/demo only)
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role: { type: string }
 *     responses:
 *       200:
 *         description: Returns token and user for the given role
 */
router.post("/demo-login", async (req, res) => {
  const { role } = req.body;
  if (!role) return res.status(400).json({ error: "role is required" });
  const user = await prisma.user.findFirst({ where: { role } });
  if (!user) return res.status(404).json({ error: `No demo user found for role: ${role}` });
  const token = signToken(user.id);
  const { password: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

export default router;
