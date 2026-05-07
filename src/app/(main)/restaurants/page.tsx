import { Suspense } from "react";
import Image from "next/image";
import { Search, Star, MapPin, Utensils } from "lucide-react";
import { CardSkeleton } from "@/components/ui/Loading";
import type { IRestaurant, PaginatedResponse } from "@/types";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const priceRangeLabel: Record<string, string> = {
  budget: "Budget",
  mid: "Mid-range",
  fine: "Fine Dining",
  luxury: "Luxury",
};

const priceRangeColor: Record<string, string> = {
  budget: "bg-green-100 text-green-700",
  mid: "bg-blue-100 text-blue-700",
  fine: "bg-purple-100 text-purple-700",
  luxury: "bg-amber-100 text-amber-700",
};

async function fetchRestaurants(params: {
  placeId?: string;
  priceRange?: string;
  page?: number;
}): Promise<PaginatedResponse<IRestaurant>> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const qs = new URLSearchParams();
  if (params.placeId) qs.set("placeId", params.placeId);
  if (params.priceRange) qs.set("priceRange", params.priceRange);
  qs.set("page", String(params.page ?? 1));

  try {
    const res = await fetch(`${baseUrl}/api/restaurants?${qs.toString()}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error("Failed to fetch restaurants");
    const json = await res.json();
    return json.data as PaginatedResponse<IRestaurant>;
  } catch {
    return { items: [], total: 0, page: 1, limit: 12, totalPages: 0 };
  }
}

async function RestaurantGrid({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const restaurants = await fetchRestaurants({
    ...(typeof sp.placeId === "string" ? { placeId: sp.placeId } : {}),
    ...(typeof sp.priceRange === "string" ? { priceRange: sp.priceRange } : {}),
    page: sp.page ? Number(sp.page) : 1,
  });

  if (restaurants.items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-4">🍽️</p>
        <h3 className="font-semibold text-gray-900 text-xl mb-2">No restaurants found</h3>
        <p className="text-gray-500">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-gray-500 mb-4">
        Showing {restaurants.items.length} of {restaurants.total} restaurants
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants.items.map((r) => (
          <div key={r._id} className="card group hover:shadow-lg transition-shadow">
            <div className="relative h-52 overflow-hidden">
              {r.images[0] ? (
                <Image
                  src={r.images[0]}
                  alt={r.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              ) : (
                <div className="w-full h-full bg-orange-50 flex items-center justify-center">
                  <Utensils className="h-10 w-10 text-orange-200" />
                </div>
              )}
              <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${priceRangeColor[r.priceRange] ?? "bg-gray-100 text-gray-700"}`}>
                {priceRangeLabel[r.priceRange] ?? r.priceRange}
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900 text-lg">{r.name}</h3>
                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg shrink-0">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-amber-700">{r.rating.toFixed(1)}</span>
                </div>
              </div>
              <p className="text-sm text-gray-500 flex items-center gap-1 mb-3">
                <MapPin className="h-3.5 w-3.5" />
                {r.address}
              </p>
              {r.cuisine.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {r.cuisine.map((c) => (
                    <span
                      key={c}
                      className="flex items-center gap-1 text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full"
                    >
                      <Utensils className="h-3 w-3" />
                      {c}
                    </span>
                  ))}
                </div>
              )}
              {r.openingHours && (
                <p className="text-xs text-gray-400 mb-3">{r.openingHours}</p>
              )}
              <a
                href={`tel:${r.contactPhone}`}
                className="w-full btn-outline text-sm py-2.5 rounded-xl text-center block"
              >
                Reserve a Table
              </a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default async function RestaurantsPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <div className="container-main py-12">
      <div className="mb-8">
        <h1 className="section-title mb-2">Restaurants & Dining</h1>
        <p className="section-subtitle">
          Authentic flavours from every corner of India
        </p>
      </div>

      <form method="GET" className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 mb-10 flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            name="query"
            type="text"
            defaultValue={typeof sp.query === "string" ? sp.query : ""}
            placeholder="Search by cuisine, restaurant, or city..."
            className="w-full input pl-9"
          />
        </div>
        <select
          name="priceRange"
          defaultValue={typeof sp.priceRange === "string" ? sp.priceRange : ""}
          className="input w-40"
        >
          <option value="">Any price</option>
          <option value="budget">Budget</option>
          <option value="mid">Mid-range</option>
          <option value="fine">Fine Dining</option>
          <option value="luxury">Luxury</option>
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
        <RestaurantGrid sp={sp} />
      </Suspense>
    </div>
  );
}
