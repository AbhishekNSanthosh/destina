import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { VendorRequest } from "@/lib/mongodb/models/VendorRequest";
import { User } from "@/lib/mongodb/models/User";
import { requireRole } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";
import { createAuditLog } from "@/lib/security/audit";
import { z } from "zod";

const ActionSchema = z.object({
  action: z.enum(["approve", "reject", "review"]),
  note: z.string().max(1000).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { mongoUser } = await requireRole(req, "admin");
    await connectDB();

    const { id } = await params;
    const safeId = sanitiseMongoId(id);

    const body = await req.json();
    const { action, note } = ActionSchema.parse(body);

    const request = await VendorRequest.findById(safeId);
    if (!request) return err("Vendor request not found", 404);

    const statusMap = {
      approve: "approved",
      reject: "rejected",
      review: "under_review",
    } as const;

    request.status = statusMap[action];
    if (note !== undefined) request.adminNote = note;
    request.reviewedBy = mongoUser.firebaseUID;
    request.reviewedAt = new Date();
    await request.save();

    // If approved → promote user to vendor role
    if (action === "approve") {
      await User.updateOne(
        { firebaseUID: request.userId },
        { $set: { role: "vendor" } }
      );
    }

    await createAuditLog({
      action: action === "approve" ? "vendor.approve" : "vendor.reject",
      userId: mongoUser.firebaseUID,
      targetId: safeId,
      targetModel: "VendorRequest",
      metadata: { note, vendorUserId: request.userId },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return ok({ id: safeId, status: request.status });
  } catch (error) {
    return handleApiError(error);
  }
}
