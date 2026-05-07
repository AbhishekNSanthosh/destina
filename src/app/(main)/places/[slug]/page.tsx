import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  MapPin, Star, Clock, Ticket, Calendar, CheckCircle2,
  ArrowLeft, Share2, Heart, Navigation, Sun, Lightbulb,
  Activity, Quote, ThumbsUp,
} from "lucide-react";
import { ImageGallery } from "@/components/places/ImageGallery";
import { BookingForm } from "@/components/booking/BookingForm";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { NearbyPlaces } from "@/components/places/NearbyPlaces";
import { Badge } from "@/components/ui/Badge";
import { buildPlaceMetadata, buildPlaceJsonLd } from "@/lib/seo/metadata";
import type { IPlace, IReview } from "@/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

async function fetchPlaceBySlug(slug: string): Promise<IPlace | null> {
  try {
    const res = await fetch(`${BASE}/api/places?slug=${encodeURIComponent(slug)}&limit=1`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const items = json.data?.items;
    return items?.[0] ?? null;
  } catch {
    return null;
  }
}

async function fetchReviews(placeId: string): Promise<IReview[]> {
  try {
    const res = await fetch(`${BASE}/api/reviews?placeId=${placeId}&limit=10&sortBy=helpful`, {
      next: { revalidate: 120 },
    });
    const json = await res.json();
    return (json.data?.items ?? []) as IReview[];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const place = await fetchPlaceBySlug(slug);
  if (!place) return { title: "Place not found" };
  return buildPlaceMetadata(place);
}

const DAY_NAMES = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];

const CATEGORY_COLORS: Record<string, string> = {
  beach: "bg-cyan-100 text-cyan-700",
  heritage: "bg-amber-100 text-amber-700",
  adventure: "bg-green-100 text-green-700",
  religious: "bg-orange-100 text-orange-700",
  nature: "bg-emerald-100 text-emerald-700",
  hill_station: "bg-sky-100 text-sky-700",
  wildlife: "bg-lime-100 text-lime-700",
  urban: "bg-blue-100 text-blue-700",
  cultural: "bg-fuchsia-100 text-fuchsia-700",
};

function RatingBar({ rating, label }: { rating: number; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-20 text-gray-600 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400 rounded-full"
          style={{ width: `${(rating / 5) * 100}%` }}
        />
      </div>
      <span className="w-8 text-gray-700 font-medium text-right">{rating.toFixed(1)}</span>
    </div>
  );
}

export default async function PlaceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [place, reviews] = await Promise.all([
    fetchPlaceBySlug(slug),
    fetchPlaceBySlug(slug).then((p) => (p ? fetchReviews(p._id) : [])),
  ]);

  if (!place) notFound();

  const jsonLd = buildPlaceJsonLd(place);
  const weeklyHours = place.openingHours
    ? Object.entries(place.openingHours).filter(([k]) => DAY_NAMES.includes(k))
    : [];

  const ratingBreakdown = [5, 4, 3, 2, 1].map((n) => ({
    stars: n,
    count: reviews.filter((r) => Math.round(r.rating) === n).length,
  }));
  const totalReviews = reviews.length;

  return (
    <>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="w-full px-[5vw] py-8">
        {/* ── Breadcrumb ── */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-gray-800">Home</Link>
          <span>/</span>
          <Link href="/places" className="hover:text-gray-800">Places</Link>
          <span>/</span>
          <Link href={`/places?state=${encodeURIComponent(place.state)}`} className="hover:text-gray-800">
            {place.state}
          </Link>
          <span>/</span>
          <span className="text-gray-800 font-medium truncate">{place.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── Main Content ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* Hero image with overlay */}
            <div className="relative h-[340px] sm:h-[420px] rounded-2xl overflow-hidden shadow-md group">
              <Image
                src={place.coverImage}
                alt={place.name}
                fill
                priority
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

              {/* Top bar */}
              <div className="absolute top-4 left-4 right-4 flex items-start justify-between">
                <Link
                  href="/places"
                  className="flex items-center gap-1.5 bg-black/40 backdrop-blur-sm text-white text-sm px-3 py-1.5 rounded-full hover:bg-black/60 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </Link>
                <div className="flex gap-2">
                  <button className="h-9 w-9 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors">
                    <Heart className="h-4 w-4" />
                  </button>
                  <button className="h-9 w-9 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-colors">
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Bottom info */}
              <div className="absolute bottom-5 left-5 right-5">
                <div className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full mb-2 ${CATEGORY_COLORS[place.category] ?? "bg-gray-100 text-gray-700"}`}>
                  {place.category.replace("_", " ")}
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight mb-1.5">
                  {place.name}
                </h1>
                <p className="text-white/80 flex items-center gap-1 text-sm">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {place.city}, {place.district}, {place.state}
                </p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="text-center p-4 bg-amber-50 rounded-2xl border border-amber-100">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400 mx-auto mb-1" />
                <p className="font-bold text-gray-900 text-lg">{place.rating.toFixed(1)}</p>
                <p className="text-xs text-gray-500">{place.reviewCount} reviews</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-2xl border border-blue-100">
                <Ticket className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                <p className="font-bold text-gray-900 text-lg">
                  {place.entryFee === 0 || place.entryFee === null ? "Free" : `₹${place.entryFee}`}
                </p>
                <p className="text-xs text-gray-500">Entry fee</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-2xl border border-green-100">
                <Calendar className="h-5 w-5 text-green-500 mx-auto mb-1" />
                <p className="font-bold text-gray-900 text-sm leading-tight">
                  {place.bestTimeToVisit || "Year-round"}
                </p>
                <p className="text-xs text-gray-500">Best time</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-2xl border border-purple-100">
                <Navigation className="h-5 w-5 text-purple-500 mx-auto mb-1" />
                <p className="font-bold text-gray-900 text-sm">{place.district}</p>
                <p className="text-xs text-gray-500">{place.state}</p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-3">About {place.name}</h2>
              <p className="text-gray-600 leading-relaxed text-base">{place.description}</p>
            </div>

            {/* Image Gallery */}
            {place.images.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Photo Gallery</h2>
                <ImageGallery images={place.images} placeName={place.name} />
              </div>
            )}

            {/* Activities */}
            {place.activities && place.activities.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary-500" />
                  Things to Do
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {place.activities.map((a) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities */}
            {place.amenities.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Facilities & Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {place.amenities.map((a) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Travel Tips */}
            {place.travelTips && place.travelTips.length > 0 && (
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                  Travel Tips
                </h2>
                <ul className="space-y-2.5">
                  {place.travelTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="h-5 w-5 rounded-full bg-amber-200 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Best Time to Visit */}
            {place.bestTimeToVisit && (
              <div className="bg-sky-50 border border-sky-100 rounded-2xl p-5">
                <h2 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Sun className="h-5 w-5 text-sky-500" />
                  Best Time to Visit
                </h2>
                <p className="text-gray-700 text-sm leading-relaxed">{place.bestTimeToVisit}</p>
              </div>
            )}

            {/* Opening Hours */}
            {weeklyHours.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Opening Hours
                </h2>
                <div className="card divide-y divide-gray-100">
                  {weeklyHours.map(([day, hours]) => (
                    <div key={day} className="flex justify-between px-4 py-3 text-sm">
                      <span className="capitalize font-medium text-gray-700">{day}</span>
                      <span className="text-gray-600">{hours as string || "Closed"}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                Reviews
                <span className="text-sm font-normal text-gray-400">({place.reviewCount})</span>
              </h2>

              {totalReviews > 0 && (
                <div className="card p-5 mb-6">
                  <div className="flex items-center gap-6 flex-wrap">
                    <div className="text-center">
                      <p className="text-5xl font-extrabold text-gray-900">{place.rating.toFixed(1)}</p>
                      <div className="flex gap-0.5 justify-center my-1.5">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} className={`h-4 w-4 ${s <= Math.round(place.rating) ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />
                        ))}
                      </div>
                      <p className="text-xs text-gray-500">{totalReviews} reviews</p>
                    </div>
                    <div className="flex-1 min-w-[180px] space-y-2">
                      {ratingBreakdown.map(({ stars, count }) => (
                        <div key={stars} className="flex items-center gap-2 text-sm">
                          <span className="text-xs text-gray-500 w-4">{stars}</span>
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full"
                              style={{ width: `${totalReviews > 0 ? (count / totalReviews) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 w-6 text-right">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <ReviewCard key={r._id} review={r} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 bg-gray-50 rounded-2xl">
                  <Quote className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No reviews yet. Be the first to share your experience!</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div className="lg:col-span-1 space-y-5">
            {/* Booking form */}
            <BookingForm
              placeId={place._id}
              placeName={place.name}
              entryFee={place.entryFee}
            />

            {/* Tags */}
            {place.tags.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {place.tags.map((t) => (
                    <Link
                      key={t}
                      href={`/places?tags=${encodeURIComponent(t)}`}
                      className="text-xs bg-gray-100 hover:bg-primary-50 hover:text-primary-600 text-gray-600 px-3 py-1 rounded-full transition-colors"
                    >
                      #{t}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Nearby attractions (static list from Place doc) */}
            {place.nearbyAttractions.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Nearby Attractions</h3>
                <ul className="space-y-2">
                  {place.nearbyAttractions.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-3.5 w-3.5 text-primary-400 shrink-0" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Dynamic nearby (geo-based) */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Navigation className="h-4 w-4 text-primary-500" />
                Nearby Hotels
              </h3>
              <NearbyPlaces
                lat={place.coordinates.lat}
                lng={place.coordinates.lng}
                excludeId={place._id}
                type="hotel"
                radius={20}
              />
            </div>

            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Navigation className="h-4 w-4 text-amber-500" />
                Nearby Restaurants
              </h3>
              <NearbyPlaces
                lat={place.coordinates.lat}
                lng={place.coordinates.lng}
                excludeId={place._id}
                type="restaurant"
                radius={15}
              />
            </div>

            {/* Location */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Location</h3>
              <div className="bg-gray-100 rounded-xl h-48 flex flex-col items-center justify-center gap-2">
                <MapPin className="h-8 w-8 text-primary-400" />
                <p className="text-sm font-medium text-gray-700">{place.city}</p>
                <p className="text-xs text-gray-500">{place.district}, {place.state}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${place.coordinates.lat},${place.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-xs text-primary-600 hover:underline font-medium"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
