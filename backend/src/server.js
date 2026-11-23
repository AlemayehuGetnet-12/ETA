// ETA Platform — Express Server (ES Modules)
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { serve as swaggerServe, setup as swaggerSetup } from "swagger-ui-express";
import { swaggerSpec } from "./swagger.js";

import authRouter from "./routes/auth.js";
import orgUnitsRouter from "./routes/orgUnits.js";
import usersRouter from "./routes/users.js";
import reportsRouter from "./routes/reports.js";
import tasksRouter from "./routes/tasks.js";
import settingsRouter from "./routes/settings.js";

const app = express();
const PORT = process.env.PORT || 4000;

// ── Security & performance middleware ─────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// ── CORS ──────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  credentials: true,
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"],
}));

// ── Rate limiting ─────────────────────────────────────────────
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { error: "Too many requests" } }));
app.use("/api", rateLimit({ windowMs: 60 * 1000, max: 300 }));

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Static uploads ────────────────────────────────────────────
app.use("/uploads", express.static("uploads"));

// ── Swagger docs ──────────────────────────────────────────────
app.use("/api/docs", swaggerServe, swaggerSetup(swaggerSpec, { customSiteTitle: "ETA API Docs" }));

// ── Health check ──────────────────────────────────────────────
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "eta-backend", ts: new Date().toISOString() }));

// ── API Routes ────────────────────────────────────────────────
app.use("/api/auth",     authRouter);
app.use("/api/org-units", orgUnitsRouter);
app.use("/api/users",    usersRouter);
app.use("/api/reports",  reportsRouter);
app.use("/api/tasks",    tasksRouter);
app.use("/api/settings", settingsRouter);

// ── 404 handler ───────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));

// ── Global error handler ──────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`\n🚀 ETA Backend running on http://localhost:${PORT}`);
  console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
  console.log(`🌍 ENV: ${process.env.NODE_ENV}\n`);
});

export default app;
