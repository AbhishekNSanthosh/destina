import mongoose, { Schema, model, models, type Document } from "mongoose";
import type { AuditAction } from "@/types";

export interface IAuditLogDoc extends Document {
  action: AuditAction;
  userId?: string;
  targetId?: string;
  targetModel?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLogDoc>(
  {
    action: { type: String, required: true, index: true },
    userId: { type: String, index: true, sparse: true },
    targetId: { type: String, index: true, sparse: true },
    targetModel: { type: String },
    metadata: { type: Schema.Types.Mixed },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

// Auto-expire logs after 90 days
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });
AuditLogSchema.index({ userId: 1, action: 1, createdAt: -1 });

export const AuditLog: mongoose.Model<IAuditLogDoc> =
  (models.AuditLog as mongoose.Model<IAuditLogDoc>) ?? model<IAuditLogDoc>("AuditLog", AuditLogSchema);
