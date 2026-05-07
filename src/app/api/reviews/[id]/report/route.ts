import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Review } from "@/lib/mongodb/models/Review";
import { requireAuth } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";
import { createAuditLog } from "@/lib/security/audit";
import { z } from "zod";

const ReportSchema = z.object({
  reason: z.enum(["spam", "offensive", "fake", "other"]),
  details: z.string().max(500).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const { id } = await params;
    const safeId = sanitiseMongoId(id);
    const userId = mongoUser.firebaseUID;

    const body = await req.json();
    const { reason } = ReportSchema.parse(body);

    const review = await Review.findById(safeId);
    if (!review) return err("Review not found", 404);
    if (review.userId === userId) return err("Cannot report your own review", 400);
    if (review.flaggedBy.includes(userId)) return err("Already reported", 409);

    review.flaggedBy.push(userId);
    review.flagCount += 1;

    // Auto-flag for moderation after 3 reports
    if (review.flagCount >= 3) {
      review.isFlagged = true;
      review.moderationStatus = "pending";
    }

    await review.save();

    await createAuditLog({
      action: "review.flag",
      userId,
      targetId: safeId,
      targetModel: "Review",
      metadata: { reason },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return ok({ reported: true });
  } catch (error) {
    return handleApiError(error);
  }
}
