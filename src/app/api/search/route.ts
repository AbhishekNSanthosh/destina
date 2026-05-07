import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";
import { SearchHistory } from "@/lib/mongodb/models/SearchHistory";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, handleApiError } from "@/lib/utils";
import { z } from "zod";

const SearchSchema = z.object({
  q: z.string().max(200).optional(),
  state: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  category: z
    .enum(["heritage", "nature", "adventure", "religious", "beach", "hill_station", "wildlife", "urban", "cultural"])
    .optional(),
  tags: z.string().max(500).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radius: z.coerce.number().min(1).max(200).default(50),
  minRating: z.coerce.number().min(0).max(5).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sortBy: z.enum(["rating", "newest", "name", "distance", "popular"]).default("rating"),
});

export async function GET(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const params = SearchSchema.parse(sp);

    const isGeoSearch = params.lat !== undefined && params.lng !== undefined;

    // ── Geo search path ──────────────────────────────────────
    if (isGeoSearch && params.sortBy === "distance") {
      const geoResults = await Place.aggregate([
        {
          $geoNear: {
            near: { type: "Point", coordinates: [params.lng!, params.lat!] },
            distanceField: "distance",
            maxDistance: params.radius * 1000,
            spherical: true,
            query: {
              isActive: true,
              ...(params.category ? { category: params.category } : {}),
              ...(params.state ? { state: params.state } : {}),
              ...(params.district ? { district: params.district } : {}),
              ...(params.minRating ? { rating: { $gte: params.minRating } } : {}),
            },
          },
        },
        { $skip: (params.page - 1) * params.limit },
        { $limit: params.limit },
        {
          $project: {
            name: 1, slug: 1, state: 1, district: 1, city: 1,
            coverImage: 1, rating: 1, reviewCount: 1, category: 1,
            shortDescription: 1, distance: 1, coordinates: 1,
          },
        },
      ]);

      return ok({
        items: geoResults,
        total: geoResults.length,
        page: params.page,
        limit: params.limit,
        totalPages: 1,
        isGeoSearch: true,
      });
    }

    // ── Standard text/filter search ──────────────────────────
    const filter: Record<string, unknown> = { isActive: true };

    if (params.q) {
      filter.$text = { $search: params.q };
    }
    if (params.state) filter.state = new RegExp(`^${params.state}$`, "i");
    if (params.district) filter.district = new RegExp(`^${params.district}$`, "i");
    if (params.category) filter.category = params.category;
    if (params.minRating) filter.rating = { $gte: params.minRating };
    if (params.tags) {
      const tagList = params.tags.split(",").map((t) => t.trim()).filter(Boolean);
      if (tagList.length > 0) filter.tags = { $in: tagList };
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      rating: { rating: -1, reviewCount: -1 },
      newest: { createdAt: -1 },
      name: { name: 1 },
      popular: { viewCount: -1, rating: -1 },
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sort: any = params.q
      ? { score: { $meta: "textScore" }, ...(sortMap[params.sortBy] ?? {}) }
      : (sortMap[params.sortBy] ?? { rating: -1 });

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      Place.find(filter, params.q ? { score: { $meta: "textScore" } } : {})
        .sort(sort)
        .skip(skip)
        .limit(params.limit)
        .select("name slug state district city coverImage rating reviewCount category shortDescription tags coordinates")
        .lean(),
      Place.countDocuments(filter),
    ]);

    // Persist search query asynchronously (fire-and-forget)
    if (params.q && params.q.length >= 2) {
      SearchHistory.create({
        query: params.q,
        resultCount: total,
        filters: {
          ...(params.state ? { state: params.state } : {}),
          ...(params.district ? { district: params.district } : {}),
          ...(params.category ? { category: params.category } : {}),
        },
      }).catch(() => null);
    }

    return ok({
      items,
      total,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(total / params.limit),
      isGeoSearch: false,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
