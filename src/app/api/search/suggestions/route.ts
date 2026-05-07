import { type NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";
import { SearchHistory } from "@/lib/mongodb/models/SearchHistory";
import { checkApiRateLimit } from "@/lib/auth/rate-limit";
import { ok, handleApiError } from "@/lib/utils";
import { z } from "zod";

const SuggestSchema = z.object({
  q: z.string().min(1).max(100),
  limit: z.coerce.number().int().min(1).max(10).default(6),
});

export async function GET(req: NextRequest) {
  try {
    await checkApiRateLimit(req);
    await connectDB();

    const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
    const { q, limit } = SuggestSchema.parse(sp);

    const regex = new RegExp(q, "i");

    const [places, districts, popularSearches] = await Promise.all([
      // Place name matches
      Place.find({ isActive: true, name: regex })
        .limit(limit)
        .select("name slug coverImage category district state")
        .lean(),

      // District matches (deduplicated)
      Place.distinct("district", { isActive: true, district: regex }),

      // Popular search terms matching the query
      SearchHistory.aggregate([
        { $match: { query: regex } },
        { $group: { _id: "$query", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 4 },
      ]),
    ]);

    type Suggestion = {
      type: "place" | "district" | "popular";
      text: string;
      slug?: string;
      imageUrl?: string;
      count?: number;
    };
    const suggestions: Suggestion[] = [
      ...places.map((p) => ({
        type: "place" as const,
        text: `${p.name}`,
        subText: `${p.district}, ${p.state}`,
        slug: p.slug,
        imageUrl: p.coverImage,
        category: p.category,
      })),
      ...districts.slice(0, 3).map((d: string) => ({
        type: "district" as const,
        text: d,
        subText: "District",
      })),
      ...popularSearches.map((s) => ({
        type: "popular" as const,
        text: s._id as string,
        count: s.count as number,
      })),
    ];

    return ok(suggestions.slice(0, limit));
  } catch (error) {
    return handleApiError(error);
  }
}
