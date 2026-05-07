import type { Metadata } from "next";
import type { IPlace } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://destina.travel";
const SITE_NAME = "Destina";
const DEFAULT_DESCRIPTION =
  "Discover and book unforgettable travel experiences across India — beaches, heritage, adventure, pilgrimage and more.";
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-default.jpg`;

export function buildBaseMetadata(): Metadata {
  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: `${SITE_NAME} — Plan Every Kind of Trip`,
      template: `%s | ${SITE_NAME}`,
    },
    description: DEFAULT_DESCRIPTION,
    keywords: [
      "India travel",
      "tourism",
      "pilgrimage",
      "honeymoon",
      "adventure travel",
      "Kerala",
      "Rajasthan",
      "Goa",
      "hotels",
      "trip planner",
    ],
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: BASE_URL,
      siteName: SITE_NAME,
      title: `${SITE_NAME} — Plan Every Kind of Trip`,
      description: DEFAULT_DESCRIPTION,
      images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${SITE_NAME} — Plan Every Kind of Trip`,
      description: DEFAULT_DESCRIPTION,
      images: [DEFAULT_OG_IMAGE],
    },
    robots: { index: true, follow: true },
    alternates: { canonical: BASE_URL },
  };
}

export function buildPlaceMetadata(place: IPlace): Metadata {
  const title = `${place.name} — ${place.district}, ${place.state}`;
  const description =
    place.shortDescription ||
    `Explore ${place.name} in ${place.district}, ${place.state}. ${place.category} destination with ${place.reviewCount} reviews.`;
  const canonicalPath = `/${encodeURIComponent(place.state.toLowerCase())}/${encodeURIComponent(place.district.toLowerCase())}/${place.slug}`;
  const url = `${BASE_URL}${canonicalPath}`;
  const image = place.coverImage || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    keywords: [
      place.name,
      place.district,
      place.state,
      place.category,
      ...place.tags,
      "travel",
      "tourism India",
    ],
    openGraph: {
      type: "article",
      url,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: place.name }],
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    alternates: { canonical: url },
  };
}

export function buildDistrictMetadata(district: string, state: string, count: number): Metadata {
  const title = `Places to visit in ${district}, ${state}`;
  const description = `Explore ${count} destinations in ${district}, ${state}. Discover beaches, heritage sites, adventure spots and more.`;
  const url = `${BASE_URL}/places?state=${encodeURIComponent(state)}&district=${encodeURIComponent(district)}`;

  return {
    title,
    description,
    openGraph: { type: "website", url, title, description },
    alternates: { canonical: url },
  };
}

/** JSON-LD structured data for a place */
export function buildPlaceJsonLd(place: IPlace): object {
  return {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: place.name,
    description: place.description,
    image: place.images.map((i) => i.url),
    address: {
      "@type": "PostalAddress",
      addressLocality: place.city,
      addressRegion: `${place.district}, ${place.state}`,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: place.coordinates.lat,
      longitude: place.coordinates.lng,
    },
    aggregateRating: place.reviewCount > 0
      ? {
          "@type": "AggregateRating",
          ratingValue: place.rating.toFixed(1),
          reviewCount: place.reviewCount,
          bestRating: "5",
          worstRating: "1",
        }
      : undefined,
    url: `${BASE_URL}/${place.state.toLowerCase()}/${place.district.toLowerCase()}/${place.slug}`,
  };
}

/** JSON-LD for the homepage */
export function buildHomepageJsonLd(): object {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: BASE_URL,
    description: DEFAULT_DESCRIPTION,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${BASE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}
