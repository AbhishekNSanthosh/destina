import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Review } from "@/lib/mongodb/models/Review";
import { Place } from "@/lib/mongodb/models/Place";
import { CreateReviewSchema } from "@/lib/validations/schemas";
import { requireAuth } from "@/lib/auth/verify-token";
import { checkStrictRateLimit } from "@/lib/auth/rate-limit";
import { ok, err, handleApiError, sanitiseMongoId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const placeId = req.nextUrl.searchParams.get("placeId");
    if (!placeId) return err("placeId is required", 400);

    const cleanPlaceId = sanitiseMongoId(placeId);
    const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 10), 50);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Review.find({ placeId: cleanPlaceId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Review.countDocuments({ placeId: cleanPlaceId }),
    ]);

    return ok({ items, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await checkStrictRateLimit(req);
    const { mongoUser } = await requireAuth(req);
    await connectDB();

    const body = await req.json();
    const data = CreateReviewSchema.parse(body);
    const placeId = sanitiseMongoId(data.placeId);

    // One review per user per place is enforced by DB unique index
    const review = await Review.create({
      userId: mongoUser.firebaseUID,
      userName: mongoUser.name,
      userPhoto: mongoUser.photoURL,
      placeId,
      rating: data.rating,
      title: data.title,
      body: data.body,
    });

    // Update place rating
    const stats = await Review.aggregate([
      { $match: { placeId: review.placeId } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    if (stats[0]) {
      await Place.findByIdAndUpdate(placeId, {
        $set: { rating: Math.round(stats[0].avg * 10) / 10, reviewCount: stats[0].count },
      });
    }

    return ok(review, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
