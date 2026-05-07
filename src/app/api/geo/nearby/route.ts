import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";
import { Hotel } from "@/lib/mongodb/models/Hotel";
import { Restaurant } from "@/lib/mongodb/models/Restaurant";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, err, handleApiError } from "@/lib/utils";
import { z } from "zod";

const NearbySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(1).max(200).default(20),
  type: z.enum(["place", "hotel", "restaurant", "all"]).default("all"),
  limit: z.coerce.number().int().min(1).max(20).default(8),
});

async function geoQuery(
  model: typeof Place | typeof Hotel | typeof Restaurant,
  type: string,
  coordinates: [number, number],
  maxDistanceKm: number,
  limit: number
) {
  const results = await model.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates },
        distanceField: "distance",
        maxDistance: maxDistanceKm * 1000,
        spherical: true,
        query: { isActive: true },
      },
    },
    { $limit: limit },
    {
      $project: {
        _id: 1, name: 1, rating: 1, distance: 1,
        coverImage: 1, images: 1, category: 1, slug: 1,
        starRating: 1, pricePerNight: 1, cuisine: 1, priceRange: 1,
        district: 1, state: 1, shortDescription: 1,
      },
    },
  ]);

  return results.map((r: Record<string, unknown>) => ({
    ...r,
    type,
    distance: Math.round((r.distance as number) / 10) / 100, // km, 2dp
  }));
}

export async function GET(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const params = NearbySchema.parse(sp);

    if (!params.lat || !params.lng) {
      return err("lat and lng are required", 400);
    }

    const coords: [number, number] = [params.lng, params.lat];

    let results: unknown[] = [];

    if (params.type === "all") {
      const [places, hotels, restaurants] = await Promise.all([
        geoQuery(Place, "place", coords, params.radius, params.limit),
        geoQuery(Hotel, "hotel", coords, params.radius, params.limit),
        geoQuery(Restaurant, "restaurant", coords, params.radius, params.limit),
      ]);
      results = [...places, ...hotels, ...restaurants].sort(
        (a, b) => (a as { distance: number }).distance - (b as { distance: number }).distance
      );
    } else if (params.type === "place") {
      results = await geoQuery(Place, "place", coords, params.radius, params.limit);
    } else if (params.type === "hotel") {
      results = await geoQuery(Hotel, "hotel", coords, params.radius, params.limit);
    } else {
      results = await geoQuery(Restaurant, "restaurant", coords, params.radius, params.limit);
    }

    return ok({ items: results, total: results.length, center: { lat: params.lat, lng: params.lng }, radiusKm: params.radius });
  } catch (error) {
    return handleApiError(error);
  }
}
