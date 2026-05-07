import { type NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";
import { FeaturedPlace } from "@/lib/mongodb/models/FeaturedPlace";
import { Testimonial } from "@/lib/mongodb/models/Testimonial";
import { SiteStats } from "@/lib/mongodb/models/SiteStats";
import { SearchHistory } from "@/lib/mongodb/models/SearchHistory";
import { ok, handleApiError } from "@/lib/utils";

export const revalidate = 300; // 5-minute ISR cache

export async function GET(_req: NextRequest) {
  try {
    await connectDB();

    const now = new Date();

    const [featuredDocs, testimonials, stats, trendingSearches, topRated, byCategory] =
      await Promise.all([
        // Featured places with full place data
        FeaturedPlace.find({
          isActive: true,
          $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gte: now } }],
        })
          .sort({ priority: -1 })
          .limit(6)
          .populate("placeId")
          .lean(),

        // Active testimonials ordered by display order
        Testimonial.find({ isActive: true })
          .sort({ order: 1 })
          .limit(6)
          .lean(),

        // Platform statistics
        SiteStats.find({}).lean(),

        // Trending: most searched in the last 7 days
        SearchHistory.aggregate([
          {
            $match: {
              createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            },
          },
          { $group: { _id: "$query", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 8 },
        ]),

        // Top rated active places
        Place.find({ isActive: true })
          .sort({ rating: -1, reviewCount: -1 })
          .limit(6)
          .select("name slug state district city coverImage rating reviewCount category shortDescription")
          .lean(),

        // Place count by category
        Place.aggregate([
          { $match: { isActive: true } },
          { $group: { _id: "$category", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    // If no featured places configured, fall back to top-rated
    const featured =
      featuredDocs.length > 0
        ? featuredDocs.map((f) => ({
            ...(f.placeId as unknown as Record<string, unknown>),
            badge: f.badge,
            badgeColor: f.badgeColor,
          }))
        : topRated;

    // Build stats map; fall back to live counts when SiteStats is empty
    const statsMap: Record<string, unknown> = {};
    for (const s of stats) statsMap[s.key] = s;

    const defaultStats = [
      { key: "destinations", value: await Place.countDocuments({ isActive: true }), label: "Destinations", icon: "🗺️" },
      { key: "states", value: 28, label: "States Covered", icon: "🏳️" },
      { key: "travellers", value: 10000, label: "Happy Travellers", icon: "😊" },
      { key: "rating", value: 4.8, label: "Average Rating", icon: "⭐" },
    ];

    const resolvedStats = defaultStats.map((d) =>
      statsMap[d.key] ? statsMap[d.key] : d
    );

    return ok({
      featured,
      testimonials,
      stats: resolvedStats,
      trendingSearches: trendingSearches.map((t) => t._id as string),
      topRated,
      byCategory,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// Allow POST from admin to invalidate cache (triggers revalidation)
export async function POST() {
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
