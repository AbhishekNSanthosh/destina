import { notFound } from "next/navigation";
import Image from "next/image";
import {
  MapPin,
  Star,
  Clock,
  Ticket,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { ImageGallery } from "@/components/places/ImageGallery";
import { BookingForm } from "@/components/booking/BookingForm";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { Badge } from "@/components/ui/Badge";
import type { IPlace, IReview } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function fetchPlace(id: string): Promise<IPlace | null> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/places/${id}`, {
      next: { revalidate: 300 },
    });
    if (res.status === 404) return null;
    const json = await res.json();
    return json.data as IPlace;
  } catch {
    return null;
  }
}

async function fetchReviews(placeId: string): Promise<IReview[]> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/reviews?placeId=${placeId}&limit=10`, {
      next: { revalidate: 120 },
    });
    const json = await res.json();
    return (json.data?.items ?? []) as IReview[];
  } catch {
    return [];
  }
}

const dayNames = [
  "monday","tuesday","wednesday","thursday","friday","saturday","sunday",
];

export default async function PlaceDetailPage({ params }: PageProps) {
  const { id } = await params;
  const [place, reviews] = await Promise.all([fetchPlace(id), fetchReviews(id)]);

  if (!place) notFound();

  const weeklyHours = place.openingHours
    ? Object.entries(place.openingHours).filter(([k]) => dayNames.includes(k))
    : [];

  return (
    <div className="container-main py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Hero image */}
          <div className="relative h-80 rounded-2xl overflow-hidden">
            <Image
              src={place.coverImage}
              alt={place.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 66vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-5 left-5">
              <Badge variant="primary" className="mb-2">
                {place.category}
              </Badge>
              <h1 className="text-3xl font-extrabold text-white">{place.name}</h1>
              <p className="text-white/80 flex items-center gap-1 mt-1 text-sm">
                <MapPin className="h-4 w-4" />
                {place.city}, {place.district}, {place.state}
              </p>
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-amber-50 rounded-2xl">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400 mx-auto mb-1" />
              <p className="font-bold text-gray-900">{place.rating.toFixed(1)}</p>
              <p className="text-xs text-gray-500">{place.reviewCount} reviews</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-2xl">
              <Ticket className="h-5 w-5 text-blue-500 mx-auto mb-1" />
              <p className="font-bold text-gray-900">
                {place.entryFee === 0 || place.entryFee === null
                  ? "Free"
                  : `₹${place.entryFee}`}
              </p>
              <p className="text-xs text-gray-500">Entry fee</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-2xl">
              <Calendar className="h-5 w-5 text-green-500 mx-auto mb-1" />
              <p className="font-bold text-gray-900 text-xs">
                {place.bestTimeToVisit ?? "Year-round"}
              </p>
              <p className="text-xs text-gray-500">Best time</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">About</h2>
            <p className="text-gray-600 leading-relaxed">{place.description}</p>
          </div>

          {/* Gallery */}
          {place.images.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Gallery</h2>
              <ImageGallery images={place.images} placeName={place.name} />
            </div>
          )}

          {/* Amenities */}
          {place.amenities.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {place.amenities.map((a) => (
                  <div
                    key={a}
                    className="flex items-center gap-2 text-sm text-gray-600"
                  >
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                    {a}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Opening hours */}
          {weeklyHours.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Opening Hours
              </h2>
              <div className="card p-4 divide-y divide-gray-100">
                {weeklyHours.map(([day, hours]) => (
                  <div
                    key={day}
                    className="flex justify-between py-2.5 text-sm"
                  >
                    <span className="capitalize font-medium text-gray-700">
                      {day}
                    </span>
                    <span className="text-gray-600">{hours as string}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Reviews ({place.reviewCount})
            </h2>
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <ReviewCard key={r._id} review={r} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                No reviews yet. Be the first!
              </p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-5">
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
                  <Badge key={t} variant="neutral">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Nearby */}
          {place.nearbyAttractions.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 mb-3">
                Nearby Attractions
              </h3>
              <ul className="space-y-2">
                {place.nearbyAttractions.map((a) => (
                  <li
                    key={a}
                    className="flex items-center gap-2 text-sm text-gray-600"
                  >
                    <MapPin className="h-4 w-4 text-primary-400 shrink-0" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
