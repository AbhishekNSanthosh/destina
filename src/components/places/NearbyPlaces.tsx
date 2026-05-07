"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Star, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

interface NearbyItem {
  _id: string;
  name: string;
  type: "place" | "hotel" | "restaurant";
  distance: number;
  coverImage?: string;
  images?: string[];
  rating: number;
  category?: string;
  slug?: string;
  starRating?: number;
  pricePerNight?: number;
  cuisine?: string[];
  priceRange?: string;
}

interface Props {
  lat: number;
  lng: number;
  excludeId?: string;
  type?: "place" | "hotel" | "restaurant" | "all";
  radius?: number;
  className?: string;
}

export function NearbyPlaces({ lat, lng, excludeId, type = "all", radius = 25, className }: Props) {
  const [items, setItems] = useState<NearbyItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/geo/nearby?lat=${lat}&lng=${lng}&radius=${radius}&type=${type}&limit=8`)
      .then((r) => r.json())
      .then((json) => {
        const filtered = (json.data?.items ?? []).filter(
          (i: NearbyItem) => i._id !== excludeId
        );
        setItems(filtered);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [lat, lng, excludeId, type, radius]);

  if (loading) {
    return (
      <div className={cn("space-y-3", className)}>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="h-16 w-16 rounded-xl bg-gray-200 shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-3 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) return null;

  const typeLabel: Record<NearbyItem["type"], string> = {
    place: "Attraction",
    hotel: "Hotel",
    restaurant: "Restaurant",
  };

  const href = (item: NearbyItem) => {
    if (item.type === "place" && item.slug) return `/places/${item.slug}`;
    if (item.type === "hotel") return `/hotels?id=${item._id}`;
    return `/restaurants?id=${item._id}`;
  };

  const image = (item: NearbyItem) =>
    item.coverImage ?? item.images?.[0] ?? "";

  return (
    <div className={className}>
      <div className="space-y-3">
        {items.map((item) => (
          <Link
            key={item._id}
            href={href(item)}
            className="flex gap-3 group hover:bg-gray-50 rounded-xl p-2 -mx-2 transition-colors"
          >
            <div className="h-16 w-16 rounded-xl overflow-hidden shrink-0 bg-gray-100">
              {image(item) && (
                <Image
                  src={image(item)}
                  alt={item.name}
                  width={64}
                  height={64}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-gray-900 truncate group-hover:text-primary-600 transition-colors">
                {item.name}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-gray-500 capitalize bg-gray-100 px-1.5 py-0.5 rounded-full">
                  {typeLabel[item.type]}
                </span>
                {item.rating > 0 && (
                  <span className="flex items-center gap-0.5 text-xs text-amber-600">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {item.rating.toFixed(1)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <Navigation className="h-3 w-3 text-gray-400 shrink-0" />
                <span className="text-xs text-gray-500">
                  {item.distance < 1
                    ? `${Math.round(item.distance * 1000)} m away`
                    : `${item.distance.toFixed(1)} km away`}
                </span>
                {item.type === "hotel" && item.pricePerNight && (
                  <span className="ml-auto text-xs font-semibold text-gray-700">
                    ₹{item.pricePerNight.toLocaleString("en-IN")}/night
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
