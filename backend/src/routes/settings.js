/**
 * @openapi
 * tags:
 *   name: Settings
 *   description: Site-wide settings (logo override, etc.)
 */
import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import prisma from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `logo-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!["image/png","image/jpeg","image/svg+xml","image/webp"].includes(file.mimetype))
      return cb(new Error("Only image files allowed"));
    cb(null, true);
  }
});

router.get("/", async (_req, res) => {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  res.json(settings || {});
});

router.post("/logo", authenticate, authorize("ADMIN"), upload.single("logo"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const logoUrl = `/uploads/${req.file.filename}`;
  const settings = await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: { logoUrl },
    create: { id: "singleton", logoUrl },
  });
  res.json(settings);
});

router.delete("/logo", authenticate, authorize("ADMIN"), async (_req, res) => {
  await prisma.siteSettings.update({ where: { id: "singleton" }, data: { logoUrl: null } });
  res.json({ success: true });
});

export default router;
