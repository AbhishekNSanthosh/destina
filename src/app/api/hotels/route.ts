import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Hotel } from "@/lib/mongodb/models/Hotel";
import { HotelSearchSchema } from "@/lib/validations/schemas";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, handleApiError } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const params = HotelSearchSchema.parse(sp);

    const filter: Record<string, unknown> = { isActive: true };
    if (params.placeId) filter.placeId = params.placeId;
    if (params.minStars) filter.starRating = { $gte: params.minStars };
    if (params.maxPrice) filter.pricePerNight = { $lte: params.maxPrice };
    if (params.query) filter.$or = [
      { name: { $regex: params.query, $options: "i" } },
      { address: { $regex: params.query, $options: "i" } },
    ];

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      Hotel.find(filter).sort({ rating: -1 }).skip(skip).limit(params.limit).lean(),
      Hotel.countDocuments(filter),
    ]);

    return ok({
      items,
      total,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(total / params.limit),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
