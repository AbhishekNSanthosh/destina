import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Restaurant } from "@/lib/mongodb/models/Restaurant";
import { RestaurantSearchSchema } from "@/lib/validations/schemas";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, handleApiError } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const params = RestaurantSearchSchema.parse(sp);

    const filter: Record<string, unknown> = { isActive: true };
    if (params.placeId) filter.placeId = params.placeId;
    if (params.priceRange) filter.priceRange = params.priceRange;
    if (params.query) filter.$or = [
      { name: { $regex: params.query, $options: "i" } },
      { cuisine: { $regex: params.query, $options: "i" } },
      { address: { $regex: params.query, $options: "i" } },
    ];

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      Restaurant.find(filter).sort({ rating: -1 }).skip(skip).limit(params.limit).lean(),
      Restaurant.countDocuments(filter),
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
