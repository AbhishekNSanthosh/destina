import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Review } from "@/lib/mongodb/models/Review";
import { requireAuth } from "@/lib/auth/verify-token";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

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

    const review = await Review.findById(safeId);
    if (!review) return err("Review not found", 404);
    if (review.userId === userId) return err("Cannot vote on your own review", 400);

    const hasVoted = review.helpfulVoters.includes(userId);

    if (hasVoted) {
      review.helpfulVoters = review.helpfulVoters.filter((v) => v !== userId);
      review.helpful = Math.max(0, review.helpful - 1);
    } else {
      review.helpfulVoters.push(userId);
      review.helpful += 1;
    }

    await review.save();

    return ok({ helpful: review.helpful, voted: !hasVoted });
  } catch (error) {
    return handleApiError(error);
  }
}
