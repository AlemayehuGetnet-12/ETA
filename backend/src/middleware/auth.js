import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

// ── Verify JWT and attach user to req ─────────────────────────
export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id:true, email:true, nameEn:true, nameAm:true, role:true, unitId:true, avatarUrl:true },
    });
    if (!user) return res.status(401).json({ error: "User not found" });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ── RBAC: allow specified roles ───────────────────────────────
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Unauthenticated" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Role '${req.user.role}' is not permitted for this action` });
    }
    next();
  };
}

// ── Optional auth (attaches user if token present) ───────────
export async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id:true, email:true, nameEn:true, nameAm:true, role:true, unitId:true },
      });
    } catch { /* ignore */ }
  }
  next();
}
