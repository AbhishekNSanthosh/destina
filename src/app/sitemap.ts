import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/mongodb/client";
import { Place } from "@/lib/mongodb/models/Place";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://destina.travel";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/places`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    { url: `${BASE_URL}/hotels`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/restaurants`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  let placeRoutes: MetadataRoute.Sitemap = [];

  try {
    await connectDB();
    const places = await Place.find({ isActive: true })
      .select("slug state district updatedAt")
      .lean();

    placeRoutes = places.map((p) => ({
      url: `${BASE_URL}/places/${p.slug}`,
      lastModified: p.updatedAt ?? new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {
    // Fail gracefully — don't break the build if DB is unreachable
  }

  return [...staticRoutes, ...placeRoutes];
}
