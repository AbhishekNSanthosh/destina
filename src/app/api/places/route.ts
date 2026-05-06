import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";
import { PlaceSearchSchema, CreatePlaceSchema } from "@/lib/validations/schemas";
import { requireRole } from "@/lib/auth/verify-token";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, err, handleApiError, slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const params = PlaceSearchSchema.parse(sp);

    const filter: Record<string, unknown> = { isActive: true };

    if (params.query) {
      filter.$text = { $search: params.query };
    }
    if (params.state) filter.state = params.state;
    if (params.district) filter.district = params.district;
    if (params.category) filter.category = params.category;

    const sortMap: Record<string, Record<string, number>> = {
      rating: { rating: -1 },
      newest: { createdAt: -1 },
      name: { name: 1 },
    };
    const sort = sortMap[params.sortBy] ?? { rating: -1 };

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      Place.find(filter).sort(sort).skip(skip).limit(params.limit).lean(),
      Place.countDocuments(filter),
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

export async function POST(req: NextRequest) {
  try {
    const { mongoUser } = await requireRole(req, "admin", "vendor");
    await connectDB();

    const body = await req.json();
    const data = CreatePlaceSchema.parse(body);

    const slug = slugify(data.name);
    const existingSlug = await Place.findOne({ slug }).lean();
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    const place = await Place.create({
      ...data,
      slug: finalSlug,
      createdBy: mongoUser.firebaseUID,
    });

    return ok(place, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
