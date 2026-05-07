import type { AuditAction } from "@/types";

interface AuditEntry {
  action: AuditAction;
  userId?: string | undefined;
  targetId?: string | undefined;
  targetModel?: string | undefined;
  metadata?: Record<string, unknown> | undefined;
  ip?: string | undefined;
  userAgent?: string | undefined;
}

/**
 * Fire-and-forget audit log write.
 * Dynamically imports the model to avoid importing mongoose in edge runtime.
 */
export async function createAuditLog(entry: AuditEntry): Promise<void> {
  try {
    const { connectDB } = await import("@/lib/mongodb/client");
    const { AuditLog } = await import("@/lib/mongodb/models/AuditLog");
    await connectDB();
    await AuditLog.create(entry);
  } catch {
    // Never let audit failures break the main flow — log to stderr only
    if (process.env.NODE_ENV !== "production") {
      console.warn("[Audit] Failed to write audit log:", entry.action);
    }
  }
}

/** Query recent audit entries for a user (used in admin panel) */
export async function getUserAuditLogs(userId: string, limit = 20) {
  const { connectDB } = await import("@/lib/mongodb/client");
  const { AuditLog } = await import("@/lib/mongodb/models/AuditLog");
  await connectDB();
  return AuditLog.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
}
