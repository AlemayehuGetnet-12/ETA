// ─────────────────────────────────────────────────────────────
// Audit logging helper — Phase 3
// Call from any route to record who changed what.
// Failures never break the request; they are logged only.
// ─────────────────────────────────────────────────────────────
import prisma from "../lib/prisma.js";

/**
 * logAudit(req, {
 *   action,        // CREATE | UPDATE | DELETE | LOGIN | LOGOUT | APPROVE | REJECT | ...
 *   resource,      // "USER", "DEPARTMENT", ...
 *   resourceId,
 *   before,        // object | null  (snapshotted pre-change)
 *   after,         // object | null
 *   meta,          // extra context
 * })
 */
export async function logAudit(req, { action, resource, resourceId = null, before = null, after = null, meta = null }) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: req?.user?.id ?? null,
        action,
        resource,
        resourceId,
        before: before ? JSON.stringify(before) : null,
        after: after ? JSON.stringify(after) : null,
        ipAddress: req?.ip ?? null,
        userAgent: req?.headers?.["user-agent"] ?? null,
        meta: meta ? JSON.stringify(meta) : null,
      },
    });
  } catch (err) {
    console.error("Audit log write failed:", err.message);
  }
}
