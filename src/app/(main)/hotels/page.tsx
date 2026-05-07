import { Suspense } from "react";
import Image from "next/image";
import { Search, Star, MapPin, Wifi, Utensils, Waves, Dumbbell } from "lucide-react";
import { CardSkeleton } from "@/components/ui/Loading";
import type { IHotel, PaginatedResponse } from "@/types";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const AMENITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  WiFi: Wifi,
  Restaurant: Utensils,
  Pool: Waves,
  Gym: Dumbbell,
};

async function fetchHotels(params: {
  placeId?: string;
  minStars?: number;
  maxPrice?: number;
  page?: number;
}): Promise<PaginatedResponse<IHotel>> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const qs = new URLSearchParams();
  if (params.placeId) qs.set("placeId", params.placeId);
  if (params.minStars) qs.set("minStars", String(params.minStars));
  if (params.maxPrice) qs.set("maxPrice", String(params.maxPrice));
  qs.set("page", String(params.page ?? 1));

  try {
    const res = await fetch(`${baseUrl}/api/hotels?${qs.toString()}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error("Failed to fetch hotels");
    const json = await res.json();
    return json.data as PaginatedResponse<IHotel>;
  } catch {
    return { items: [], total: 0, page: 1, limit: 12, totalPages: 0 };
  }
}

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

async function HotelGrid({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const hotels = await fetchHotels({
    ...(typeof sp.placeId === "string" ? { placeId: sp.placeId } : {}),
    ...(sp.minStars ? { minStars: Number(sp.minStars) } : {}),
    ...(sp.maxPrice ? { maxPrice: Number(sp.maxPrice) } : {}),
    page: sp.page ? Number(sp.page) : 1,
  });

  if (hotels.items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-4">🏨</p>
        <h3 className="font-semibold text-gray-900 text-xl mb-2">No hotels found</h3>
        <p className="text-gray-500">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-gray-500 mb-4">
        Showing {hotels.items.length} of {hotels.total} hotels
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hotels.items.map((hotel) => (
          <div key={hotel._id} className="card group hover:shadow-lg transition-shadow">
            <div className="relative h-52 overflow-hidden">
              {hotel.images[0] ? (
                <Image
                  src={hotel.images[0]}
                  alt={hotel.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <MapPin className="h-10 w-10 text-gray-300" />
                </div>
              )}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-semibold text-gray-900 text-lg leading-tight">
                  {hotel.name}
                </h3>
                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg shrink-0">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-amber-700">{hotel.rating.toFixed(1)}</span>
                </div>
              </div>
              <StarRating count={hotel.starRating} />
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-2">
                <MapPin className="h-3.5 w-3.5" />
                {hotel.address}
              </p>
              {hotel.amenities.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {hotel.amenities.slice(0, 4).map((a) => {
                    const Icon = AMENITY_ICONS[a];
                    return (
                      <span
                        key={a}
                        className="flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
                      >
                        {Icon && <Icon className="h-3 w-3" />}
                        {a}
                      </span>
                    );
                  })}
                  {hotel.amenities.length > 4 && (
                    <span className="text-xs text-gray-400">+{hotel.amenities.length - 4} more</span>
                  )}
                </div>
              )}
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <span className="text-xl font-bold text-gray-900">
                    ₹{hotel.pricePerNight.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-gray-400"> / night</span>
                </div>
                <a
                  href={`mailto:${hotel.contactEmail}`}
                  className="btn-primary text-sm px-4 py-2 rounded-xl"
                >
                  Book Now
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default async function HotelsPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <div className="container-main py-12">
      <div className="mb-8">
        <h1 className="section-title mb-2">Hotels & Stays</h1>
        <p className="section-subtitle">
          Curated accommodations across India&apos;s finest destinations
        </p>
      </div>

      <form method="GET" className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 mb-10 flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            name="query"
            type="text"
            defaultValue={typeof sp.query === "string" ? sp.query : ""}
            placeholder="Search hotels by location or name..."
            className="w-full input pl-9"
          />
        </div>
        <select
          name="minStars"
          defaultValue={typeof sp.minStars === "string" ? sp.minStars : ""}
          className="input w-36"
        >
          <option value="">Any stars</option>
          <option value="3">3+ stars</option>
          <option value="4">4+ stars</option>
          <option value="5">5 stars</option>
        </select>
        <button type="submit" className="btn-primary px-6 py-3 rounded-xl inline-flex items-center gap-2 text-sm font-semibold">
          <Search className="h-4 w-4" />
          Search
        </button>
      </form>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <HotelGrid sp={sp} />
      </Suspense>
    </div>
  );
}
