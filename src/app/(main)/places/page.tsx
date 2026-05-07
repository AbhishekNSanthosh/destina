import { Suspense } from "react";
import { PlaceSearch } from "@/components/places/PlaceSearch";
import { PlaceCard } from "@/components/places/PlaceCard";
import { CardSkeleton } from "@/components/ui/Loading";
import type { IPlace, PaginatedResponse, PlaceSearchParams } from "@/types";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function fetchPlaces(params: PlaceSearchParams): Promise<PaginatedResponse<IPlace>> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const qs = new URLSearchParams();
  if (params.query) qs.set("query", params.query);
  if (params.state) qs.set("state", params.state);
  if (params.district) qs.set("district", params.district);
  if (params.category) qs.set("category", params.category);
  qs.set("page", String(params.page ?? 1));
  qs.set("limit", String(params.limit ?? 12));
  qs.set("sortBy", params.sortBy ?? "rating");

  try {
    const res = await fetch(`${baseUrl}/api/places?${qs.toString()}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error("Failed to fetch places");
    const json = await res.json();
    return json.data as PaginatedResponse<IPlace>;
  } catch {
    return { items: [], total: 0, page: 1, limit: 12, totalPages: 0 };
  }
}

async function PlaceGrid({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const fetchParams: PlaceSearchParams = {
    page: sp.page ? Number(sp.page) : 1,
    sortBy: typeof sp.sortBy === "string" ? (sp.sortBy as NonNullable<PlaceSearchParams["sortBy"]>) : "rating",
  };
  if (typeof sp.query === "string") fetchParams.query = sp.query;
  if (typeof sp.state === "string") fetchParams.state = sp.state;
  if (typeof sp.district === "string") fetchParams.district = sp.district;
  if (typeof sp.category === "string") fetchParams.category = sp.category as NonNullable<PlaceSearchParams["category"]>;
  const places = await fetchPlaces(fetchParams);

  if (places.items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-4">🗺️</p>
        <h3 className="font-semibold text-gray-900 text-xl mb-2">No places found</h3>
        <p className="text-gray-500">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-gray-500 mb-4">
        Showing {places.items.length} of {places.total} results
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {places.items.map((place) => (
          <PlaceCard key={place._id} place={place} />
        ))}
      </div>
    </>
  );
}

export default async function PlacesPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <div className="w-full px-[5vw] py-12">
      <div className="mb-8">
        <h1 className="section-title mb-2">Explore India</h1>
        <p className="section-subtitle">
          Discover breathtaking destinations from Kashmir to Kanyakumari
        </p>
      </div>

      <div className="mb-8">
        <Suspense>
          <PlaceSearch />
        </Suspense>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <PlaceGrid sp={sp} />
      </Suspense>
    </div>
  );
}
